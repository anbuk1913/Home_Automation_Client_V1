import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  FileText,
  Search,
  RefreshCw,
  X,
  Check,
  Eye,
  Clock,
  Copy,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import Swal from 'sweetalert2';
import AdminNavbar from '../../components/AdminNavbar';
import LoadingScreen from '../../components/LoadingScreen';
import Toast from '../../components/Toast';
import { api, getAssetUrl } from '../../services/api';
import { User } from '../../types';

interface CreatedDeviceModalData {
  roomId: string;
  pins: string[];
}

const AdminRequestsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialPage = parseInt(searchParams.get('page') || '1', 10);
  const initialSearch = searchParams.get('search') || '';

  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState<number>(initialPage);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [searchTerm, setSearchTerm] = useState<string>(initialSearch);
  const [loading, setLoading] = useState<boolean>(true);

  // Device Creation Success Modal (shows generated Room ID and Pin IDs)
  const [deviceModalData, setDeviceModalData] = useState<CreatedDeviceModalData | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  };

  const fetchRequests = useCallback(
    async (currentPage: number, search: string) => {
      setLoading(true);
      try {
        const res = await api.getAdminRequests(currentPage, search);
        if (res.success) {
          setUsers(res.users);
          setPage(res.page);
          setTotalPages(res.totalPages || 1);
        } else {
          showToast('Failed to load requests', 'error');
        }
      } catch (err: any) {
        console.error('Fetch requests error:', err);
        showToast(err.message || 'Error fetching pending requests', 'error');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchRequests(page, searchTerm);
  }, [page, searchTerm, fetchRequests]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearchParams(searchTerm ? { search: searchTerm, page: '1' } : { page: '1' });
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setPage(1);
    setSearchParams({ page: '1' });
  };

  const goToPage = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
    setSearchParams(searchTerm ? { search: searchTerm, page: newPage.toString() } : { page: newPage.toString() });
  };

  // Approve Request (Create Device)
  const handleApprove = async (user: User) => {
    const confirm = await Swal.fire({
      title: 'Approve Request?',
      text: `Do you want to create a new smart device board for ${user.name}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#8cbf3a',
      cancelButtonColor: '#374151',
      confirmButtonText: 'Yes, Create Board',
      background: '#262626',
      color: '#e5e7eb',
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await api.createDeviceForUser(user._id);
      if (res.success && res.data) {
        showToast('Device board created successfully!', 'success');
        setDeviceModalData({
          roomId: res.data.roomId,
          pins: res.data.pins || [],
        });
        fetchRequests(page, searchTerm);
      } else {
        showToast(res.message || 'Failed to create device', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Server error creating device', 'error');
    }
  };

  // Reject Request
  const handleReject = async (user: User) => {
    const confirm = await Swal.fire({
      title: 'Reject Request?',
      text: `Are you sure you want to reject ${user.name}'s board request?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#374151',
      confirmButtonText: 'Yes, Reject',
      background: '#262626',
      color: '#e5e7eb',
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await api.rejectUserRequest(user._id);
      if (res.success) {
        showToast('Request rejected successfully', 'success');
        fetchRequests(page, searchTerm);
      } else {
        showToast(res.message || 'Failed to reject request', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Server error rejecting request', 'error');
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-brand-darker text-brand-light flex flex-col font-quicksand">
      <AdminNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-brand-green to-brand-green-light bg-clip-text text-transparent mb-2">
            Board Requests
          </h1>
          <p className="text-brand-gray text-sm sm:text-base">
            Review and manage client requests for smart hardware controller boards
          </p>
        </div>

        {/* Controls Section */}
        <div className="bg-brand-card border border-brand-border-dark rounded-2xl p-4 sm:p-6 mb-8 shadow-xl">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative flex-1 w-full">
              <Search className="w-5 h-5 text-brand-green absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search users by name or email..."
                className="w-full pl-12 pr-4 py-3 bg-brand-darker border border-brand-border-dark rounded-xl text-brand-light focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green transition-all"
              />
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="submit"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-green to-brand-green-light hover:from-brand-green-light hover:to-brand-green text-brand-darker font-bold rounded-xl shadow-lg shadow-brand-green/20 transition-all duration-300"
              >
                <Search className="w-4 h-4" />
                <span>Search</span>
              </button>
              {searchTerm && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="px-4 py-3 bg-brand-border-dark hover:bg-brand-hover text-brand-light rounded-xl border border-brand-border transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => fetchRequests(page, searchTerm)}
                title="Refresh requests"
                className="p-3 bg-brand-border-dark hover:bg-brand-hover text-brand-gray hover:text-brand-green rounded-xl border border-brand-border transition-all"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>

        {/* Pending Requests List */}
        {loading ? (
          <div className="py-20">
            <LoadingScreen />
          </div>
        ) : users && users.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {users.map((u) => {
                const profileSrc = u.picture
                  ? getAssetUrl(u.picture)
                  : getAssetUrl('/images/profile.png');
                return (
                  <div
                    key={u._id}
                    className="bg-brand-card border border-brand-border-dark rounded-2xl p-6 shadow-xl flex flex-col justify-between hover:border-brand-green/50 transition-all duration-300 hover:-translate-y-1"
                  >
                    <div>
                      {/* Header */}
                      <div className="flex items-center justify-between gap-4 mb-4 pb-4 border-b border-brand-border-dark">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={profileSrc}
                            alt={u.name || 'User'}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = getAssetUrl('/images/profile.png');
                            }}
                            className="w-12 h-12 rounded-full object-cover border-2 border-brand-green shadow-md shrink-0"
                          />
                          <div className="min-w-0">
                            <h3 className="text-base font-bold text-brand-light truncate">
                              {u.name || 'Unknown User'}
                            </h3>
                            <p className="text-xs text-brand-gray truncate">{u.email || 'No email'}</p>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-400/20 text-amber-400 border border-amber-400/30 shrink-0">
                          <Clock className="w-3.5 h-3.5" />
                          <span>Pending</span>
                        </span>
                      </div>

                      {/* Meta Details */}
                      <div className="space-y-2 mb-6 text-xs text-brand-gray">
                        <div className="flex justify-between items-center py-1">
                          <span className="font-semibold uppercase tracking-wider">User ID:</span>
                          <span className="font-mono text-brand-light bg-brand-darker px-2 py-0.5 rounded border border-brand-border-dark text-[11px]">
                            {u._id}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-1">
                          <span className="font-semibold uppercase tracking-wider">Request Date:</span>
                          <span className="text-brand-light">
                            {u.createdAt
                              ? new Date(u.createdAt).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : 'Recent'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-2 border-t border-brand-border-dark">
                      <button
                        onClick={() => handleApprove(u)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-gradient-to-r from-brand-green to-brand-green-light hover:from-brand-green-light hover:to-brand-green text-brand-darker font-bold rounded-xl text-xs shadow-md shadow-brand-green/20 transition-all duration-200"
                      >
                        <Check className="w-4 h-4" />
                        <span>Approve</span>
                      </button>

                      <button
                        onClick={() => handleReject(u)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/40 rounded-xl text-xs font-bold transition-all duration-200"
                      >
                        <X className="w-4 h-4" />
                        <span>Reject</span>
                      </button>

                      <button
                        onClick={() => navigate(`/admin/user/${u._id}`)}
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-brand-border-dark hover:bg-brand-hover text-brand-light border border-brand-border rounded-xl text-xs font-semibold transition-all duration-200"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View</span>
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
                  className="p-2.5 rounded-xl bg-brand-card border border-brand-border-dark text-brand-gray hover:text-brand-green disabled:opacity-40 disabled:cursor-not-allowed transition-all"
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
                  className="p-2.5 rounded-xl bg-brand-card border border-brand-border-dark text-brand-gray hover:text-brand-green disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16 bg-brand-card rounded-2xl border border-brand-border-dark p-8">
            <FileText className="w-12 h-12 text-brand-gray mx-auto mb-4" />
            <h3 className="text-xl font-bold text-brand-light mb-2">No Requests Found</h3>
            <p className="text-brand-gray">
              {searchTerm
                ? 'No requests match your search criteria.'
                : 'There are currently no pending device board requests.'}
            </p>
          </div>
        )}
      </main>

      {/* Generated Device Info Modal */}
      {deviceModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-brand-card border border-brand-border-dark rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-brand-border-dark bg-brand-darker">
              <h3 className="text-lg font-bold text-brand-green flex items-center gap-2">
                <Check className="w-5 h-5" />
                <span>Device Created Successfully</span>
              </h3>
              <button
                onClick={() => setDeviceModalData(null)}
                className="p-1 rounded-lg text-brand-gray hover:text-brand-light hover:bg-brand-hover transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-brand-gray">
                Copy the Room ID and Pin IDs below to flash onto the ESP32 / ESP8266 microcontroller:
              </p>

              {/* Room ID */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-light mb-1">
                  Room ID
                </label>
                <div className="flex items-center gap-2 bg-brand-darker border border-brand-border-dark rounded-xl p-2.5">
                  <span className="flex-1 font-mono text-xs text-brand-light truncate">
                    {deviceModalData.roomId}
                  </span>
                  <button
                    onClick={() => copyToClipboard(deviceModalData.roomId, 'room')}
                    className="p-1.5 rounded-lg bg-brand-card border border-brand-border text-brand-green hover:bg-brand-hover transition-colors"
                    title="Copy Room ID"
                  >
                    {copiedKey === 'room' ? (
                      <CheckCheck className="w-4 h-4 text-brand-green" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Pin IDs List */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-brand-light">
                    Pin IDs ({deviceModalData.pins.length})
                  </label>
                  <button
                    onClick={() =>
                      copyToClipboard(deviceModalData.pins.join('\n'), 'all-pins')
                    }
                    className="text-xs text-brand-green hover:underline flex items-center gap-1"
                  >
                    {copiedKey === 'all-pins' ? (
                      <>
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>Copied All</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy All</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                  {deviceModalData.pins.map((pinId, idx) => (
                    <div
                      key={pinId}
                      className="flex items-center justify-between gap-2 bg-brand-darker border border-brand-border-dark rounded-xl px-3 py-2 text-xs"
                    >
                      <span className="font-mono text-brand-gray truncate">
                        #{idx + 1}: {pinId}
                      </span>
                      <button
                        onClick={() => copyToClipboard(pinId, `pin-${idx}`)}
                        className="text-brand-green hover:text-brand-green-light shrink-0"
                        title="Copy Pin ID"
                      >
                        {copiedKey === `pin-${idx}` ? (
                          <CheckCheck className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-brand-border-dark flex justify-end">
                <button
                  onClick={() => setDeviceModalData(null)}
                  className="px-6 py-2.5 bg-gradient-to-r from-brand-green to-brand-green-light text-brand-darker font-bold rounded-xl text-sm"
                >
                  Done
                </button>
              </div>
            </div>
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

export default AdminRequestsPage;
