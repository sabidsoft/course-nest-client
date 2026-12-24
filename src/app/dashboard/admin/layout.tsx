import PrivateRoute from '@/components/shared/PrivateRoute';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PrivateRoute allowedRole="ADMIN">
      {children}
    </PrivateRoute>
  );
}