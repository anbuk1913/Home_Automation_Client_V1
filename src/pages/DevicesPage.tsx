import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LoadingScreen from '../components/LoadingScreen';
import Toast, { ToastMessage } from '../components/Toast';
import { Room } from '../types';
import api from '../services/api';
import {
  Home,
  Plus,
  ToggleLeft,
  Activity,
  X,
  Plug,
  Power,
  Tv,
  Bed,
  Utensils,
  Bath,
  Laptop,
  Car,
  Trees,
  DoorOpen,
} from 'lucide-react';

export const DevicesPage: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestState, setRequestState] = useState<{ switch: boolean; reading: boolean }>({
    switch: false,
    reading: false,
  });

  const [requestDropdownOpen, setRequestDropdownOpen] = useState(false);
  const [switchModalOpen, setSwitchModalOpen] = useState(false);
  const [readingModalOpen, setReadingModalOpen] = useState(false);
  const [fieldCount, setFieldCount] = useState(1);
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const navigate = useNavigate();

  const addToast = (text: string, type: 'success' | 'error' | 'warning' = 'success') => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), text, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const fetchDevices = async () => {
    try {
      setLoading(true);
      const res = await api.getDevices();
      if (res.success) {
        setRooms(res.rooms || []);
        if (res.request) {
          setRequestState(res.request);
        }
      }
    } catch (err: any) {
      console.error('fetchDevices error:', err);
      if (err.message && err.message.includes('401')) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  const handleRequestSubmit = async (type: 'switch' | 'reading') => {
    setSubmittingRequest(true);
    try {
      const res = await api.requestBoard();
      if (res.success) {
        setRequestState((prev) => ({ ...prev, [type]: true }));
        addToast(
          `${type === 'switch' ? 'Switch' : 'Reading'} controller request submitted successfully!`,
          'success'
        );
      } else {
        addToast('Something went wrong! Try again later.', 'error');
      }
    } catch (e: any) {
      addToast(e.message || 'Request failed', 'error');
    } finally {
      setSubmittingRequest(false);
      setSwitchModalOpen(false);
      setReadingModalOpen(false);
    }
  };

  const handleCancelRequest = async () => {
    setSubmittingRequest(true);
    try {
      const res = await api.cancelRequest();
      if (res.success) {
        setRequestState({ switch: false, reading: false });
        addToast('Device request cancelled.', 'warning');
      } else {
        addToast('Failed to cancel request.', 'error');
      }
    } catch (e: any) {
      addToast(e.message || 'Failed to cancel', 'error');
    } finally {
      setSubmittingRequest(false);
      setRequestDropdownOpen(false);
    }
  };

  const getRoomIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('living') || lower.includes('hall')) return <Tv className="w-8 h-8 text-brand-green" />;
    if (lower.includes('bedroom') || lower.includes('bed')) return <Bed className="w-8 h-8 text-brand-green" />;
    if (lower.includes('kitchen')) return <Utensils className="w-8 h-8 text-brand-green" />;
    if (lower.includes('bathroom') || lower.includes('bath')) return <Bath className="w-8 h-8 text-brand-green" />;
    if (lower.includes('office') || lower.includes('study')) return <Laptop className="w-8 h-8 text-brand-green" />;
    if (lower.includes('garage')) return <Car className="w-8 h-8 text-brand-green" />;
    if (lower.includes('garden') || lower.includes('outdoor')) return <Trees className="w-8 h-8 text-brand-green" />;
    return <DoorOpen className="w-8 h-8 text-brand-green" />;
  };

  const hasPendingRequest = requestState.switch || requestState.reading;

  return (
    <div className="min-h-screen flex flex-col bg-brand-dark text-brand-light">
      <Navbar />
      <LoadingScreen show={loading} />
      <Toast toasts={toasts} onClose={removeToast} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10">
        {/* Top Header & Request Actions */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-10 pb-6 border-b border-brand-border/60">
          <div className="text-center md:text-left">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-green flex items-center justify-center md:justify-start gap-3">
              <Home className="w-9 h-9" /> Smart Home Dashboard
            </h1>
            <p className="text-brand-muted mt-1 text-sm sm:text-base">
              Control your connected devices from anywhere
            </p>
          </div>

          {/* Request Device Dropdown */}
          <div className="relative">
            <button
              onClick={() => setRequestDropdownOpen(!requestDropdownOpen)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg transform hover:-translate-y-0.5 ${
                hasPendingRequest
                  ? 'bg-amber-600 hover:bg-amber-500 text-white'
                  : 'bg-brand-green hover:bg-brand-green-hover text-brand-dark'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>{hasPendingRequest ? 'Request Pending' : 'Request Device'}</span>
            </button>

            {requestDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-brand-tertiary border border-brand-border rounded-xl shadow-2xl py-2 z-30">
                <button
                  onClick={() => {
                    setRequestDropdownOpen(false);
                    setSwitchModalOpen(true);
                  }}
                  className="w-full text-left flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-brand-border hover:text-brand-green transition-colors"
                >
                  <ToggleLeft className="w-4 h-4 text-brand-muted" /> Switch Controller
                </button>
                <button
                  onClick={() => {
                    setRequestDropdownOpen(false);
                    setReadingModalOpen(true);
                  }}
                  className="w-full text-left flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-brand-border hover:text-brand-green transition-colors"
                >
                  <Activity className="w-4 h-4 text-brand-muted" /> Reading Controller
                </button>

                {hasPendingRequest && (
                  <>
                    <div className="my-1 border-t border-brand-border" />
                    <button
                      onClick={handleCancelRequest}
                      className="w-full text-left flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <X className="w-4 h-4" /> Cancel Request
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Rooms Grid */}
        {rooms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map((room) => {
              const activeCount = room.pins ? room.pins.filter((p) => p.state).length : 0;
              const totalPins = room.pins ? room.pins.length : 0;

              return (
                <div
                  key={room._id}
                  onClick={() => navigate(`/devices/${room._id}`)}
                  className="bg-brand-tertiary border border-brand-border rounded-2xl p-6 shadow-xl hover:-translate-y-1.5 hover:border-brand-green transition-all cursor-pointer relative overflow-hidden group"
                >
                  <div className="absolute top-0 left-0 right-0 h-1 bg-brand-green transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />

                  <div className="mb-4">{getRoomIcon(room.name)}</div>

                  <h3 className="text-xl font-bold text-brand-light mb-1 group-hover:text-brand-green transition-colors">
                    {room.name}
                  </h3>
                  <p className="text-brand-muted text-xs mb-6">Smart room with connected devices</p>

                  <div className="flex items-center justify-between text-xs text-brand-muted border-t border-brand-border/60 pt-4">
                    <div className="flex items-center gap-1.5">
                      <Plug className="w-3.5 h-3.5 text-brand-green" />
                      <span>{totalPins} devices</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Power className="w-3.5 h-3.5 text-brand-green" />
                      <span>{activeCount} active</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-brand-green animate-pulse" />
                      <span className="text-brand-green font-medium">online</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-brand-tertiary/50 border border-dashed border-brand-border rounded-2xl py-16 text-center px-4">
            <Home className="w-16 h-16 text-brand-muted mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-bold text-brand-light mb-2">No Rooms Found</h3>
            <p className="text-brand-muted max-w-md mx-auto text-sm mb-6">
              You haven't requested or been assigned any smart devices yet. Click the button above to
              request a new switch or reading controller.
            </p>
            <button
              onClick={() => setSwitchModalOpen(true)}
              className="bg-brand-green hover:bg-brand-green-hover text-brand-dark px-6 py-2.5 rounded-xl font-bold text-sm transition-all"
            >
              Request Switch Controller
            </button>
          </div>
        )}
      </main>

      {/* Switch Controller Modal */}
      {switchModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-brand-tertiary border border-brand-border rounded-2xl p-6 max-w-sm w-full shadow-2xl text-center">
            <div className="w-14 h-14 bg-gradient-to-br from-brand-green to-brand-green-light rounded-full flex items-center justify-center mx-auto mb-4 text-brand-dark shadow-lg">
              <ToggleLeft className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-brand-light mb-2">Confirm Request</h3>
            <p className="text-brand-muted text-sm mb-6">
              Are you sure you want to request a new <b>Switch Controller</b> device?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setSwitchModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-brand-border text-brand-light font-semibold text-sm hover:bg-brand-border transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleRequestSubmit('switch')}
                disabled={submittingRequest}
                className="flex-1 py-2.5 rounded-xl bg-brand-green hover:bg-brand-green-hover text-brand-dark font-bold text-sm shadow-md transition-all"
              >
                {submittingRequest ? 'Submitting...' : 'Yes, Request'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reading Controller Modal */}
      {readingModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-brand-tertiary border border-brand-border rounded-2xl p-6 max-w-sm w-full shadow-2xl text-center">
            <div className="w-14 h-14 bg-gradient-to-br from-brand-green to-brand-green-light rounded-full flex items-center justify-center mx-auto mb-4 text-brand-dark shadow-lg">
              <Activity className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-brand-light mb-2">Reading Controller</h3>
            <p className="text-brand-muted text-sm mb-4">
              How many sensor fields do you need? (1 - 10)
            </p>
            <input
              type="number"
              min={1}
              max={10}
              value={fieldCount}
              onChange={(e) => setFieldCount(parseInt(e.target.value) || 1)}
              className="w-24 mx-auto text-center py-2 px-3 bg-brand-dark border border-brand-border rounded-lg text-brand-light font-bold text-lg mb-6 focus:outline-none focus:border-brand-green"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setReadingModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-brand-border text-brand-light font-semibold text-sm hover:bg-brand-border transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleRequestSubmit('reading')}
                disabled={submittingRequest}
                className="flex-1 py-2.5 rounded-xl bg-brand-green hover:bg-brand-green-hover text-brand-dark font-bold text-sm shadow-md transition-all"
              >
                {submittingRequest ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default DevicesPage;
