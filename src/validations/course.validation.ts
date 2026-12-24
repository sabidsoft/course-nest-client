import { z } from 'zod';

export const categories = [
  'Web Development',
  'Programming',
  'Design',
  'Marketing',
  'Business',
  'Data Science',
];

export const courseSchema = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(10).max(5000),
  category: z.string().trim().min(2, 'Select a category').max(80),
  price: z.number().int().min(10).max(500000),
  duration: z.string().trim().min(2).max(50),
  imageUrl: z
    .string()
    .trim()
    .refine(
      (url) => !url || z.url({ protocol: /^https?$/ }).safeParse(url).success,
      'Enter an HTTP or HTTPS URL',
    ),
});

export type CourseInput = z.infer<typeof courseSchema>;
