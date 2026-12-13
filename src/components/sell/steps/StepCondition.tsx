"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { patchListing, putDisclosures } from "@/lib/api/listings";
import { cn } from "@/lib/cn";
import type {
  ConditionGrade,
  DisclosureIn,
  Meta,
  ProductDetailOut,
} from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { FieldError } from "@/components/ui/FieldError";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { RadioGroup } from "@/components/ui/RadioGroup";
import { WizardBottomBar } from "../WizardBottomBar";

interface IssueDraftState {
  present: boolean | null;
  severity: string;
  note: string;
}

export interface StepConditionProps {
  product: ProductDetailOut;
  meta: Meta;
  isActiveListing: boolean;
  onProductUpdated: (next: ProductDetailOut) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepCondition({
  product,
  meta,
  isActiveListing,
  onProductUpdated,
  onBack,
  onNext,
}: StepConditionProps) {
  const [grade, setGrade] = useState<string>(product.condition.grade ?? "");

  const [issuesState, setIssuesState] = useState<
    Record<string, IssueDraftState>
  >(() => {
    const existing = new Map(
      product.condition.issues.map((d) => [d.issue, d]),
    );
    const initial: Record<string, IssueDraftState> = {};
    for (const opt of meta.disclosure_issues) {
      const found = existing.get(opt.value);
      initial[opt.value] = found
        ? {
            present: found.present,
            severity: found.severity ?? "",
            note: found.note ?? "",
          }
        : { present: null, severity: "", note: "" };
    }
    return initial;
  });

  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<unknown>(null);
  const [saving, setSaving] = useState(false);

  const anyFlawPresent = meta.disclosure_issues.some(
    (opt) => issuesState[opt.value]?.present === true,
  );
  const nwtConflict = grade === "new_with_tags" && anyFlawPresent;

  const setIssueField = (
    issue: string,
    patch: Partial<IssueDraftState>,
  ) => {
    setIssuesState((prev) => ({
      ...prev,
      [issue]: {
        ...(prev[issue] ?? { present: null, severity: "", note: "" }),
        ...patch,
      },
    }));
  };

  const handleNext = async () => {
    setValidationError(null);
    setSubmitError(null);

    if (!grade) {
      setValidationError("Choose a condition grade.");
      return;
    }

    const unanswered = meta.disclosure_issues.filter(
      (opt) => issuesState[opt.value]?.present === null,
    );
    if (unanswered.length > 0) {
      setValidationError(
        `Please answer Yes or No for all ${meta.disclosure_issues.length} checklist items (${unanswered.length} remaining).`,
      );
      return;
    }

    const missingSeverity = meta.disclosure_issues.find((opt) => {
      const st = issuesState[opt.value];
      return st?.present === true && !st.severity;
    });
    if (missingSeverity) {
      setValidationError(
        `Choose how noticeable the ${missingSeverity.label.toLowerCase()} is.`,
      );
      return;
    }

    if (nwtConflict) {
      setValidationError(
        "New with tags can't have flaws. Choose another grade or update the checklist.",
      );
      return;
    }

    const payload: DisclosureIn[] = meta.disclosure_issues.map((opt) => {
      const st = issuesState[opt.value];
      return {
        issue: opt.value,
        present: Boolean(st?.present),
        severity: st?.present ? st.severity : null,
        note: st?.present ? st.note.trim() || null : null,
      };
    });

    setSaving(true);
    try {
      await patchListing(product.id, {
        condition_grade: grade as ConditionGrade,
      });
      const updated = await putDisclosures(product.id, payload);
      onProductUpdated(updated);
      onNext();
    } catch (err) {
      setSubmitError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-7">
      <div>
        <h2 className="font-serif text-2xl font-normal tracking-tight text-ink">
          Condition &amp; disclosures
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Be upfront about every sign of wear — this builds your Condition Card
          and protects you from disputes.
        </p>
      </div>

      <ApiErrorAlert error={submitError} />
      {validationError ? <FieldError message={validationError} /> : null}

      {/* Grade */}
      <div>
        <Label required>Condition grade</Label>
        <RadioGroup
          name="condition-grade"
          options={meta.conditions}
          value={grade}
          onChange={setGrade}
          ariaLabel="Condition grade"
          className="mt-2"
        />
      </div>

      {nwtConflict ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[4px] border border-warning/40 bg-warning/10 px-4 py-3 text-sm text-warning"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            New with tags can&apos;t have flaws. Choose another grade or update
            the checklist below.
          </span>
        </div>
      ) : null}

      {/* 9-item checklist */}
      <div className="space-y-3">
        <div>
          <Label required>Wear &amp; flaw checklist (all 9 required)</Label>
          <p className="mt-0.5 text-xs text-ink-muted">
            Select Yes or No for each item.
          </p>
        </div>

        <div className="divide-y divide-line rounded-[8px] border border-line bg-surface">
          {meta.disclosure_issues.map((opt) => {
            const st = issuesState[opt.value] ?? {
              present: null,
              severity: "",
              note: "",
            };
            return (
              <div key={opt.value} className="space-y-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm font-medium text-ink">
                    {opt.label}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setIssueField(opt.value, {
                          present: false,
                          severity: "",
                          note: "",
                        })
                      }
                      aria-pressed={st.present === false}
                      className={cn(
                        "min-h-10 min-w-16 rounded-[4px] border px-3 text-xs font-medium transition-colors duration-150",
                        st.present === false
                          ? "border-sage bg-sage text-surface"
                          : "border-line-strong bg-surface text-ink-muted hover:border-ink hover:text-ink",
                      )}
                    >
                      No
                    </button>
                    <button
                      type="button"
                      onClick={() => setIssueField(opt.value, { present: true })}
                      aria-pressed={st.present === true}
                      className={cn(
                        "min-h-10 min-w-16 rounded-[4px] border px-3 text-xs font-medium transition-colors duration-150",
                        st.present === true
                          ? "border-warning bg-warning text-surface"
                          : "border-line-strong bg-surface text-ink-muted hover:border-ink hover:text-ink",
                      )}
                    >
                      Yes
                    </button>
                  </div>
                </div>

                {st.present === true ? (
                  <div className="space-y-3 rounded-[4px] border border-line bg-background/60 p-3">
                    <div>
                      <p className="text-xs font-medium text-ink">
                        How noticeable is it? <span className="text-danger">*</span>
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {meta.severities.map((sev) => {
                          const active = st.severity === sev.value;
                          return (
                            <button
                              key={sev.value}
                              type="button"
                              onClick={() =>
                                setIssueField(opt.value, {
                                  severity: sev.value,
                                })
                              }
                              className={cn(
                                "min-h-9 rounded-[4px] border px-3 text-xs font-medium transition-colors duration-150",
                                active
                                  ? "border-ink bg-ink text-surface"
                                  : "border-line-strong bg-surface text-ink-muted hover:border-ink hover:text-ink",
                              )}
                            >
                              {sev.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`note-${opt.value}`}
                        className="block text-xs font-medium text-ink-muted"
                      >
                        Where &amp; what is it? (optional)
                      </label>
                      <Input
                        id={`note-${opt.value}`}
                        value={st.note}
                        maxLength={300}
                        onChange={(e) =>
                          setIssueField(opt.value, { note: e.target.value })
                        }
                        placeholder="e.g. Faint mark near lower left hem, ~1 cm"
                        className="mt-1"
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      <WizardBottomBar
        step={5}
        onBack={onBack}
        onNextClick={() => void handleNext()}
        loading={saving}
        nextLabel={isActiveListing ? "Save & continue" : "Next: Measurements"}
      />
    </div>
  );
}
