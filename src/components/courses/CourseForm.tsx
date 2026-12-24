'use client';

import { toast } from 'sonner';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  categories,
  courseSchema,
  type CourseInput,
} from '@/validations/course.validation';
import type { Course } from '@/types/course';

interface CourseFormProps {
  course?: Omit<Course, 'instructor'>;
  onClose?: () => void;
}

const field =
  'mt-2 block w-full rounded-lg border border-border bg-white p-3 font-normal focus:outline-primary';

export default function CourseForm({
  course,
  onClose,
}: CourseFormProps) {
  const router = useRouter();
  const client = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CourseInput>({
    resolver: zodResolver(courseSchema),

    defaultValues: {
      title: course?.title ?? '',
      description: course?.description ?? '',
      category: course?.category ?? '',
      price: course?.price,
      duration: course?.duration ?? '',
      imageUrl: course?.imageUrl ?? '',
    },
  });

  const save = useMutation({
    mutationFn: async (values: CourseInput) => {
      const url = course
        ? '/api/courses/' + course.id
        : '/api/courses';

      const response = await fetch(url, {
        method: course ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...values,
          imageUrl: values.imageUrl || null,
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || 'Could not save course.'
        );
      }
    },

    onSuccess: async () => {
      toast.success(
        course
          ? 'Course updated successfully'
          : 'Course created successfully'
      );

      for (const key of [
        'courses',
        'featured-courses',
        'course',
        'checkout-course',
        'instructor-dashboard',
        'instructor-students',
      ]) {
        client.invalidateQueries({
          queryKey: [key],
        });
      }

      await client.invalidateQueries({
        queryKey: ['my-courses'],
      });

      if (onClose) {
        onClose();
      } else {
        router.push('/dashboard/instructor/courses');
      }
    },

    onError: (error) => {
      toast.error(error.message);
    },
  });

  return (
    <form
      onSubmit={handleSubmit((values) => save.mutate(values))}
      className="grid gap-5 rounded-2xl border border-border bg-white p-5 text-sm font-semibold sm:grid-cols-2 sm:p-8"
    >
      {/* Course Title */}
      <label className="sm:col-span-2">
        Course title

        <input
          {...register('title')}
          className={field}
          placeholder="JavaScript for Beginners"
          required
          maxLength={150}
        />

        <span className="text-danger">
          {errors.title?.message}
        </span>
      </label>

      {/* Category */}
      <label>
        Category

        <select
          {...register('category')}
          className={field}
          required
        >
          <option value="">Select a category</option>

          {course && !categories.includes(course.category) && (
            <option value={course.category}>
              {course.category}
            </option>
          )}

          {categories.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>

        <span className="text-danger">
          {errors.category?.message}
        </span>
      </label>

      {/* Price */}
      <label>
        Price (BDT)

        <input
          type="number"
          {...register('price', { valueAsNumber: true })}
          className={field}
          placeholder="1500"
          min={10}
          max={500000}
          step={1}
          required
        />

        <span className="text-danger">
          {errors.price?.message}
        </span>
      </label>

      {/* Duration */}
      <label>
        Duration

        <input
          {...register('duration')}
          className={field}
          placeholder="6 weeks"
          maxLength={50}
          required
        />

        <span className="text-danger">
          {errors.duration?.message}
        </span>
      </label>

      {/* Image URL */}
      <label>
        Image URL (optional)

        <input
          type="url"
          {...register('imageUrl')}
          className={field}
          placeholder="https://example.com/course.jpg"
        />

        <span className="text-danger">
          {errors.imageUrl?.message}
        </span>
      </label>

      {/* Description */}
      <label className="sm:col-span-2">
        Description

        <textarea
          {...register('description')}
          rows={5}
          className={field}
          placeholder="What will students learn?"
          required
          maxLength={5000}
        />

        <span className="text-danger">
          {errors.description?.message}
        </span>
      </label>

      {/* Actions */}
      <div className="flex items-center gap-5 sm:col-span-2">
        <button
          type="submit"
          disabled={save.isPending}
          className="rounded-lg bg-primary px-5 py-3 text-white hover:bg-primary-hover disabled:opacity-50"
        >
          {save.isPending
            ? 'Saving...'
            : course
              ? 'Save Changes'
              : 'Create Course'}
        </button>

        {!save.isPending &&
          (onClose ? (
            <button type="button" onClick={onClose}>
              Cancel
            </button>
          ) : (
            <Link href="/dashboard/instructor/courses">
              Cancel
            </Link>
          ))}
      </div>
    </form>
  );
}