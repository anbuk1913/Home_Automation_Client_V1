import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Users,
  Search,
  UserPlus,
  Edit2,
  Clock,
  CheckCircle,
  X,
  Save,
  ChevronLeft,
  ChevronRight,
  Server,
  Phone,
  Mail,
  User as UserIcon,
} from 'lucide-react';
import AdminNavbar from '../../components/AdminNavbar';
import LoadingScreen from '../../components/LoadingScreen';
import Toast from '../../components/Toast';
import { api, getAssetUrl } from '../../services/api';
import { User } from '../../types';

const AdminUsersPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialPage = parseInt(searchParams.get('page') || '1', 10);
  const initialSearch = searchParams.get('search') || '';

  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState<number>(initialPage);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [searchTerm, setSearchTerm] = useState<string>(initialSearch);
  const [loading, setLoading] = useState<boolean>(true);

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [editUserId, setEditUserId] = useState<string>('');
  const [editName, setEditName] = useState<string>('');
  const [editEmail, setEditEmail] = useState<string>('');
  const [editPhone, setEditPhone] = useState<string>('');
  const [editIsActive, setEditIsActive] = useState<boolean>(true);
  const [savingEdit, setSavingEdit] = useState<boolean>(false);

  // Add Client Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [addName, setAddName] = useState<string>('');
  const [addEmail, setAddEmail] = useState<string>('');
  const [addPhone, setAddPhone] = useState<string>('');
  const [addPassword, setAddPassword] = useState<string>('');
  const [addStatus, setAddStatus] = useState<'active' | 'block'>('active');
  const [savingAdd, setSavingAdd] = useState<boolean>(false);

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  };

  const fetchUsers = useCallback(
    async (currentPage: number, search: string) => {
      setLoading(true);
      try {
        const res = await api.getAdminUsers(currentPage, search);
        if (res.success) {
          setUsers(res.users);
          setPage(res.page);
          setTotalPages(res.totalPages || 1);
        } else {
          showToast('Failed to load clients', 'error');
        }
      } catch (err: any) {
        console.error('Fetch users error:', err);
        showToast(err.message || 'Error fetching client list', 'error');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchUsers(page, searchTerm);
  }, [page, searchTerm, fetchUsers]);

  // Handle Search Input Change with debounce
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchTerm(val);
    setPage(1);
    setSearchParams(val ? { search: val, page: '1' } : { page: '1' });
  };

  const goToPage = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
    setSearchParams(searchTerm ? { search: searchTerm, page: newPage.toString() } : { page: newPage.toString() });
  };

  // Open Edit Modal
  const openEditModal = (u: User, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditUserId(u._id);
    setEditName(u.name || '');
    setEditEmail(u.email || '');
    setEditPhone(u.phone ? String(u.phone) : '');
    setEditIsActive(!!u.isActive);
    setIsEditModalOpen(true);
  };

  // Submit Edit User
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || !editEmail.trim()) {
      showToast('Name and email are required', 'error');
      return;
    }
    setSavingEdit(true);
    try {
      const res = await api.editAdminUser({
        userId: editUserId,
        name: editName.trim(),
        email: editEmail.trim(),
        phone: editPhone.trim(),
        isActive: editIsActive,
      });

      if (res.success) {
        showToast('Client details updated successfully!', 'success');
        setIsEditModalOpen(false);
        fetchUsers(page, searchTerm);
      } else {
        showToast(res.message || 'Failed to update client', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to update client', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  // Submit Add Client
  const handleSaveAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim() || !addEmail.trim() || !addPassword) {
      showToast('Name, email, and password are required', 'error');
      return;
    }
    if (addPassword.length < 8) {
      showToast('Password must be at least 8 characters long', 'error');
      return;
    }

    setSavingAdd(true);
    try {
      const res = await api.addNewClient({
        name: addName.trim(),
        email: addEmail.trim(),
        password: addPassword,
        phone: addPhone.trim(),
        status: addStatus,
      });

      if (res.success) {
        showToast('New client added successfully!', 'success');
        setIsAddModalOpen(false);
        setAddName('');
        setAddEmail('');
        setAddPhone('');
        setAddPassword('');
        setAddStatus('active');
        fetchUsers(page, searchTerm);
      } else {
        showToast(res.message || 'Failed to add client', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to add client', 'error');
    } finally {
      setSavingAdd(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-darker text-brand-light flex flex-col font-quicksand">
      <AdminNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
        {/* Header Title */}
        <div className="text-center mb-8 relative">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-green flex items-center justify-center gap-3">
            <Users className="w-8 h-8" />
            <span>Client Management</span>
          </h1>
          <div className="w-16 h-1 bg-gradient-to-r from-brand-green to-brand-green-light rounded-full mx-auto mt-3" />
        </div>

        {/* Controls Section: Search & Add Button */}
        <div className="bg-brand-card border border-brand-border-dark rounded-2xl p-4 sm:p-6 mb-8 shadow-xl">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative flex-1 w-full">
              <Search className="w-5 h-5 text-brand-green absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={handleSearchChange}
                placeholder="Search by name or email..."
                className="w-full pl-12 pr-4 py-3 bg-brand-darker border border-brand-border-dark rounded-xl text-brand-light focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green transition-all"
              />
            </div>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-green to-brand-green-light hover:from-brand-green-light hover:to-brand-green text-brand-darker font-bold rounded-xl shadow-lg shadow-brand-green/20 transition-all duration-300 transform hover:-translate-y-0.5 whitespace-nowrap"
            >
              <UserPlus className="w-5 h-5" />
              <span>Add New Client</span>
            </button>
          </div>
        </div>

        {/* Content Section */}
        {loading ? (
          <div className="py-20">
            <LoadingScreen />
          </div>
        ) : users && users.length > 0 ? (
          <>
            {/* Desktop Table View */}
            <div className="hidden lg:block bg-brand-card border border-brand-border-dark rounded-2xl overflow-hidden shadow-2xl mb-8">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-brand-darker border-b border-brand-border-dark text-xs uppercase tracking-wider text-brand-green">
                      <th className="py-4 px-4 font-bold">Profile</th>
                      <th className="py-4 px-4 font-bold">Name</th>
                      <th className="py-4 px-4 font-bold">Email</th>
                      <th className="py-4 px-4 font-bold">Phone</th>
                      <th className="py-4 px-4 font-bold">Request</th>
                      <th className="py-4 px-4 font-bold">Status</th>
                      <th className="py-4 px-4 font-bold">Devices</th>
                      <th className="py-4 px-4 font-bold text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border-dark">
                    {users.map((u) => {
                      const profileSrc = u.picture
                        ? getAssetUrl(u.picture)
                        : getAssetUrl('/images/profile.png');
                      return (
                        <tr
                          key={u._id}
                          onClick={() => navigate(`/admin/user/${u._id}`)}
                          className="hover:bg-brand-hover/50 cursor-pointer transition-colors duration-200"
                        >
                          <td className="py-4 px-4">
                            <img
                              src={profileSrc}
                              alt={u.name || 'User'}
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = getAssetUrl('/images/profile.png');
                              }}
                              className="w-11 h-11 rounded-full object-cover border-2 border-brand-green shadow-md"
                            />
                          </td>
                          <td className="py-4 px-4 font-bold text-brand-light">
                            {u.name || 'Unnamed Client'}
                          </td>
                          <td className="py-4 px-4 text-brand-gray text-sm">{u.email || 'N/A'}</td>
                          <td className="py-4 px-4 text-brand-gray text-sm">{u.phone || 'N/A'}</td>
                          <td className="py-4 px-4">
                            {u.request ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-400/20 text-amber-400 border border-amber-400/30">
                                <Clock className="w-3.5 h-3.5" />
                                <span>Pending</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-brand-green/20 text-brand-green border border-brand-green/30">
                                <CheckCircle className="w-3.5 h-3.5" />
                                <span>Completed</span>
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4">
                            {u.isActive ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                <span>Active</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-red-500/20 text-red-400 border border-red-500/30">
                                <span className="w-2 h-2 rounded-full bg-red-400" />
                                <span>Blocked</span>
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4 font-bold text-brand-light">
                            <span className="inline-flex items-center gap-1">
                              <Server className="w-4 h-4 text-brand-green" />
                              <span>{u.deviceCount ?? 0}</span>
                            </span>
                          </td>
                          <td className="py-4 px-4 text-center">
                            <button
                              onClick={(e) => openEditModal(u, e)}
                              className="inline-flex items-center gap-1 px-4 py-1.5 bg-brand-border-dark hover:bg-brand-hover text-brand-light hover:text-brand-green rounded-lg border border-brand-border text-xs font-semibold transition-all"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards View */}
            <div className="block lg:hidden space-y-4 mb-8">
              {users.map((u) => {
                const profileSrc = u.picture
                  ? getAssetUrl(u.picture)
                  : getAssetUrl('/images/profile.png');
                return (
                  <div
                    key={u._id}
                    onClick={() => navigate(`/admin/user/${u._id}`)}
                    className="bg-brand-card border border-brand-border-dark rounded-2xl p-5 shadow-lg active:scale-98 transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-4 mb-4">
                      <img
                        src={profileSrc}
                        alt={u.name || 'User'}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = getAssetUrl('/images/profile.png');
                        }}
                        className="w-14 h-14 rounded-full object-cover border-2 border-brand-green shadow-md"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-bold text-brand-light truncate">
                          {u.name || 'Unnamed Client'}
                        </h3>
                        <p className="text-xs text-brand-gray truncate">{u.email || 'N/A'}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 py-3 border-y border-brand-border-dark mb-4 text-xs">
                      <div>
                        <span className="text-brand-gray block mb-1">Phone</span>
                        <span className="font-semibold text-brand-light">{u.phone || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-brand-gray block mb-1">Devices</span>
                        <span className="font-bold text-brand-green flex items-center gap-1">
                          <Server className="w-3.5 h-3.5" />
                          <span>{u.deviceCount ?? 0}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        {u.request ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-400/20 text-amber-400 border border-amber-400/30">
                            Pending
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-green/20 text-brand-green border border-brand-green/30">
                            Completed
                          </span>
                        )}

                        {u.isActive ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            Active
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-500/20 text-red-400 border border-red-500/30">
                            Blocked
                          </span>
                        )}
                      </div>

                      <button
                        onClick={(e) => openEditModal(u, e)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-brand-border-dark hover:bg-brand-hover text-brand-light rounded-lg border border-brand-border text-xs font-semibold"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6">
                <button
                  disabled={page <= 1}
                  onClick={() => goToPage(page - 1)}
                  className="p-2.5 rounded-xl bg-brand-card border border-brand-border-dark text-brand-gray hover:text-brand-green hover:border-brand-green disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
                  <button
                    key={pNum}
                    onClick={() => goToPage(pNum)}
                    className={`min-w-[40px] h-10 rounded-xl font-bold text-sm transition-all border ${
                      pNum === page
                        ? 'bg-gradient-to-r from-brand-green to-brand-green-light text-brand-darker border-transparent shadow-lg shadow-brand-green/20'
                        : 'bg-brand-card border-brand-border-dark text-brand-gray hover:text-brand-light hover:border-brand-border'
                    }`}
                  >
                    {pNum}
                  </button>
                ))}

                <button
                  disabled={page >= totalPages}
                  onClick={() => goToPage(page + 1)}
                  className="p-2.5 rounded-xl bg-brand-card border border-brand-border-dark text-brand-gray hover:text-brand-green hover:border-brand-green disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16 bg-brand-card rounded-2xl border border-brand-border-dark p-8">
            <Users className="w-12 h-12 text-brand-gray mx-auto mb-4" />
            <h3 className="text-xl font-bold text-brand-light mb-2">No Clients Found</h3>
            <p className="text-brand-gray">
              {searchTerm ? 'No clients match your search query.' : 'There are no registered clients yet.'}
            </p>
          </div>
        )}
      </main>

      {/* Edit User Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-brand-card border border-brand-border-dark rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-brand-border-dark bg-brand-darker">
              <h3 className="text-xl font-bold text-brand-light flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-brand-green" />
                <span>Edit Client Details</span>
              </h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1 rounded-lg text-brand-gray hover:text-brand-light hover:bg-brand-hover transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-gray mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-brand-gray absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-brand-darker border border-brand-border-dark rounded-xl text-brand-light text-sm focus:outline-none focus:border-brand-green"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-gray mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-brand-gray absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-brand-darker border border-brand-border-dark rounded-xl text-brand-light text-sm focus:outline-none focus:border-brand-green"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-gray mb-1">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-brand-gray absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="10-digit number"
                    className="w-full pl-10 pr-4 py-2.5 bg-brand-darker border border-brand-border-dark rounded-xl text-brand-light text-sm focus:outline-none focus:border-brand-green"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editIsActive}
                    onChange={(e) => setEditIsActive(e.target.checked)}
                    className="w-5 h-5 rounded bg-brand-darker border-brand-border-dark text-brand-green focus:ring-brand-green focus:ring-offset-brand-card"
                  />
                  <span className="text-sm font-semibold text-brand-light">Active Client Status</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-5 border-t border-brand-border-dark">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  disabled={savingEdit}
                  className="px-5 py-2.5 bg-brand-border-dark hover:bg-brand-hover text-brand-light font-medium rounded-xl text-sm transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-brand-green to-brand-green-light hover:from-brand-green-light hover:to-brand-green text-brand-darker font-bold rounded-xl text-sm shadow-lg shadow-brand-green/20 disabled:opacity-60 transition-all"
                >
                  {savingEdit ? (
                    <div className="w-4 h-4 border-2 border-brand-darker border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Client Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-brand-card border border-brand-border-dark rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-brand-border-dark bg-brand-darker">
              <h3 className="text-xl font-bold text-brand-light flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-brand-green" />
                <span>Add New Client</span>
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-brand-gray hover:text-brand-light hover:bg-brand-hover transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSaveAdd} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-gray mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  placeholder="e.g. John Doe"
                  required
                  className="w-full px-4 py-2.5 bg-brand-darker border border-brand-border-dark rounded-xl text-brand-light text-sm focus:outline-none focus:border-brand-green"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-gray mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={addEmail}
                  onChange={(e) => setAddEmail(e.target.value)}
                  placeholder="client@example.com"
                  required
                  className="w-full px-4 py-2.5 bg-brand-darker border border-brand-border-dark rounded-xl text-brand-light text-sm focus:outline-none focus:border-brand-green"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-gray mb-1">
                  Phone (Optional)
                </label>
                <input
                  type="text"
                  value={addPhone}
                  onChange={(e) => setAddPhone(e.target.value)}
                  placeholder="10-digit number"
                  className="w-full px-4 py-2.5 bg-brand-darker border border-brand-border-dark rounded-xl text-brand-light text-sm focus:outline-none focus:border-brand-green"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-gray mb-1">
                  Password *
                </label>
                <input
                  type="password"
                  value={addPassword}
                  onChange={(e) => setAddPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  required
                  minLength={8}
                  className="w-full px-4 py-2.5 bg-brand-darker border border-brand-border-dark rounded-xl text-brand-light text-sm focus:outline-none focus:border-brand-green"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-gray mb-2">
                  Status *
                </label>
                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-brand-light">
                    <input
                      type="radio"
                      name="status"
                      value="active"
                      checked={addStatus === 'active'}
                      onChange={() => setAddStatus('active')}
                      className="text-brand-green focus:ring-brand-green"
                    />
                    <span>Active</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-brand-light">
                    <input
                      type="radio"
                      name="status"
                      value="block"
                      checked={addStatus === 'block'}
                      onChange={() => setAddStatus('block')}
                      className="text-brand-green focus:ring-brand-green"
                    />
                    <span>Block</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-5 border-t border-brand-border-dark">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  disabled={savingAdd}
                  className="px-5 py-2.5 bg-brand-border-dark hover:bg-brand-hover text-brand-light font-medium rounded-xl text-sm transition-all"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={savingAdd}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-brand-green to-brand-green-light hover:from-brand-green-light hover:to-brand-green text-brand-darker font-bold rounded-xl text-sm shadow-lg shadow-brand-green/20 disabled:opacity-60 transition-all"
                >
                  {savingAdd ? (
                    <div className="w-4 h-4 border-2 border-brand-darker border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>Save Client</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Global Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default AdminUsersPage;
