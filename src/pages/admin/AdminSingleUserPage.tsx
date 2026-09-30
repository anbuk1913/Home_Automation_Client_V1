import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  User as UserIcon,
  Mail,
  Phone,
  Server,
  Copy,
  CheckCheck,
  ChevronDown,
  Layers,
  Cpu,
} from 'lucide-react';
import AdminNavbar from '../../components/AdminNavbar';
import LoadingScreen from '../../components/LoadingScreen';
import Toast from '../../components/Toast';
import { api } from '../../services/api';
import { User, Room } from '../../types';

const AdminSingleUserPage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();

  const [user, setUser] = useState<User | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [expandedRooms, setExpandedRooms] = useState<{ [roomId: string]: boolean }>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  };

  const fetchUserDetail = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await api.getAdminUserDetail(userId);
      if (res.success) {
        setUser(res.user);
        setRooms(res.rooms || []);
        // Automatically expand all rooms by default for easy viewing
        const expandMap: { [key: string]: boolean } = {};
        (res.rooms || []).forEach((r) => {
          expandMap[r._id] = true;
        });
        setExpandedRooms(expandMap);
      } else {
        showToast('Failed to load client details', 'error');
      }
    } catch (err: any) {
      console.error('Fetch user detail error:', err);
      showToast(err.message || 'Error loading client details', 'error');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchUserDetail();
  }, [fetchUserDetail]);

  const toggleRoomExpand = (roomId: string) => {
    setExpandedRooms((prev) => ({
      ...prev,
      [roomId]: !prev[roomId],
    }));
  };

  const copyToClipboard = (text: string, key: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast(`${label} copied to clipboard!`, 'success');
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 2000);
  };

  const copyAllPinsForRoom = (room: Room) => {
    const pinIds = room.pins.map((p) => p._id).join('\n');
    copyToClipboard(pinIds, `all-pins-${room._id}`, 'All Pin IDs');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-darker flex flex-col">
        <AdminNavbar />
        <div className="flex-1 flex items-center justify-center">
          <LoadingScreen />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-brand-darker text-brand-light flex flex-col font-quicksand">
        <AdminNavbar />
        <div className="max-w-md mx-auto text-center py-20 px-4">
          <h2 className="text-2xl font-bold text-brand-green mb-4">Client Not Found</h2>
          <p className="text-brand-gray mb-6">Could not find client details for the specified ID.</p>
          <Link
            to="/admin/users"
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-card hover:bg-brand-hover text-brand-light rounded-xl border border-brand-border"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Clients
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-darker text-brand-light flex flex-col font-quicksand">
      <AdminNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        {/* Back Button */}
        <Link
          to="/admin/users"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-card hover:bg-brand-hover text-brand-light hover:text-brand-green rounded-xl border border-brand-border-dark transition-all duration-300 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Clients</span>
        </Link>

        {/* User Summary Card */}
        <div className="bg-gradient-to-br from-brand-card to-brand-dark border border-brand-border-dark rounded-2xl p-6 sm:p-8 mb-8 shadow-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold text-brand-green mb-1 flex items-center gap-3">
            <UserIcon className="w-7 h-7" />
            <span>{user.name || 'Unnamed Client'}</span>
          </h1>
          <p className="text-brand-gray text-xs sm:text-sm mb-6">
            Review assigned rooms, hardware IDs, and firmware configuration pins
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-brand-darker border border-brand-border-dark rounded-xl p-4 flex items-center gap-3">
              <Mail className="w-5 h-5 text-brand-green shrink-0" />
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-gray block">
                  Email
                </span>
                <span className="text-sm font-semibold text-brand-light truncate block">
                  {user.email || 'N/A'}
                </span>
              </div>
            </div>

            <div className="bg-brand-darker border border-brand-border-dark rounded-xl p-4 flex items-center gap-3">
              <Phone className="w-5 h-5 text-brand-green shrink-0" />
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-gray block">
                  Phone
                </span>
                <span className="text-sm font-semibold text-brand-light truncate block">
                  {user.phone || 'N/A'}
                </span>
              </div>
            </div>

            <div className="bg-brand-darker border border-brand-border-dark rounded-xl p-4 flex items-center gap-3">
              <Server className="w-5 h-5 text-brand-green shrink-0" />
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-gray block">
                  Configured Rooms
                </span>
                <span className="text-sm font-bold text-brand-green">
                  {rooms.length} {rooms.length === 1 ? 'Room' : 'Rooms'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Rooms and Pins List */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <Layers className="w-6 h-6 text-brand-green" />
            <h2 className="text-xl font-bold text-brand-light">Rooms & Hardware Pins</h2>
          </div>

          {rooms && rooms.length > 0 ? (
            <div className="space-y-6">
              {rooms.map((room) => {
                const isExpanded = !!expandedRooms[room._id];
                return (
                  <div
                    key={room._id}
                    className="bg-brand-card border border-brand-border-dark rounded-2xl overflow-hidden shadow-xl"
                  >
                    {/* Room Header */}
                    <div
                      onClick={() => toggleRoomExpand(room._id)}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 bg-brand-darker/60 hover:bg-brand-hover/40 cursor-pointer border-b border-brand-border-dark transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-brand-green/20 text-brand-green flex items-center justify-center shrink-0">
                          <Cpu className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-brand-light">{room.name}</h3>
                          <span className="text-xs text-brand-gray">
                            {room.pins ? room.pins.length : 0} device pins attached
                          </span>
                        </div>
                      </div>

                      {/* Room ID with Copy */}
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 bg-brand-darker px-3 py-1.5 rounded-xl border border-brand-border-dark">
                          <span className="text-xs text-brand-gray">Room ID:</span>
                          <span className="font-mono text-xs text-brand-light">{room._id}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              copyToClipboard(room._id, `room-${room._id}`, 'Room ID');
                            }}
                            className="p-1 rounded text-brand-green hover:text-brand-green-light"
                            title="Copy Room ID"
                          >
                            {copiedKey === `room-${room._id}` ? (
                              <CheckCheck className="w-4 h-4" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        <ChevronDown
                          className={`w-5 h-5 text-brand-gray transition-transform duration-300 ${
                            isExpanded ? 'rotate-180 text-brand-green' : ''
                          }`}
                        />
                      </div>
                    </div>

                    {/* Expandable Pins Grid */}
                    {isExpanded && (
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-sm font-bold uppercase tracking-wider text-brand-green">
                            Microcontroller Pin Assignments
                          </h4>
                          {room.pins && room.pins.length > 0 && (
                            <button
                              onClick={() => copyAllPinsForRoom(room)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-border-dark hover:bg-brand-hover text-brand-light rounded-lg border border-brand-border text-xs font-semibold transition-all"
                            >
                              <Copy className="w-3.5 h-3.5 text-brand-green" />
                              <span>Copy All Pin IDs</span>
                            </button>
                          )}
                        </div>

                        {room.pins && room.pins.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {room.pins.map((pin, index) => (
                              <div
                                key={pin._id}
                                className="bg-brand-darker border border-brand-border-dark rounded-xl p-4 flex flex-col justify-between gap-3 hover:border-brand-green/40 transition-colors"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-brand-light truncate">
                                    {pin.name || `Pin ${index + 1}`}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                      pin.state
                                        ? 'bg-brand-green/20 text-brand-green'
                                        : 'bg-brand-gray/20 text-brand-gray'
                                    }`}
                                  >
                                    {pin.state ? 'ON' : 'OFF'}
                                  </span>
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-2 border-t border-brand-border-dark">
                                  <span className="font-mono text-xs text-brand-gray truncate">
                                    {pin._id}
                                  </span>
                                  <button
                                    onClick={() =>
                                      copyToClipboard(pin._id, `pin-${pin._id}`, 'Pin ID')
                                    }
                                    className="p-1 rounded text-brand-green hover:text-brand-green-light shrink-0"
                                    title="Copy Pin ID"
                                  >
                                    {copiedKey === `pin-${pin._id}` ? (
                                      <CheckCheck className="w-3.5 h-3.5" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-brand-gray italic text-center py-4">
                            No pins configured in this room.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 bg-brand-card rounded-2xl border border-brand-border-dark p-8">
              <Server className="w-12 h-12 text-brand-gray mx-auto mb-4" />
              <h3 className="text-xl font-bold text-brand-light mb-2">No Rooms Configured</h3>
              <p className="text-brand-gray">
                This client has not been assigned any room devices yet.
              </p>
            </div>
          )}
        </div>
      </main>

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

export default AdminSingleUserPage;
