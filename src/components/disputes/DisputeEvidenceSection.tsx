"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, X } from "lucide-react";
import { addDisputeEvidence } from "@/lib/api/disputes";
import { formatDateTime } from "@/lib/format";
import type { DisputeOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";

export function partyLabel(
  party: "buyer" | "seller" | "loop" | "system",
): string {
  switch (party) {
    case "buyer":
      return "From buyer";
    case "seller":
      return "From seller";
    case "loop":
      return "From LOOP";
    default:
      return "System";
  }
}

export function DisputeEvidenceSection({
  dispute,
  userId,
}: {
  dispute: DisputeOut;
  userId: string;
}) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [formError, setFormError] = useState<unknown>(null);

  const filePreviewUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file],
  );

  useEffect(() => {
    return () => {
      if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);
    };
  }, [filePreviewUrl]);

  const evidenceMutation = useMutation({
    mutationFn: () => addDisputeEvidence(dispute.id, { file, note }),
    onMutate: () => setFormError(null),
    onSuccess: async (updated) => {
      queryClient.setQueryData(["dispute", dispute.id, userId], updated);
      await queryClient.invalidateQueries({ queryKey: ["disputes"] });
      setFile(null);
      setNote("");
      toast({ title: "Evidence added", tone: "success" });
    },
    onError: (err) => setFormError(err),
  });

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0] ?? null;
    setFile(picked);
    event.target.value = "";
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file && !note.trim()) {
      setFormError("Add a photo or write a note first.");
      return;
    }
    evidenceMutation.mutate();
  };

  return (
    <section
      aria-label="Evidence"
      className="rounded-[8px] border border-line bg-surface p-5 sm:p-6"
    >
      <h2 className="font-serif text-xl font-normal text-ink">Evidence</h2>
      {dispute.evidence.length === 0 ? (
        <p className="mt-2 text-sm text-ink-muted">
          No photos or additional notes have been uploaded yet.
        </p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {dispute.evidence.map((ev) => (
            <div
              key={ev.id}
              className="overflow-hidden rounded-[6px] border border-line bg-background/50"
            >
              {ev.url ? (
                <div className="aspect-[4/3] w-full overflow-hidden bg-surface-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ev.url}
                    alt={ev.note || "Evidence photo"}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : null}
              <div className="p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-ink">
                    {partyLabel(ev.from)}
                  </span>
                  <span className="text-ink-subtle">
                    {formatDateTime(ev.at)}
                  </span>
                </div>
                {ev.note ? (
                  <p className="mt-1.5 leading-relaxed text-ink-muted">
                    {ev.note}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}

      {dispute.can_add_evidence ? (
        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-4 border-t border-line pt-5"
        >
          <h3 className="font-serif text-lg font-normal text-ink">
            {dispute.role === "seller" ? "Add your side" : "Add evidence"}
          </h3>
          <p className="text-xs text-ink-muted">
            {dispute.role === "seller"
              ? "Share photos of packaging, dispatch, or a note explaining what you sent."
              : "Upload additional photos or context for LOOP's review."}
          </p>

          <ApiErrorAlert error={formError} />

          <div>
            <Label htmlFor="evidence-note">Note</Label>
            <Textarea
              id="evidence-note"
              rows={3}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Write a clear, factual note..."
              className="mt-1.5"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {filePreviewUrl ? (
              <div className="relative h-16 w-16 overflow-hidden rounded-[4px] border border-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={filePreviewUrl}
                  alt="Selected evidence"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  aria-label="Remove selected photo"
                  onClick={() => setFile(null)}
                  className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-ink/80 text-surface"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : null}

            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[4px] border border-line-strong bg-surface px-3.5 text-sm font-medium text-ink hover:border-ink">
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              <span>{file ? "Replace photo" : "Attach photo"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            <Button
              type="submit"
              variant="primary"
              loading={evidenceMutation.isPending}
              disabled={evidenceMutation.isPending}
            >
              {dispute.role === "seller" ? "Submit response" : "Add evidence"}
            </Button>
          </div>
        </form>
      ) : null}
    </section>
  );
}
