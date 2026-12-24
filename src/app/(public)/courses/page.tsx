'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import CourseCard from '@/components/courses/CourseCard';
import type { Course } from '@/types/course';
import { categories } from '@/validations/course.validation';

interface CoursesData {
  courses: Course[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export default function CoursesPage() {
  return (
    <Suspense
      fallback={
        <p className="container py-16">
          Loading courses...
        </p>
      }
    >
      <CourseList />
    </Suspense>
  );
}

function CourseList() {
  const params = useSearchParams();

  const selected = params.get('category') || '';

  const category = categories.includes(selected)
    ? selected
    : '';

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  function setCategory(value: string) {
    const url = value
      ? `/courses?category=${encodeURIComponent(value)}`
      : '/courses';

    window.history.replaceState(null, '', url);
  }

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['courses', search, category, sort, page],

    queryFn: async (): Promise<CoursesData> => {
      const params = new URLSearchParams({
        search,
        category,
        sort,
        page: String(page),
        limit: '6',
      });

      const response = await fetch(`/api/courses?${params}`);

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load courses');
      }

      return result.data;
    },
  });

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSearch(searchInput.trim());
    setPage(1);
  }

  function resetFilters() {
    setSearchInput('');
    setSearch('');
    setCategory('');
    setSort('newest');
    setPage(1);
  }

  return (
    <>
      {/* Page Header */}
      <section className="bg-indigo-50 py-14">
        <div className="container text-center">
          <h1 className="text-4xl font-bold text-heading md:text-5xl">
            Explore <span className="text-primary">Courses</span>
          </h1>

          <p className="mt-4 text-muted">
            Find the right course and take your skills to the next level.
          </p>
        </div>
      </section>

      <section className="container py-12">
        {/* Search and Filters */}
        <div className="mb-10 rounded-2xl border border-border bg-white p-5">
          <div className="flex flex-col gap-4 lg:flex-row">
            {/* Search */}
            <form
              onSubmit={handleSearch}
              className="flex flex-1 gap-2"
            >
              <input
                type="search"
                placeholder="Search courses..."
                aria-label="Search courses"
                value={searchInput}
                maxLength={100}
                onChange={(event) =>
                  setSearchInput(event.target.value)
                }
                className="min-w-0 flex-1 rounded-lg border border-border px-4 py-3 text-sm outline-none focus:border-primary"
              />

              <button
                type="submit"
                aria-label="Search"
                className="rounded-lg bg-primary px-5 text-white transition-colors hover:bg-primary-hover"
              >
                <Search size={20} />
              </button>
            </form>

            {/* Category Filter */}
            <select
              value={category}
              aria-label="Filter by category"
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-border bg-white px-4 py-3 text-sm outline-none focus:border-primary"
            >
              <option value="">All Categories</option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            {/* Sorting */}
            <select
              value={sort}
              aria-label="Sort courses"
              onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-border bg-white px-4 py-3 text-sm outline-none focus:border-primary"
            >
              <option value="newest">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            {/* Reset */}
            <button
              type="button"
              onClick={resetFilters}
              className="flex items-center justify-center gap-2 rounded-lg border border-border px-5 py-3 text-sm font-medium transition-colors hover:bg-indigo-50 hover:text-primary"
            >
              <RotateCcw size={16} />
              Reset
            </button>
          </div>
        </div>

        {/* Loading State */}
        {isPending && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-2xl border border-border bg-white"
              >
                <div className="aspect-video bg-slate-200" />

                <div className="space-y-4 p-5">
                  <div className="h-6 w-3/4 rounded bg-slate-200" />
                  <div className="h-4 rounded bg-slate-200" />
                  <div className="h-4 w-2/3 rounded bg-slate-200" />
                  <div className="h-10 rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {isError && (
          <div className="py-16 text-center">
            <p className="font-medium text-danger">
              Failed to load courses.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {data?.courses.length === 0 && (
          <div className="py-16 text-center">
            <BookOpen size={50} className="mx-auto text-muted" />

            <h2 className="mt-5 text-xl font-bold text-heading">
              No courses found
            </h2>

            <p className="mt-2 text-muted">
              Try a different search or category.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 font-semibold text-primary"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Course List */}
        {data && data.courses.length > 0 && (
          <>
            <p className="mb-6 text-sm text-muted">
              Showing {data.courses.length} of {data.pagination.total} courses
            </p>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        {data && data.pagination.totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-4">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="flex items-center gap-1 rounded-lg border border-border bg-white px-4 py-3 text-sm font-medium hover:bg-indigo-50 disabled:opacity-50"
            >
              <ChevronLeft size={18} />
              Previous
            </button>

            <span className="text-sm font-medium">
              {page} / {data.pagination.totalPages}
            </span>

            <button
              type="button"
              disabled={page === data.pagination.totalPages}
              onClick={() => setPage(page + 1)}
              className="flex items-center gap-1 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
            >
              Next
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </section>
    </>
  );
}