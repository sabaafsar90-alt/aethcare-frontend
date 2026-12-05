import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Ban,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { apiClient, useAuth } from '../context/AuthContext';

const STATUS_META = {
  Pending: {
    icon: Clock,
    className: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
  },
  Confirmed: {
    icon: CheckCircle2,
    className: 'border-[#00f5d4]/35 bg-[#00f5d4]/10 text-[#00f5d4]',
  },
  Completed: {
    icon: Check,
    className: 'border-[#00bbf9]/35 bg-[#00bbf9]/10 text-[#00bbf9]',
  },
  Cancelled: {
    icon: Ban,
    className: 'border-rose-400/35 bg-rose-400/10 text-rose-300',
  },
};

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionId, setActionId] = useState(null);

  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [doctorForm, setDoctorForm] = useState({
    name: '',
    specialty: '',
    department: '',
    experience: '8',
    fee: '190',
    bio: '',
  });
  const [doctorSaving, setDoctorSaving] = useState(false);
  const [doctorMessage, setDoctorMessage] = useState('');

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await apiClient.get('/api/appointments');
      setAppointments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load appointments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchAppointments();
    }
  }, [isAuthenticated, fetchAppointments]);

  const counts = useMemo(() => {
    return appointments.reduce(
      (acc, item) => {
        acc.total += 1;
        if (item.status === 'Pending') acc.pending += 1;
        if (item.status === 'Confirmed') acc.confirmed += 1;
        if (item.status === 'Completed') acc.completed += 1;
        return acc;
      },
      { total: 0, pending: 0, confirmed: 0, completed: 0 }
    );
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    if (statusFilter === 'All') return appointments;
    return appointments.filter((item) => item.status === statusFilter);
  }, [appointments, statusFilter]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const isAdmin = user?.role === 'admin';

  const handleStatusUpdate = async (id, nextStatus) => {
    setActionId(id);
    setError('');
    try {
      const { data } = await apiClient.patch(`/api/appointments/${id}/status`, {
        status: nextStatus,
      });
      setAppointments((prev) => prev.map((appt) => (appt._id === id ? data : appt)));
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update appointment status.');
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id) => {
    setActionId(id);
    setError('');
    try {
      await apiClient.delete(`/api/appointments/${id}`);
      setAppointments((prev) => prev.filter((appt) => appt._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to cancel appointment.');
    } finally {
      setActionId(null);
    }
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    setDoctorSaving(true);
    setDoctorMessage('');
    try {
      await apiClient.post('/api/doctors', {
        name: doctorForm.name,
        specialty: doctorForm.specialty,
        department: doctorForm.department,
        experience: Number(doctorForm.experience),
        fee: Number(doctorForm.fee),
        bio: doctorForm.bio,
      });
      setDoctorMessage('Specialist added to the active directory.');
      setDoctorForm({
        name: '',
        specialty: '',
        department: '',
        experience: '8',
        fee: '190',
        bio: '',
      });
      setTimeout(() => {
        setShowAddDoctor(false);
        setDoctorMessage('');
      }, 1000);
    } catch (err) {
      setDoctorMessage(err.response?.data?.message || 'Unable to add specialist.');
    } finally {
      setDoctorSaving(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#060d18] py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#00f5d4]">
              {isAdmin ? 'Hospital Administration Queue' : 'Patient Clinical Record'}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
              {isAdmin ? 'All Scheduled Appointments' : `Appointments for ${user?.name}`}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowAddDoctor(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#00bbf9]/40 bg-[#0f1c2e] px-4 py-2.5 text-xs font-semibold text-[#00bbf9] hover:border-[#00bbf9] hover:text-slate-50 whitespace-nowrap"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>Add Specialist</span>
              </button>
            )}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00f5d4] px-4 py-2.5 text-xs font-semibold text-[#060d18] hover:bg-[#00bbf9] whitespace-nowrap"
            >
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              <span>Book Consultation</span>
            </Link>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="clinical-glass rounded-xl p-5">
            <p className="text-xs text-slate-400">Total Consultations</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-slate-50 tabular-nums">
              {counts.total}
            </p>
          </div>
          <div className="clinical-glass rounded-xl p-5">
            <p className="text-xs text-slate-400">Pending Review</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-amber-300 tabular-nums">
              {counts.pending}
            </p>
          </div>
          <div className="clinical-glass rounded-xl p-5">
            <p className="text-xs text-slate-400">Confirmed Visits</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-[#00f5d4] tabular-nums">
              {counts.confirmed}
            </p>
          </div>
          <div className="clinical-glass rounded-xl p-5">
            <p className="text-xs text-slate-400">Completed Care</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-[#00bbf9] tabular-nums">
              {counts.completed}
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mt-8 flex items-center gap-2 overflow-x-auto pb-2">
          {['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#00f5d4] text-[#060d18] font-semibold'
                    : 'border border-slate-800 bg-[#0f1c2e]/70 text-slate-300 hover:border-[#00f5d4]/40'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={fetchAppointments}
              className="font-semibold underline hover:text-white"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="mt-6 space-y-3">
            {[1, 2, 3].map((row) => (
              <div key={row} className="clinical-glass h-24 animate-pulse rounded-xl" />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredAppointments.length === 0 && (
          <div className="mt-6 clinical-glass rounded-2xl p-10 text-center">
            <p className="font-display text-base font-semibold text-slate-100">
              {statusFilter === 'All'
                ? 'No appointments scheduled yet'
                : `No ${statusFilter.toLowerCase()} appointments`}
            </p>
            <p className="mt-1.5 text-sm text-slate-400">
              Select a specialist from the medical directory to schedule a consultation.
            </p>
            <Link
              to="/"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#00f5d4] px-4 py-2.5 text-xs font-semibold text-[#060d18]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Schedule First Visit</span>
            </Link>
          </div>
        )}

        {/* Appointments List */}
        {!loading && filteredAppointments.length > 0 && (
          <div className="mt-6 space-y-4">
            {filteredAppointments.map((appt) => {
              const meta = STATUS_META[appt.status] || STATUS_META.Pending;
              const StatusIcon = meta.icon;
              const busy = actionId === appt._id;

              return (
                <article
                  key={appt._id}
                  className="clinical-glass rounded-xl p-5 transition-colors hover:border-[#00f5d4]/30"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="font-display text-base font-bold text-slate-50">
                          {appt.doctor?.name || 'Attending Specialist'}
                        </h2>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium ${meta.className}`}
                        >
                          <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{appt.status}</span>
                        </span>
                      </div>

                      <p className="text-xs text-slate-300">
                        <span>{appt.doctor?.specialty || 'Clinical Consultation'}</span>
                        <span aria-hidden="true" className="mx-1.5 text-slate-600">
                          ·
                        </span>
                        <span className="font-mono text-slate-200 tabular-nums">{appt.date}</span>
                        <span aria-hidden="true" className="mx-1.5 text-slate-600">
                          ·
                        </span>
                        <span className="font-mono text-[#00f5d4] tabular-nums">
                          {appt.timeSlot}
                        </span>
                        {appt.doctor?.fee != null && (
                          <>
                            <span aria-hidden="true" className="mx-1.5 text-slate-600">
                              ·
                            </span>
                            <span className="font-mono text-slate-300 tabular-nums">
                              ${appt.doctor.fee}
                            </span>
                          </>
                        )}
                      </p>

                      {isAdmin && appt.patient && (
                        <p className="text-xs text-slate-400">
                          Patient: <span className="text-slate-200">{appt.patient.name}</span> (
                          {appt.patient.email}
                          {appt.patient.phone ? ` · ${appt.patient.phone}` : ''})
                        </p>
                      )}

                      <p className="text-sm text-slate-300">
                        <span className="text-xs font-medium text-slate-400">Symptoms: </span>
                        {appt.symptoms}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      {isAdmin && appt.status === 'Pending' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleStatusUpdate(appt._id, 'Confirmed')}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#00f5d4] px-3.5 py-2 text-xs font-semibold text-[#060d18] hover:bg-[#00bbf9] disabled:opacity-50 whitespace-nowrap"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Confirm</span>
                        </button>
                      )}

                      {isAdmin && appt.status === 'Confirmed' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleStatusUpdate(appt._id, 'Completed')}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#00bbf9] px-3.5 py-2 text-xs font-semibold text-[#060d18] hover:bg-[#00f5d4] disabled:opacity-50 whitespace-nowrap"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Complete</span>
                        </button>
                      )}

                      {isAdmin && appt.status !== 'Cancelled' && appt.status !== 'Completed' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleStatusUpdate(appt._id, 'Cancelled')}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-400/10 px-3.5 py-2 text-xs font-medium text-amber-200 hover:bg-amber-400/20 disabled:opacity-50 whitespace-nowrap"
                        >
                          <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Mark Cancelled</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDelete(appt._id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20 disabled:opacity-50 whitespace-nowrap"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isAdmin ? 'Delete' : 'Cancel Visit'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Admin Add Specialist Modal */}
      {showAddDoctor && isAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03070f]/80 p-4 backdrop-blur-sm"
          onClick={() => setShowAddDoctor(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-doctor-title"
        >
          <div
            className="clinical-glass-strong w-full max-w-md rounded-2xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
              <h2 id="add-doctor-title" className="font-display text-lg font-bold text-slate-50">
                Add Clinical Specialist
              </h2>
              <button
                type="button"
                onClick={() => setShowAddDoctor(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-400 hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddDoctor} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300">Physician Name</label>
                <input
                  type="text"
                  required
                  value={doctorForm.name}
                  onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })}
                  placeholder="Dr. Clara Lin"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060d18] px-3 py-2 text-sm text-slate-100 focus:border-[#00f5d4] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300">Specialty</label>
                  <input
                    type="text"
                    required
                    value={doctorForm.specialty}
                    onChange={(e) => setDoctorForm({ ...doctorForm, specialty: e.target.value })}
                    placeholder="Endocrinology"
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060d18] px-3 py-2 text-sm text-slate-100 focus:border-[#00f5d4] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Department</label>
                  <input
                    type="text"
                    value={doctorForm.department}
                    onChange={(e) => setDoctorForm({ ...doctorForm, department: e.target.value })}
                    placeholder="Internal Medicine"
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060d18] px-3 py-2 text-sm text-slate-100 focus:border-[#00f5d4] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={doctorForm.experience}
                    onChange={(e) => setDoctorForm({ ...doctorForm, experience: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060d18] px-3 py-2 font-mono text-sm text-slate-100 focus:border-[#00f5d4] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Fee (USD)
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={doctorForm.fee}
                    onChange={(e) => setDoctorForm({ ...doctorForm, fee: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060d18] px-3 py-2 font-mono text-sm text-slate-100 focus:border-[#00f5d4] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">Clinical Summary</label>
                <textarea
                  rows={2}
                  value={doctorForm.bio}
                  onChange={(e) => setDoctorForm({ ...doctorForm, bio: e.target.value })}
                  placeholder="Brief specialty focus and clinical credentials..."
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060d18] px-3 py-2 text-sm text-slate-100 focus:border-[#00f5d4] focus:outline-none"
                />
              </div>

              {doctorMessage && (
                <p className="text-xs font-medium text-[#00f5d4]">{doctorMessage}</p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddDoctor(false)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={doctorSaving}
                  className="rounded-lg bg-[#00f5d4] px-4 py-2 text-xs font-semibold text-[#060d18] hover:bg-[#00bbf9] disabled:opacity-50"
                >
                  {doctorSaving ? 'Saving...' : 'Save Specialist'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
