import { useMemo, useState } from 'react';
import {
  Eye,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserMinus,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { UserAccount, UserRole, UserStatus } from '../../types/aisat';

export function UsersPage() {
  const { users, addUser, updateUser, deleteUser, language } = useApp();
  const isAr = language === 'ar';

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | UserRole>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | UserStatus>('All');

  const [viewUser, setViewUser] = useState<UserAccount | null>(null);
  const [editUser, setEditUser] = useState<UserAccount | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  // Add / Edit form states
  const [formUsername, setFormUsername] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('User');
  const [formStatus, setFormStatus] = useState<UserStatus>('Active');

  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.status === 'Active').length;
    const inactive = users.filter((u) => u.status === 'Inactive').length;
    const admins = users.filter((u) => u.role === 'Admin').length;
    return { total, active, inactive, admins };
  }, [users]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      const matchQuery =
        !q || u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchRole = roleFilter === 'All' || u.role === roleFilter;
      const matchStatus = statusFilter === 'All' || u.status === statusFilter;
      return matchQuery && matchRole && matchStatus;
    });
  }, [users, query, roleFilter, statusFilter]);

  const openAddModal = () => {
    setFormUsername('');
    setFormEmail('');
    setFormRole('User');
    setFormStatus('Active');
    setAddOpen(true);
  };

  const openEditModal = (user: UserAccount) => {
    setFormUsername(user.username);
    setFormEmail(user.email);
    setFormRole(user.role);
    setFormStatus(user.status);
    setEditUser(user);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formUsername.trim() || !formEmail.trim()) return;
    addUser({
      username: formUsername.trim(),
      email: formEmail.trim(),
      role: formRole,
      status: formStatus,
    });
    setAddOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser || !formUsername.trim() || !formEmail.trim()) return;
    updateUser(editUser.id, {
      username: formUsername.trim(),
      email: formEmail.trim(),
      role: editUser.username === 'satellite_admin' ? 'Admin' : formRole,
      status: editUser.username === 'satellite_admin' ? 'Active' : formStatus,
    });
    setEditUser(null);
  };

  const kpis = [
    {
      label: isAr ? 'إجمالي المستخدمين' : 'Total Users',
      value: stats.total,
      icon: Users,
      tone: 'text-blue-600 bg-blue-50 border-blue-200 dark:text-sky-400 dark:bg-blue-500/10 dark:border-blue-500/25',
    },
    {
      label: isAr ? 'المستخدمون النشطون' : 'Active Users',
      value: stats.active,
      icon: UserCheck,
      tone: 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-500/10 dark:border-emerald-500/25',
    },
    {
      label: isAr ? 'غير النشطين' : 'Inactive Users',
      value: stats.inactive,
      icon: UserMinus,
      tone: 'text-slate-600 bg-slate-100 border-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:border-slate-700',
    },
    {
      label: isAr ? 'المشرفون' : 'Administrators',
      value: stats.admins,
      icon: ShieldCheck,
      tone: 'text-violet-600 bg-violet-50 border-violet-200 dark:text-violet-400 dark:bg-violet-500/10 dark:border-violet-500/25',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {isAr ? 'إدارة المستخدمين' : 'User Management'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isAr
              ? 'إدارة حسابات النظام والأدوار والصلاحيات.'
              : 'Manage system accounts, roles, and access.'}
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          {isAr ? 'إضافة مستخدم' : 'Add User'}
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0d1424]"
            >
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{k.label}</p>
                <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {k.value}
                </p>
              </div>
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${k.tone}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Search & Filters + Table */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-[#0d1424]">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4 dark:border-slate-800 sm:p-5">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isAr ? 'ابحث باسم المستخدم أو البريد' : 'Search username or email'}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 ps-9 pe-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'All' | UserRole)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            aria-label="Filter by role"
          >
            <option value="All">{isAr ? 'جميع الأدوار' : 'All Roles'}</option>
            <option value="Admin">{isAr ? 'مشرف' : 'Admin'}</option>
            <option value="User">{isAr ? 'مستخدم' : 'User'}</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | UserStatus)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            aria-label="Filter by status"
          >
            <option value="All">{isAr ? 'جميع الحالات' : 'All Statuses'}</option>
            <option value="Active">{isAr ? 'نشط' : 'Active'}</option>
            <option value="Inactive">{isAr ? 'غير نشط' : 'Inactive'}</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
                <th className="px-5 py-3 text-start">{isAr ? 'اسم المستخدم' : 'USERNAME'}</th>
                <th className="px-4 py-3 text-start">{isAr ? 'البريد الإلكتروني' : 'EMAIL'}</th>
                <th className="px-4 py-3 text-start">{isAr ? 'الدور' : 'ROLE'}</th>
                <th className="px-4 py-3 text-start">{isAr ? 'الحالة' : 'STATUS'}</th>
                <th className="px-4 py-3 text-start">{isAr ? 'تاريخ الإنشاء' : 'CREATED DATE'}</th>
                <th className="px-5 py-3 text-end">{isAr ? 'الإجراءات' : 'ACTIONS'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((user) => {
                const isRootAdmin = user.username === 'satellite_admin';
                return (
                  <tr
                    key={user.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/35"
                  >
                    <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {user.username}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {user.email}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${
                          user.role === 'Admin'
                            ? 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/25 dark:bg-violet-500/10 dark:text-violet-300'
                            : 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/25 dark:bg-blue-500/10 dark:text-sky-300'
                        }`}
                      >
                        {user.role === 'Admin'
                          ? isAr
                            ? 'مشرف'
                            : 'Admin'
                          : isAr
                          ? 'مستخدم'
                          : 'User'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${
                          user.status === 'Active'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300'
                            : 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {user.status === 'Active'
                          ? isAr
                            ? 'نشط'
                            : 'Active'
                          : isAr
                          ? 'غير نشط'
                          : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {user.createdDate}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewUser(user)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {isAr ? 'عرض' : 'View'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(user)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          {isAr ? 'تعديل' : 'Edit'}
                        </button>
                        {!isRootAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                updateUser(user.id, {
                                  role: user.role === 'Admin' ? 'User' : 'Admin',
                                })
                              }
                              className="rounded-md border border-violet-200 bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-700 hover:bg-violet-100 whitespace-nowrap shrink-0 dark:border-violet-500/25 dark:bg-violet-500/10 dark:text-violet-300"
                            >
                              {isAr ? 'تغيير الدور' : 'Change Role'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateUser(user.id, {
                                  status: user.status === 'Active' ? 'Inactive' : 'Active',
                                })
                              }
                              className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 hover:bg-amber-100 whitespace-nowrap shrink-0 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300"
                            >
                              {user.status === 'Active'
                                ? isAr
                                  ? 'تعطيل'
                                  : 'Deactivate'
                                : isAr
                                ? 'تفعيل'
                                : 'Activate'}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteUser(user.id)}
                              className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 whitespace-nowrap shrink-0 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              {isAr ? 'حذف' : 'Delete'}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    {isAr ? 'لا يوجد مستخدمون مطابقون للبحث.' : 'No matching users found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* View Modal */}
      {viewUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setViewUser(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-[#0d1424]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {isAr ? 'تفاصيل المستخدم' : 'User Details'}
              </h3>
              <button
                type="button"
                onClick={() => setViewUser(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">{isAr ? 'اسم المستخدم' : 'Username'}</dt>
                <dd className="font-semibold text-slate-900 dark:text-white">{viewUser.username}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">{isAr ? 'البريد الإلكتروني' : 'Email'}</dt>
                <dd className="font-mono text-xs text-slate-800 dark:text-slate-200">{viewUser.email}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">{isAr ? 'الدور' : 'Role'}</dt>
                <dd className="font-semibold text-slate-900 dark:text-white">{viewUser.role}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">{isAr ? 'الحالة' : 'Status'}</dt>
                <dd className="font-semibold text-slate-900 dark:text-white">{viewUser.status}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">{isAr ? 'تاريخ الإنشاء' : 'Created Date'}</dt>
                <dd className="font-mono text-xs text-slate-800 dark:text-slate-200 tabular-nums">
                  {viewUser.createdDate}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">{isAr ? 'عدد التحليلات' : 'Analyses'}</dt>
                <dd className="font-mono font-bold text-blue-600 dark:text-sky-400 tabular-nums">
                  {viewUser.analysesCount}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {(addOpen || editUser) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => {
            setAddOpen(false);
            setEditUser(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-[#0d1424]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {addOpen
                  ? isAr
                    ? 'إضافة مستخدم جديد'
                    : 'Add New User'
                  : isAr
                  ? 'تعديل المستخدم'
                  : 'Edit User'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setAddOpen(false);
                  setEditUser(null);
                }}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={addOpen ? handleAddSubmit : handleEditSubmit} className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isAr ? 'اسم المستخدم' : 'Username'}
                </label>
                <input
                  type="text"
                  required
                  value={formUsername}
                  onChange={(e) => setFormUsername(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isAr ? 'البريد الإلكتروني' : 'Email'}
                </label>
                <input
                  type="email"
                  required
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {isAr ? 'الدور' : 'Role'}
                  </label>
                  <select
                    value={formRole}
                    disabled={editUser?.username === 'satellite_admin'}
                    onChange={(e) => setFormRole(e.target.value as UserRole)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="User">{isAr ? 'مستخدم' : 'User'}</option>
                    <option value="Admin">{isAr ? 'مشرف' : 'Admin'}</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {isAr ? 'الحالة' : 'Status'}
                  </label>
                  <select
                    value={formStatus}
                    disabled={editUser?.username === 'satellite_admin'}
                    onChange={(e) => setFormStatus(e.target.value as UserStatus)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="Active">{isAr ? 'نشط' : 'Active'}</option>
                    <option value="Inactive">{isAr ? 'غير نشط' : 'Inactive'}</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setAddOpen(false);
                    setEditUser(null);
                  }}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  {addOpen ? (isAr ? 'إنشاء المستخدم' : 'Create User') : isAr ? 'حفظ التغييرات' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
