import type { Option } from "./types";

export interface WizardStepMeta {
  step: number;
  title: string;
  shortTitle: string;
}

export const WIZARD_STEPS: WizardStepMeta[] = [
  { step: 1, title: "Photos", shortTitle: "Photos" },
  { step: 2, title: "About the item", shortTitle: "About" },
  { step: 3, title: "Brand & category", shortTitle: "Category" },
  { step: 4, title: "Size & colour", shortTitle: "Size" },
  { step: 5, title: "Condition", shortTitle: "Condition" },
  { step: 6, title: "Measurements", shortTitle: "Measure" },
  { step: 7, title: "Hygiene", shortTitle: "Hygiene" },
  { step: 8, title: "Price", shortTitle: "Price" },
  { step: 9, title: "Pickup", shortTitle: "Pickup" },
  { step: 10, title: "Preview & publish", shortTitle: "Preview" },
];

export const IMAGE_KIND_OPTIONS: Option[] = [
  { value: "front", label: "Front" },
  { value: "back", label: "Back" },
  { value: "label", label: "Label" },
  { value: "defect", label: "Flaw close-up" },
  { value: "detail", label: "Detail" },
];

export const ETHNIC_TEMPLATE_OPTIONS: Option[] = [
  {
    value: "top",
    label: "Top-style (e.g. kurta, tunic, blouse)",
    description: "Chest, shoulder, length, and sleeve",
  },
  {
    value: "dress",
    label: "Dress-style (e.g. anarkali, gown, lehenga set)",
    description: "Bust, waist, hip, and length",
  },
  {
    value: "jacket",
    label: "Jacket-style (e.g. bandhgala, Nehru jacket, sherwani)",
    description: "Chest, shoulder, sleeve, and length",
  },
  {
    value: "none",
    label: "None (e.g. saree, dupatta, stole)",
    description: "No garment measurements required",
  },
];

export const MEASUREMENT_HOW_TO: Record<string, string> = {
  chest: "Lay flat and measure from armpit seam to armpit seam, then multiply by 2.",
  bust: "Lay flat and measure across the fullest part pit to pit, then multiply by 2.",
  shoulder: "Measure straight across the back from one shoulder seam to the other.",
  length: "Measure from the highest point of the shoulder straight down to the hem.",
  sleeve: "Measure from the shoulder seam along the outer edge to the end of the cuff.",
  waist: "Lay flat, measure across the top of the waistband, and multiply by 2.",
  hip: "Measure flat across the widest part of the hips and multiply by 2.",
  inseam: "Measure from the crotch seam along the inside leg down to the hem.",
  rise: "Measure from the crotch seam straight up to the top of the waistband.",
  insole_length: "Measure the inside footbed length from heel to toe tip.",
  width: "Measure the bag horizontally across its widest point.",
  depth: "Measure the base thickness from front to back.",
};

export function mapProblemToStep(problem: string): number {
  const lower = problem.toLowerCase();
  if (lower.includes("photo") || lower.includes("label") || lower.includes("close-up")) {
    return 1;
  }
  if (lower.includes("title") || lower.includes("description")) {
    return 2;
  }
  if (lower.includes("category") || lower.includes("brand")) {
    return 3;
  }
  if (lower.includes("size") || lower.includes("colour")) {
    return 4;
  }
  if (
    lower.includes("condition") ||
    lower.includes("checklist") ||
    lower.includes("new with tags") ||
    lower.includes("flaws")
  ) {
    return 5;
  }
  if (lower.includes("measurement")) {
    return 6;
  }
  if (lower.includes("hygiene")) {
    return 7;
  }
  if (lower.includes("price")) {
    return 8;
  }
  if (lower.includes("pincode") || lower.includes("city") || lower.includes("shipping from")) {
    return 9;
  }
  return 10;
}
