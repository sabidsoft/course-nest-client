'use client';

import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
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
  'mt-2 block w-full rounded-lg border border-border bg-white p-3 font-normal focus:outline-primary disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-60';

export default function CourseForm({
  course,
  onClose,
}: CourseFormProps) {
  const router = useRouter();
  const client = useQueryClient();

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');

  // Clear Temporary Image URL
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  // Course Form
  const {
    control,
    register,
    setValue,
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

  // Watch Image URL
  const urlValue = useWatch({
    control,
    name: 'imageUrl',
  });

  const hasUrl = Boolean(urlValue?.trim());

  // Select Image
  function selectImage(image: File) {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(image.type)) {
      toast.error('Choose a JPG, PNG or WebP image.');
      return;
    }

    if (image.size > 2 * 1024 * 1024 || !image.size) {
      toast.error('Choose a non-empty image up to 2 MB.');
      return;
    }

    // Clear Image URL
    setValue('imageUrl', '', {
      shouldValidate: true,
    });

    setFile(image);
    setPreview(URL.createObjectURL(image));
  }

  // Remove Image
  function removeImage() {
    setFile(null);
    setPreview('');

    setValue('imageUrl', '', {
      shouldValidate: true,
      shouldDirty: true,
    });
  }

  // Image Preview
  const cover =
    preview ||
    (urlValue &&
    /^https?:\/\//i.test(urlValue) &&
    URL.canParse(urlValue)
      ? urlValue
      : '');

  // Create or Update Course
  const save = useMutation({
    mutationFn: async (values: CourseInput) => {
      let imageUrl = values.imageUrl;

      // Upload Selected Image
      if (file) {
        const upload = await fetch('/api/courses/image', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': file.type,
          },
          body: file,
        });

        const result = await upload
          .json()
          .catch(() => null);

        if (!upload.ok || !result?.data?.imageUrl) {
          throw new Error(
            result?.message || 'Image upload failed.'
          );
        }

        imageUrl = result.data.imageUrl;

        setValue('imageUrl', imageUrl);

        setFile(null);
        setPreview('');
      }

      // Course API
      const url = course
        ? '/api/courses/' + course.id
        : '/api/courses';

      const response = await fetch(url, {
        method: course ? 'PATCH' : 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...values,
          imageUrl: imageUrl || null,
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
      onSubmit={handleSubmit((values) =>
        save.mutate(values)
      )}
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
          {...register('price', {
            valueAsNumber: true,
          })}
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
          disabled={!!file || save.isPending}
          className={field}
          placeholder="https://example.com/course.jpg"
        />

        <span className="text-danger">
          {errors.imageUrl?.message}
        </span>

        {file && (
          <span className="mt-2 block text-xs font-normal text-muted">
            Remove the selected image to use a URL.
          </span>
        )}
      </label>

      {/* Image Upload */}
      <div className="sm:col-span-2">
        <label htmlFor="cover">
          Upload course image (optional)
        </label>

        <input
          id="cover"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={hasUrl || save.isPending}
          className={`${field} cursor-pointer file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-semibold file:text-primary hover:file:bg-indigo-100 disabled:file:cursor-not-allowed`}
          onChange={(event) => {
            const image = event.target.files?.[0];

            event.target.value = '';

            if (image) {
              selectImage(image);
            }
          }}
        />

        {/* Upload Information */}
        <p className="mt-2 text-xs font-normal text-muted">
          {hasUrl
            ? 'Clear the URL to upload a file.'
            : file
              ? file.name
              : 'JPG, PNG or WebP up to 2 MB.'}
        </p>

        {/* Image Preview */}
        {cover && (
          <div className="mt-4">
            <Image
              src={cover}
              alt="Course cover preview"
              width={480}
              height={270}
              unoptimized
              className="aspect-video w-full max-w-sm rounded-xl border border-border object-cover"
            />
          </div>
        )}

        {/* Remove Image */}
        {(file || hasUrl) && (
          <button
            type="button"
            disabled={save.isPending}
            onClick={removeImage}
            className="mt-3 text-sm font-semibold text-danger transition-colors hover:underline disabled:opacity-50"
          >
            Remove image
          </button>
        )}
      </div>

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
            ? file
              ? 'Uploading image...'
              : 'Saving...'
            : course
              ? 'Save Changes'
              : 'Create Course'}
        </button>

        {!save.isPending &&
          (onClose ? (
            <button
              type="button"
              onClick={onClose}
            >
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