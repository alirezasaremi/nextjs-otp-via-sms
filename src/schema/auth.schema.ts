import { normalizeLocalizedDigitsAndTrim } from "@/lib/digits";
import { z } from "zod";

export const phoneSchema = z.object({
  phone: z
    .string()
    .transform((value) => normalizeLocalizedDigitsAndTrim(value))
    .refine((value) => /^09\d{9}$/.test(value), {
      message: "Phone numbers must be 11 digits and starts with 09",
    }),
});

export const codeSchema = z.object({
  code: z
    .string()
    .transform((value) => normalizeLocalizedDigitsAndTrim(value))
    .refine((value) => /^\d{6}$/.test(value), {
      message: "The verify code must be 6 digits.",
    }),
});

export type PhoneFormValues = z.infer<typeof phoneSchema>;
export type CodeFormValues = z.infer<typeof codeSchema>;
