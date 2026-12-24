import CourseForm from '@/components/courses/CourseForm';

export default function AddCoursePage() {
  return (
    <section className="mx-auto max-w-4xl">
      <h2 className="mb-2 text-3xl font-bold">Add Course</h2>
      <p className="mb-6 text-muted">
        Your course will appear in the catalog as soon as you create it.
      </p>
      <CourseForm />
    </section>
  );
}
