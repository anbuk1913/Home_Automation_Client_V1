import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Edit3, X, Check, Power, RefreshCw } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LoadingScreen from '../components/LoadingScreen';
import Toast from '../components/Toast';
import { api } from '../services/api';
import { Room, Pin } from '../types';
import { useAuth } from '../context/AuthContext';

const RoomPage: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const { user } = useAuth();

  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [togglingPins, setTogglingPins] = useState<{ [pinId: string]: boolean }>({});
  const [lastUpdated, setLastUpdated] = useState<string>('--');

  // Modals state
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState<boolean>(false);
  const [editingRoomName, setEditingRoomName] = useState<string>('');
  const [editingPinInputs, setEditingPinInputs] = useState<{ [pinId: string]: string }>({});
  const [singlePinId, setSinglePinId] = useState<string | null>(null);
  const [singlePinName, setSinglePinName] = useState<string>('');
  const [modalSaving, setModalSaving] = useState<boolean>(false);

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  };

  const updateTime = () => {
    const now = new Date();
    setLastUpdated(
      now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      })
    );
  };

  const fetchRoom = useCallback(async () => {
    if (!roomId) return;
    try {
      const data = await api.getRoom(roomId);
      if (data && data.room) {
        setRoom(data.room);
        updateTime();
      }
    } catch (err: any) {
      console.error('Failed to load room:', err);
      showToast(err.message || 'Failed to load room details', 'error');
    } finally {
      setLoading(false);
    }
  }, [roomId]);

  useEffect(() => {
    fetchRoom();
  }, [fetchRoom]);

  // Toggle Pin
  const handleTogglePin = async (pin: Pin) => {
    setTogglingPins((prev) => ({ ...prev, [pin._id]: true }));
    try {
      const result = await api.togglePin(pin._id, pin.state);
      if (result && result.success) {
        setRoom((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            pins: prev.pins.map((p) =>
              p._id === pin._id ? { ...p, state: result.state } : p
            ),
          };
        });
        updateTime();
        showToast(`${result.pinName || pin.name} turned ${result.state ? 'ON' : 'OFF'}`, 'success');
      } else {
        throw new Error('Failed to toggle device');
      }
    } catch (err: any) {
      console.error('Toggle error:', err);
      showToast(err.message || 'Failed to switch pin state', 'error');
    } finally {
      setTogglingPins((prev) => ({ ...prev, [pin._id]: false }));
    }
  };

  // Open Room Edit Modal
  const openEditModal = () => {
    if (!room) return;
    setEditingRoomName(room.name);
    const pinMap: { [key: string]: string } = {};
    room.pins.forEach((p) => {
      pinMap[p._id] = p.name;
    });
    setEditingPinInputs(pinMap);
    setIsEditModalOpen(true);
  };

  // Save Room & Pins Edit
  const handleSaveRoomEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!room || !editingRoomName.trim()) {
      showToast('Room name is required', 'error');
      return;
    }
    setModalSaving(true);
    try {
      const pinUpdates = Object.keys(editingPinInputs).map((pinId) => ({
        pinId,
        name: editingPinInputs[pinId].trim() || 'Pin',
      }));

      await api.editRoom(room._id, {
        roomName: editingRoomName.trim(),
        pins: pinUpdates,
      });

      setRoom((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          name: editingRoomName.trim(),
          pins: prev.pins.map((p) => ({
            ...p,
            name: editingPinInputs[p._id] ? editingPinInputs[p._id].trim() : p.name,
          })),
        };
      });

      showToast('Room updated successfully!', 'success');
      setIsEditModalOpen(false);
    } catch (err: any) {
      showToast(err.message || 'Failed to update room', 'error');
    } finally {
      setModalSaving(false);
    }
  };

  // Open Single Pin Edit Modal
  const openPinEditModal = (pin: Pin, e: React.MouseEvent) => {
    e.stopPropagation();
    setSinglePinId(pin._id);
    setSinglePinName(pin.name);
    setIsPinModalOpen(true);
  };

  // Save Single Pin Edit
  const handleSavePinEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!singlePinId || !singlePinName.trim()) {
      showToast('Pin name is required', 'error');
      return;
    }
    setModalSaving(true);
    try {
      await api.editPin(singlePinId, singlePinName.trim());
      setRoom((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          pins: prev.pins.map((p) =>
            p._id === singlePinId ? { ...p, name: singlePinName.trim() } : p
          ),
        };
      });
      showToast('Pin name updated successfully!', 'success');
      setIsPinModalOpen(false);
    } catch (err: any) {
      showToast(err.message || 'Failed to update pin name', 'error');
    } finally {
      setModalSaving(false);
    }
  };

  if (loading) {
    return <LoadingScreen />;
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-brand-dark flex flex-col justify-between">
        <Navbar />
        <div className="max-w-md mx-auto text-center py-20 px-4">
          <h2 className="text-2xl font-bold text-brand-green mb-4">Room Not Found</h2>
          <p className="text-brand-gray mb-6">The requested room does not exist or has been removed.</p>
          <Link
            to="/devices"
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-card hover:bg-brand-hover text-white rounded-xl border border-brand-border"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Rooms
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const activePinsCount = room.pins ? room.pins.filter((p) => p.state).length : 0;
  const totalPinsCount = room.pins ? room.pins.length : 0;

  return (
    <div className="min-h-screen bg-brand-dark text-brand-light flex flex-col justify-between">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        {/* Navigation Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <Link
            to="/devices"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-card hover:bg-brand-hover text-brand-light hover:text-brand-green rounded-xl border border-brand-border-dark transition-all duration-300"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Room List</span>
          </Link>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchRoom}
              title="Refresh Room Status"
              className="p-2.5 bg-brand-card hover:bg-brand-hover text-brand-gray hover:text-brand-green rounded-xl border border-brand-border-dark transition-all duration-300"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
            <button
              onClick={openEditModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-brand-green to-brand-green-light hover:from-brand-green-light hover:to-brand-green text-brand-darker font-bold rounded-xl shadow-lg shadow-brand-green/20 hover:shadow-brand-green/30 transition-all duration-300 transform hover:-translate-y-0.5"
            >
              <Edit3 className="w-5 h-5" />
              <span>Edit Room</span>
            </button>
          </div>
        </div>

        {/* Room Header Card */}
        <div className="bg-gradient-to-br from-brand-card to-brand-darker border border-brand-border-dark rounded-2xl p-6 sm:p-8 mb-8 shadow-2xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-brand-green to-brand-green-light bg-clip-text text-transparent mb-2">
            {room.name}
          </h1>
          <p className="text-brand-gray mb-6">
            Welcome back, {user?.name || 'User'}! Control your smart devices and switches here.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-brand-darker border border-brand-border-dark rounded-xl p-5 text-center shadow-lg">
              <div className="text-3xl font-bold text-brand-green mb-1">{activePinsCount}</div>
              <div className="text-xs uppercase font-semibold tracking-wider text-brand-gray">Active Pins</div>
            </div>

            <div className="bg-brand-darker border border-brand-border-dark rounded-xl p-5 text-center shadow-lg">
              <div className="text-3xl font-bold text-brand-green mb-1">{totalPinsCount}</div>
              <div className="text-xs uppercase font-semibold tracking-wider text-brand-gray">Total Pins</div>
            </div>

            <div className="bg-brand-darker border border-brand-border-dark rounded-xl p-5 text-center shadow-lg">
              <div className="text-xl sm:text-2xl font-bold text-brand-green mb-1 truncate">{lastUpdated}</div>
              <div className="text-xs uppercase font-semibold tracking-wider text-brand-gray">Last Updated</div>
            </div>
          </div>
        </div>

        {/* Pins Section */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1.5 h-8 bg-gradient-to-b from-brand-green to-brand-green-light rounded-full" />
            <h2 className="text-2xl font-bold text-brand-light">Device Controls</h2>
          </div>

          {room.pins && room.pins.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {room.pins.map((pin) => {
                const isToggling = !!togglingPins[pin._id];
                return (
                  <div
                    key={pin._id}
                    className="group relative bg-brand-card hover:border-brand-green border border-brand-border-dark rounded-2xl p-6 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl overflow-hidden"
                  >
                    {/* Top Accent Strip */}
                    <div
                      className={`absolute top-0 left-0 right-0 h-1 transition-all duration-300 ${
                        pin.state
                          ? 'bg-gradient-to-r from-brand-green to-brand-green-light'
                          : 'bg-transparent group-hover:bg-brand-border'
                      }`}
                    />

                    {/* Pin Edit Button */}
                    <button
                      onClick={(e) => openPinEditModal(pin, e)}
                      title="Edit Pin Name"
                      className="absolute top-4 right-4 p-2 rounded-lg bg-brand-darker border border-brand-border-dark text-brand-gray hover:text-brand-green hover:border-brand-green opacity-0 group-hover:opacity-100 transition-all duration-300"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    {/* Header */}
                    <div className="flex items-center justify-between mb-6 pr-8">
                      <h3 className="text-lg font-bold text-brand-light truncate">{pin.name}</h3>
                      <div
                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                          pin.state
                            ? 'bg-brand-green/20 text-brand-green border-brand-green'
                            : 'bg-brand-gray/10 text-brand-gray border-brand-border'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            pin.state ? 'bg-brand-green animate-pulse' : 'bg-brand-gray'
                          }`}
                        />
                        <span>{pin.state ? 'ON' : 'OFF'}</span>
                      </div>
                    </div>

                    {/* Pin Control Button */}
                    <button
                      disabled={isToggling}
                      onClick={() => handleTogglePin(pin)}
                      className={`w-full py-3.5 px-4 rounded-xl font-bold uppercase text-sm tracking-wider flex items-center justify-center gap-2 transition-all duration-300 shadow-md ${
                        pin.state
                          ? 'bg-gradient-to-r from-brand-green to-brand-green-light text-brand-darker hover:from-brand-green-light hover:to-brand-green shadow-brand-green/20 hover:shadow-brand-green/30'
                          : 'bg-brand-border-dark hover:bg-brand-hover text-brand-gray hover:text-brand-light border border-brand-border'
                      } ${isToggling ? 'opacity-60 cursor-not-allowed' : 'active:scale-95'}`}
                    >
                      {isToggling ? (
                        <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <Power className="w-5 h-5" />
                          <span>Turn {pin.state ? 'OFF' : 'ON'}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 bg-brand-card/50 rounded-2xl border-2 border-dashed border-brand-border-dark p-8">
              <div className="text-5xl mb-4">🏠</div>
              <h3 className="text-xl font-bold text-brand-light mb-2">No Devices Found</h3>
              <p className="text-brand-gray">This room has no smart device pins configured yet.</p>
            </div>
          )}
        </div>
      </main>

      {/* Edit Room & All Pins Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-brand-card border border-brand-border-dark rounded-2xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-brand-border-dark">
              <h3 className="text-xl font-bold text-brand-light">Edit Room & Pins</h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1 rounded-lg text-brand-gray hover:text-brand-light hover:bg-brand-hover transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSaveRoomEdit} className="p-6 overflow-y-auto flex-1 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-brand-light mb-2">Room Name</label>
                <input
                  type="text"
                  value={editingRoomName}
                  onChange={(e) => setEditingRoomName(e.target.value)}
                  placeholder="e.g. Living Room"
                  required
                  className="w-full px-4 py-2.5 bg-brand-darker border border-brand-border-dark rounded-xl text-brand-light focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-brand-light mb-2">Pin Names</label>
                <div className="space-y-3">
                  {room.pins && room.pins.length > 0 ? (
                    room.pins.map((pin, idx) => (
                      <div
                        key={pin._id}
                        className="flex items-center gap-3 bg-brand-darker p-3 rounded-xl border border-brand-border-dark"
                      >
                        <span className="text-xs font-semibold text-brand-gray min-w-[50px]">
                          Pin {idx + 1}:
                        </span>
                        <input
                          type="text"
                          value={editingPinInputs[pin._id] ?? pin.name}
                          onChange={(e) =>
                            setEditingPinInputs((prev) => ({
                              ...prev,
                              [pin._id]: e.target.value,
                            }))
                          }
                          placeholder="Device name (e.g. Ceiling Fan)"
                          className="flex-1 px-3 py-1.5 bg-brand-card border border-brand-border-dark rounded-lg text-brand-light focus:outline-none focus:border-brand-green text-sm"
                        />
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-brand-gray italic">No pins to edit.</p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-brand-border-dark">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  disabled={modalSaving}
                  className="px-5 py-2.5 bg-brand-border-dark hover:bg-brand-hover text-brand-light font-medium rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalSaving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-brand-green to-brand-green-light hover:from-brand-green-light hover:to-brand-green text-brand-darker font-bold rounded-xl shadow-lg shadow-brand-green/20 transition-all disabled:opacity-60"
                >
                  {modalSaving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-brand-darker border-t-transparent rounded-full animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-5 h-5" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Single Pin Modal */}
      {isPinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-brand-card border border-brand-border-dark rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-brand-border-dark">
              <h3 className="text-xl font-bold text-brand-light">Edit Pin Name</h3>
              <button
                onClick={() => setIsPinModalOpen(false)}
                className="p-1 rounded-lg text-brand-gray hover:text-brand-light hover:bg-brand-hover transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSavePinEdit} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-brand-light mb-2">Pin Name</label>
                <input
                  type="text"
                  value={singlePinName}
                  onChange={(e) => setSinglePinName(e.target.value)}
                  placeholder="Enter pin name"
                  required
                  autoFocus
                  className="w-full px-4 py-2.5 bg-brand-darker border border-brand-border-dark rounded-xl text-brand-light focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green transition-all"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-brand-border-dark">
                <button
                  type="button"
                  onClick={() => setIsPinModalOpen(false)}
                  disabled={modalSaving}
                  className="px-5 py-2.5 bg-brand-border-dark hover:bg-brand-hover text-brand-light font-medium rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalSaving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-brand-green to-brand-green-light hover:from-brand-green-light hover:to-brand-green text-brand-darker font-bold rounded-xl shadow-lg shadow-brand-green/20 transition-all disabled:opacity-60"
                >
                  {modalSaving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-brand-darker border-t-transparent rounded-full animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-5 h-5" />
                      <span>Save Pin</span>
                    </>
                  )}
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

      <Footer />
    </div>
  );
};

export default RoomPage;
