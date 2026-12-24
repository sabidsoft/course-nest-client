import PrivateRoute from '@/components/shared/PrivateRoute';

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PrivateRoute allowedRole="STUDENT">
      {children}
    </PrivateRoute>
  );
}