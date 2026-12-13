import { z } from "zod";

export function stripIndianPhone(raw: string): string {
  const withoutPlus91 = raw.trim().replace(/^\+91[\s-]*/, "");
  return withoutPlus91.replace(/[\s-]/g, "");
}

export const addressSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Enter the recipient's full name.")
    .max(100, "Name is too long."),
  phone: z
    .string()
    .trim()
    .refine((val) => /^[6-9]\d{9}$/.test(stripIndianPhone(val)), {
      message: "Enter a valid 10-digit Indian mobile number.",
    }),
  line1: z
    .string()
    .trim()
    .min(3, "Enter house/flat number and street.")
    .max(200, "Address line 1 is too long."),
  line2: z.string().trim().max(200, "Address line 2 is too long.").optional(),
  landmark: z.string().trim().max(120, "Landmark is too long.").optional(),
  state: z.string().trim().min(1, "Select a state."),
  city: z
    .string()
    .trim()
    .min(2, "Enter your city.")
    .max(80, "City name is too long."),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit pincode."),
  is_default: z.boolean().optional(),
});

export type AddressValues = z.infer<typeof addressSchema>;
