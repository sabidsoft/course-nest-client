import PrivateRoute from '@/components/shared/PrivateRoute';

export default function InstructorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PrivateRoute allowedRole="INSTRUCTOR">
      {children}
    </PrivateRoute>
  );
}