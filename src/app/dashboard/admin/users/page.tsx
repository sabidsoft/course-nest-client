'use client';

import { useState } from 'react';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  Ban,
  CheckCircle,
  Search,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import ConfirmModal, {
  type Confirmation,
} from '@/components/shared/ConfirmModal';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  isBlocked: boolean;
  createdAt: string;
}

type Change =
  | {
      id: string;
      action: 'role';
      role: string;
    }
  | {
      id: string;
      action: 'block';
      isBlocked: boolean;
    };

export default function ManageUsersPage() {
  const { user } = useAuth();
  const client = useQueryClient();

  const [search, setSearch] = useState('');

  const [confirmation, setConfirmation] =
    useState<Confirmation | null>(null);

  // Get All Users
  const users = useQuery({
    queryKey: ['admin-users', user?.id],

    enabled: user?.role === 'ADMIN',

    queryFn: async (): Promise<User[]> => {
      const response = await fetch('/api/admin/users', {
        credentials: 'include',
        cache: 'no-store',
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || 'Failed to load users.'
        );
      }

      return result.data;
    },
  });

  // Change Role or Block User
  const update = useMutation({
    mutationFn: async (change: Change) => {
      const body =
        change.action === 'role'
          ? { role: change.role }
          : { isBlocked: change.isBlocked };

      const response = await fetch(
        `/api/admin/users/${change.id}/${change.action}`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        }
      );

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || 'Failed to update user.'
        );
      }
    },

    onSuccess: async (_, change) => {
      if (change.action === 'role') {
        toast.success('User role updated.');
      } else {
        toast.success(
          change.isBlocked
            ? 'User blocked.'
            : 'User unblocked.'
        );
      }

      client.invalidateQueries({
        queryKey: ['admin-dashboard'],
      });

      await client.invalidateQueries({
        queryKey: ['admin-users'],
      });
    },

    onError: (error) => {
      toast.error(error.message);
    },
  });

  // Loading State
  if (users.isPending) {
    return <p role="status">Loading users...</p>;
  }

  // Error State
  if (users.isError) {
    return (
      <div role="alert">
        <p className="text-danger">
          {users.error.message}
        </p>

        <button
          className="mt-3 text-primary"
          onClick={() => users.refetch()}
        >
          Try Again
        </button>
      </div>
    );
  }

  // Search Users
  const keyword = search.trim().toLowerCase();

  const rows = users.data.filter(
    (item) =>
      item.name.toLowerCase().includes(keyword) ||
      item.email.toLowerCase().includes(keyword)
  );

  return (
    <section className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold sm:text-3xl">
          Manage Users
        </h2>

        <p className="mt-2 text-sm text-muted">
          Manage user roles and account access.
        </p>
      </div>

      {/* Search */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-white p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 font-semibold">
          <Users size={21} className="text-primary" />

          Total Users ({users.data.length})
        </div>

        <div className="relative w-full sm:max-w-sm">
          <Search
            size={18}
            className="absolute top-1/2 left-4 -translate-y-1/2 text-muted"
          />

          <input
            type="search"
            aria-label="Search users"
            placeholder="Search by name or email"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            className="w-full rounded-lg border border-border py-3 pr-4 pl-11 text-sm focus:outline-primary"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto rounded-2xl border border-border bg-white">
        {!rows.length ? (
          <p className="py-16 text-center text-muted">
            No users found.
          </p>
        ) : (
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-muted">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Joined Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {rows.map((item) => {
                const self = user?.id === item.id;

                const action = item.isBlocked
                  ? 'Unblock'
                  : 'Block';

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50"
                  >
                    {/* User Information */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-indigo-100 font-bold text-primary">
                          {item.name.charAt(0).toUpperCase()}
                        </span>

                        <div>
                          <p className="font-semibold">
                            {item.name}
                            {self && ' (You)'}
                          </p>

                          <p className="mt-1 text-xs text-muted">
                            {item.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Change Role */}
                    <td className="px-6 py-5">
                      <select
                        value={item.role}
                        aria-label={`Change role for ${item.name}`}
                        disabled={self || update.isPending}
                        className="rounded-lg border border-border bg-white py-2 pr-10 pl-3 disabled:opacity-50"
                        onChange={(event) => {
                          const role = event.target.value;

                          setConfirmation({
                            title: 'Change user role?',

                            message: `Change ${item.name}'s role to ${role}?`,

                            confirmText: 'Change role',

                            onConfirm: () => {
                              update.mutate({
                                id: item.id,
                                action: 'role',
                                role,
                              });
                            },
                          });
                        }}
                      >
                        <option value="STUDENT">
                          Student
                        </option>

                        <option value="INSTRUCTOR">
                          Instructor
                        </option>

                        <option value="ADMIN">
                          Admin
                        </option>
                      </select>
                    </td>

                    {/* Joined Date */}
                    <td className="px-6 py-5 text-muted">
                      {new Date(
                        item.createdAt
                      ).toLocaleDateString('en-GB')}
                    </td>

                    {/* Account Status */}
                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          item.isBlocked
                            ? 'bg-red-100 text-red-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {item.isBlocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>

                    {/* Block and Unblock */}
                    <td className="px-6 py-5">
                      <button
                        disabled={self || update.isPending}
                        className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-40 ${
                          item.isBlocked
                            ? 'bg-green-50 text-success'
                            : 'bg-red-50 text-danger'
                        }`}
                        onClick={() => {
                          setConfirmation({
                            title: `${action} user?`,

                            message: `${action} access for ${item.name}?`,

                            confirmText: action,

                            danger: !item.isBlocked,

                            onConfirm: () => {
                              update.mutate({
                                id: item.id,
                                action: 'block',
                                isBlocked: !item.isBlocked,
                              });
                            },
                          });
                        }}
                      >
                        {item.isBlocked ? (
                          <CheckCircle size={16} />
                        ) : (
                          <Ban size={16} />
                        )}

                        {action}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Confirmation Modal */}
      {confirmation && (
        <ConfirmModal
          action={confirmation}
          onClose={() => setConfirmation(null)}
        />
      )}
    </section>
  );
}