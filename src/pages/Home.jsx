import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CalendarPlus, Search, Stethoscope } from 'lucide-react';
import Hero from '../components/Hero';
import BookingModal from '../components/BookingModal';
import { apiClient } from '../context/AuthContext';

gsap.registerPlugin(ScrollTrigger);

function DoctorAvatar({ doctor }) {
  const [imgFailed, setImgFailed] = useState(false);

  const initials = doctor.name
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (!doctor.image || imgFailed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0f1c2e] via-[#091526] to-[#060d18] p-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[#00f5d4]/30 bg-[#060d18]/80 font-display text-2xl font-bold text-[#00f5d4]">
          {initials}
        </div>
        <p className="mt-3 text-xs font-medium text-slate-400">{doctor.department || 'Clinical Care'}</p>
      </div>
    );
  }

  return (
    <img
      src={doctor.image}
      alt={`${doctor.name}, ${doctor.specialty}`}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}

export default function Home() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDoctor, setActiveDoctor] = useState(null);

  const gridSectionRef = useRef(null);

  const loadDoctors = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await apiClient.get('/api/doctors');
      setDoctors(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load specialist roster.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const specialties = useMemo(() => {
    const unique = Array.from(new Set(doctors.map((doc) => doc.specialty)));
    return ['All', ...unique];
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doc) => {
      const matchesSpecialty =
        selectedSpecialty === 'All' || doc.specialty === selectedSpecialty;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.specialty.toLowerCase().includes(q) ||
        (doc.department || '').toLowerCase().includes(q);
      return matchesSpecialty && matchesQuery;
    });
  }, [doctors, selectedSpecialty, searchQuery]);

  useEffect(() => {
    if (loading || filteredDoctors.length === 0 || !gridSectionRef.current) {
      return undefined;
    }
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.from('.doctor-card', {
        y: 26,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: gridSectionRef.current,
          start: 'top 85%',
          once: true,
        },
      });
    }, gridSectionRef);

    return () => ctx.revert();
  }, [loading, filteredDoctors.length]);

  return (
    <div className="min-h-screen bg-[#060d18]">
      <Hero />

      <section
        id="specialists"
        ref={gridSectionRef}
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium text-[#00f5d4]">Attending Medical Board</p>
            <h2
              className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              Book a Consultation by Specialty
            </h2>
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search physician or department..."
              aria-label="Search specialists"
              className="w-full rounded-lg border border-slate-700/80 bg-[#0f1c2e]/80 py-2.5 pr-3.5 pl-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#00f5d4] focus:outline-none focus:ring-1 focus:ring-[#00f5d4]"
            />
          </div>
        </div>

        {/* Specialty Filter Tabs */}
        {specialties.length > 1 && (
          <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
            {specialties.map((spec) => {
              const active = selectedSpecialty === spec;
              return (
                <button
                  key={spec}
                  type="button"
                  onClick={() => setSelectedSpecialty(spec)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#00f5d4] text-[#060d18] font-semibold'
                      : 'border border-slate-800 bg-[#0f1c2e]/70 text-slate-300 hover:border-[#00f5d4]/40 hover:text-slate-100'
                  }`}
                >
                  {spec}
                </button>
              );
            })}
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="clinical-glass h-[440px] animate-pulse rounded-2xl p-5"
              >
                <div className="h-56 w-full rounded-xl bg-slate-800/70" />
                <div className="mt-5 h-5 w-2/3 rounded bg-slate-800/70" />
                <div className="mt-3 h-4 w-1/2 rounded bg-slate-800/60" />
                <div className="mt-8 h-10 w-full rounded-lg bg-slate-800/70" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="mt-8 clinical-glass rounded-2xl p-8 text-center">
            <p className="text-sm text-rose-300">{error}</p>
            <button
              type="button"
              onClick={loadDoctors}
              className="mt-4 rounded-lg bg-[#00f5d4] px-4 py-2 text-xs font-semibold text-[#060d18]"
            >
              Retry Loading Specialists
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredDoctors.length === 0 && (
          <div className="mt-8 clinical-glass rounded-2xl p-10 text-center">
            <Stethoscope className="mx-auto h-8 w-8 text-slate-500" aria-hidden="true" />
            <p className="mt-3 font-display text-base font-semibold text-slate-200">
              No specialists match your current filter
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedSpecialty('All');
                setSearchQuery('');
              }}
              className="mt-4 rounded-lg border border-[#00f5d4]/40 px-4 py-2 text-xs font-medium text-[#00f5d4] hover:bg-[#00f5d4]/10"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Specialist Grid */}
        {!loading && !error && filteredDoctors.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredDoctors.map((doctor) => (
              <article
                key={doctor._id}
                className="doctor-card clinical-glass group flex flex-col overflow-hidden rounded-2xl transition-colors duration-200 hover:border-[#00f5d4]/45"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-slate-800/80 bg-[#091526]">
                  <DoctorAvatar doctor={doctor} />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-lg font-bold text-slate-50">
                      {doctor.name}
                    </h3>
                    <span className="font-mono text-sm font-semibold text-[#00f5d4] tabular-nums shrink-0">
                      ${doctor.fee}
                    </span>
                  </div>

                  <p className="mt-1.5 text-xs text-slate-300">
                    <span>{doctor.specialty}</span>
                    <span aria-hidden="true" className="mx-1.5 text-slate-600">
                      ·
                    </span>
                    <span className="font-mono tabular-nums">{doctor.experience} yrs exp</span>
                  </p>

                  {doctor.bio && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-400 line-clamp-2">
                      {doctor.bio}
                    </p>
                  )}

                  <div className="mt-4 pt-4 border-t border-slate-800/80">
                    <p className="text-xs text-slate-400">
                      Next slots:{' '}
                      <span className="font-mono text-slate-200">
                        {(doctor.availability || []).slice(0, 3).join(' · ')}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveDoctor(doctor)}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#00f5d4]/12 border border-[#00f5d4]/35 px-4 py-2.5 text-xs font-semibold text-[#00f5d4] transition-colors hover:bg-[#00f5d4] hover:text-[#060d18] whitespace-nowrap"
                  >
                    <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                    <span>Book Appointment</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-slate-800/80 bg-[#050a14] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p className="font-display font-semibold text-slate-200">AetherCare HMS</p>
          <p>Clinical Appointment Scheduling &amp; Care Coordination System</p>
        </div>
      </footer>

      <BookingModal
        doctor={activeDoctor}
        isOpen={Boolean(activeDoctor)}
        onClose={() => setActiveDoctor(null)}
      />
    </div>
  );
}
