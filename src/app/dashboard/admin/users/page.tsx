'use client';

import { useState } from 'react';
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  Search,
  LoaderCircle,
  Users,
  Ban,
  CheckCircle,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  isBlocked: boolean;
  createdAt: string;
}

export default function ManageUsersPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');

  // Get All Users
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['admin-users', user?.id],

    enabled: user?.role === 'ADMIN',

    queryFn: async (): Promise<User[]> => {
      const response = await fetch('/api/admin/users', {
        credentials: 'include',
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load users');
      }

      return result.data;
    },
  });

  // Change User Role
  const roleMutation = useMutation({
    mutationFn: async ({
      id,
      role,
    }: {
      id: string;
      role: string;
    }) => {
      const response = await fetch(`/api/admin/users/${id}/role`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to update role');
      }

      return result.message;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['admin-users'],
      });
    },
  });

  // Block or Unblock User
  const blockMutation = useMutation({
    mutationFn: async ({
      id,
      isBlocked,
    }: {
      id: string;
      isBlocked: boolean;
    }) => {
      const response = await fetch(`/api/admin/users/${id}/block`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isBlocked }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to update user');
      }

      return result.message;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['admin-users'],
      });
    },
  });

  // Loading State
  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle
          size={40}
          className="animate-spin text-primary"
        />
      </div>
    );
  }

  // Error State
  if (isError) {
    return (
      <div className="py-20 text-center">
        <p className="text-danger">Failed to load users.</p>

        <button
          onClick={() => refetch()}
          className="mt-4 rounded-lg bg-primary px-5 py-3 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Search Users
  const filteredUsers = data.filter((item) => {
    const keyword = search.trim().toLowerCase();

    return (
      item.name.toLowerCase().includes(keyword) ||
      item.email.toLowerCase().includes(keyword)
    );
  });

  const isUpdating =
    roleMutation.isPending || blockMutation.isPending;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-heading sm:text-3xl">
          Manage Users
        </h2>

        <p className="mt-2 text-sm text-muted">
          Manage user roles and account access.
        </p>
      </div>

      {/* Search */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-white p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <Users size={21} className="text-primary" />

          <span className="font-semibold">
            Total Users ({data.length})
          </span>
        </div>

        <div className="relative w-full sm:max-w-sm">
          <Search
            size={18}
            className="absolute top-1/2 left-4 -translate-y-1/2 text-muted"
          />

          <input
            type="search"
            placeholder="Search by name or email"
            aria-label="Search users"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-lg border border-border py-3 pr-4 pl-11 text-sm outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Success Message */}
      {(roleMutation.isSuccess || blockMutation.isSuccess) && (
        <div className="rounded-lg bg-green-50 p-4 text-sm text-success">
          {roleMutation.data || blockMutation.data}
        </div>
      )}

      {/* Error Message */}
      {(roleMutation.isError || blockMutation.isError) && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-danger">
          {roleMutation.error?.message ||
            blockMutation.error?.message}
        </div>
      )}

      {/* Users Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-white">
        {filteredUsers.length === 0 ? (
          <div className="py-16 text-center">
            <Users size={48} className="mx-auto text-muted" />

            <p className="mt-4 font-semibold">
              No users found
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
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
                {filteredUsers.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-50"
                  >
                    {/* User Information */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-primary">
                          {item.name.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="font-semibold text-heading">
                            {item.name}
                            {user?.id === item.id && ' (You)'}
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
                        disabled={user?.id === item.id || isUpdating}
                        onChange={(event) => {
                          const role = event.target.value;

                          const confirmed = window.confirm(
                            `Change ${item.name}'s role to ${role}?`
                          );

                          if (confirmed) {
                            blockMutation.reset();

                            roleMutation.mutate({
                              id: item.id,
                              role,
                            });
                          }
                        }}
                        className="rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-primary disabled:opacity-50"
                      >
                        <option value="STUDENT">Student</option>
                        <option value="INSTRUCTOR">Instructor</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </td>

                    {/* Joined Date */}
                    <td className="px-6 py-5 text-muted">
                      {new Date(item.createdAt).toLocaleDateString(
                        'en-GB'
                      )}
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
                        disabled={user?.id === item.id || isUpdating}
                        onClick={() => {
                          const action = item.isBlocked
                            ? 'Unblock'
                            : 'Block';

                          const confirmed = window.confirm(
                            `${action} ${item.name}?`
                          );

                          if (confirmed) {
                            roleMutation.reset();

                            blockMutation.mutate({
                              id: item.id,
                              isBlocked: !item.isBlocked,
                            });
                          }
                        }}
                        className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors disabled:opacity-40 ${
                          item.isBlocked
                            ? 'bg-green-50 text-success hover:bg-green-100'
                            : 'bg-red-50 text-danger hover:bg-red-100'
                        }`}
                      >
                        {item.isBlocked ? (
                          <>
                            <CheckCircle size={16} />
                            Unblock
                          </>
                        ) : (
                          <>
                            <Ban size={16} />
                            Block
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}