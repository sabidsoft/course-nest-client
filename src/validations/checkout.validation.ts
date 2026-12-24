import { z } from 'zod';

export const checkoutSchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(/^01[3-9]\d{8}$/, 'Enter a valid Bangladeshi mobile number'),

  address: z
    .string()
    .trim()
    .min(3, 'Address must be at least 3 characters')
    .max(50, 'Address cannot exceed 50 characters'),

  city: z
    .string()
    .trim()
    .min(2, 'Enter a valid city')
    .max(50, 'City cannot exceed 50 characters'),

  postcode: z
    .string()
    .trim()
    .regex(/^\d{4}$/, 'Enter a 4-digit postcode'),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;