import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, X } from 'lucide-react';
import { apiClient, useAuth } from '../context/AuthContext';

export default function BookingModal({ doctor, isOpen, onClose, onBooked }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const today = useMemo(() => {
    const now = new Date();
    const tzOffset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - tzOffset).toISOString().split('T')[0];
  }, []);

  const [date, setDate] = useState(today);
  const [timeSlot, setTimeSlot] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedAppointment, setConfirmedAppointment] = useState(null);

  useEffect(() => {
    if (isOpen && doctor) {
      setDate(today);
      setTimeSlot(doctor.availability?.[0] || '09:00 AM');
      setSymptoms('');
      setError('');
      setConfirmedAppointment(null);
    }
  }, [isOpen, doctor, today]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !doctor) {
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/', doctorId: doctor._id } });
      onClose();
      return;
    }

    if (!date) {
      setError('Please select an appointment date.');
      return;
    }
    if (!timeSlot) {
      setError('Please select an available time slot.');
      return;
    }
    if (symptoms.trim().length < 3) {
      setError('Please describe your symptoms or reason for consultation.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await apiClient.post('/api/appointments', {
        doctorId: doctor._id,
        date,
        timeSlot,
        symptoms: symptoms.trim(),
      });
      setConfirmedAppointment(data);
      if (onBooked) {
        onBooked(data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to confirm booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#03070f]/80 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div
        className="clinical-glass-strong relative w-full max-w-lg rounded-2xl p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <p className="text-xs font-medium text-[#00f5d4]">{doctor.specialty}</p>
            <h2 id="booking-modal-title" className="mt-1 font-display text-xl font-bold text-slate-50">
              Schedule with {doctor.name}
            </h2>
            <p className="mt-1 font-mono text-xs text-slate-400 tabular-nums">
              {doctor.experience} yrs experience · ${doctor.fee} consultation fee
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/80 bg-[#060d18] text-slate-400 hover:border-[#00f5d4]/50 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {confirmedAppointment ? (
          <div className="mt-6 space-y-5">
            <div className="rounded-xl border border-[#00f5d4]/30 bg-[#00f5d4]/10 p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#00f5d4]" />
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-50">
                    Appointment Request Submitted
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">
                    Your consultation with {doctor.name} on{' '}
                    <span className="font-mono text-slate-100">{confirmedAppointment.date}</span> at{' '}
                    <span className="font-mono text-slate-100">
                      {confirmedAppointment.timeSlot}
                    </span>{' '}
                    is currently <span className="font-medium text-[#00f5d4]">Pending</span>{' '}
                    coordinator confirmation.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-700 px-4 py-2.5 text-xs font-medium text-slate-300 hover:text-slate-100"
              >
                Close
              </button>
              <Link
                to="/dashboard"
                onClick={onClose}
                className="rounded-lg bg-[#00f5d4] px-4 py-2.5 text-xs font-semibold text-[#060d18] hover:bg-[#00bbf9]"
              >
                View in Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {!isAuthenticated && (
              <div className="rounded-xl border border-[#00bbf9]/30 bg-[#00bbf9]/10 p-3.5 text-xs text-slate-200 flex items-center justify-between gap-3">
                <span>Sign in or register as a patient to submit your consultation request.</span>
                <Link
                  to="/login"
                  onClick={onClose}
                  className="rounded-md bg-[#00bbf9] px-3 py-1.5 font-semibold text-[#060d18] whitespace-nowrap shrink-0 hover:bg-[#00f5d4]"
                >
                  Sign In
                </Link>
              </div>
            )}

            <div>
              <label
                htmlFor="appointment-date"
                className="flex items-center gap-2 text-xs font-medium text-slate-300"
              >
                <Calendar className="h-3.5 w-3.5 text-[#00f5d4]" aria-hidden="true" />
                <span>Preferred Date</span>
              </label>
              <input
                id="appointment-date"
                type="date"
                min={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="mt-2 w-full rounded-lg border border-slate-700 bg-[#060d18] px-3.5 py-2.5 font-mono text-sm text-slate-100 focus:border-[#00f5d4] focus:outline-none focus:ring-1 focus:ring-[#00f5d4]"
              />
            </div>

            <div>
              <span className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <Clock className="h-3.5 w-3.5 text-[#00f5d4]" aria-hidden="true" />
                <span>Available Time Slot</span>
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(doctor.availability || []).map((slot) => {
                  const selected = timeSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTimeSlot(slot)}
                      className={`rounded-lg border px-3 py-2 font-mono text-xs font-medium transition-colors whitespace-nowrap ${
                        selected
                          ? 'border-[#00f5d4] bg-[#00f5d4]/15 text-[#00f5d4]'
                          : 'border-slate-700/80 bg-[#060d18] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="appointment-symptoms"
                className="block text-xs font-medium text-slate-300"
              >
                Symptoms &amp; Clinical Notes
              </label>
              <textarea
                id="appointment-symptoms"
                rows={3}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Describe primary symptoms, onset duration, or relevant diagnostic history..."
                required
                className="mt-2 w-full rounded-lg border border-slate-700 bg-[#060d18] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#00f5d4] focus:outline-none focus:ring-1 focus:ring-[#00f5d4]"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
              >
                {error}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-700 px-4 py-2.5 text-xs font-medium text-slate-300 hover:border-slate-500 hover:text-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-[#00f5d4] px-5 py-2.5 text-xs font-semibold text-[#060d18] transition-colors hover:bg-[#00bbf9] disabled:opacity-60 whitespace-nowrap"
              >
                {submitting
                  ? 'Submitting...'
                  : isAuthenticated
                  ? 'Confirm Appointment'
                  : 'Continue to Sign In'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
