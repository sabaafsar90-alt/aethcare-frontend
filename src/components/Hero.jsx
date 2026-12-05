import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowDownRight, CalendarCheck2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Hero() {
  const heroRef = useRef(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !heroRef.current) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.to('.ambient-orb-primary', {
        x: 32,
        y: -24,
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to('.ambient-orb-secondary', {
        x: -28,
        y: 26,
        duration: 10,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const scrollToSpecialists = () => {
    const el = document.getElementById('specialists');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden border-b border-[#00f5d4]/10 bg-[#060d18] pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24"
    >
      {/* Ambient Floating Gradient Orbs */}
      <div
        aria-hidden="true"
        className="ambient-orb-primary pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#00f5d4]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="ambient-orb-secondary pointer-events-none absolute top-28 -right-24 h-96 w-96 rounded-full bg-[#00bbf9]/12 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Clinical Proposition */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="hero-stagger text-xs font-medium tracking-wide text-[#00f5d4]">
              Tertiary Clinical Center · Direct Specialist Scheduling
            </p>

            <h1
              className="hero-stagger mt-4 font-display font-bold tracking-tight text-slate-50 leading-[1.1]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
            >
              Coordinated hospital care built around surgical precision.
            </h1>

            <p className="hero-stagger mt-5 max-w-xl text-base leading-relaxed text-slate-300">
              Review attending physician credentials, reserve same-week diagnostic time slots, and
              manage clinical referrals from one unified patient and administration portal.
            </p>

            <div className="hero-stagger mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={scrollToSpecialists}
                className="inline-flex items-center gap-2 rounded-lg bg-[#00f5d4] px-5 py-3 text-sm font-semibold text-[#060d18] transition-colors hover:bg-[#00bbf9] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00f5d4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060d18]"
              >
                <span>Browse Specialists</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <Link
                to={isAuthenticated ? '/dashboard' : '/login'}
                className="inline-flex items-center gap-2 rounded-lg border border-[#00f5d4]/25 bg-[#0f1c2e]/70 px-5 py-3 text-sm font-medium text-slate-100 transition-colors hover:border-[#00f5d4]/60 hover:text-[#00f5d4] whitespace-nowrap shrink-0"
              >
                <CalendarCheck2 className="h-4 w-4 text-[#00bbf9]" aria-hidden="true" />
                <span>{isAuthenticated ? 'Open Appointments' : 'Sign In to Portal'}</span>
              </Link>
            </div>

            <div className="hero-stagger mt-10 grid grid-cols-3 gap-6 border-t border-slate-800/90 pt-6">
              <div>
                <p className="font-mono text-2xl font-semibold text-slate-50 tabular-nums">6</p>
                <p className="mt-1 text-xs text-slate-400">Clinical Departments</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-[#00f5d4] tabular-nums">
                  15 min
                </p>
                <p className="mt-1 text-xs text-slate-400">Average Intake Review</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-slate-50 tabular-nums">24/7</p>
                <p className="mt-1 text-xs text-slate-400">Diagnostic Triage</p>
              </div>
            </div>
          </div>

          {/* Right Column: Clinical Atrium Showcase */}
          <div className="hero-stagger lg:col-span-6">
            <div className="relative h-full min-h-[300px] overflow-hidden rounded-2xl border border-[#00f5d4]/20 bg-[#0f1c2e]">
              <img
                src="/src/assets/images/hero_clinical_atrium_1796444511556.jpg"
                alt="AetherCare HMS central clinical atrium and diagnostic suites"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover lg:min-h-[460px]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#060d18]/90 via-[#060d18]/25 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <p className="text-xs font-medium text-[#00f5d4]">
                  Main Surgical &amp; Diagnostic Pavilion
                </p>
                <p className="mt-1.5 text-sm text-slate-200 max-w-md">
                  Integrated imaging suites, outpatient consultation wings, and rapid pathology
                  turnaround under one roof.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Value Proposition Strip */}
        <div
          id="clinical-care"
          className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3 lg:mt-16"
        >
          <div className="hero-stagger clinical-glass rounded-xl p-6">
            <h2 className="font-display text-base font-semibold text-slate-100">
              01. Direct Specialist Access
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Select a board-certified physician by clinical specialty, review verified years of
              practice, and pick an open consultation slot directly.
            </p>
          </div>

          <div className="hero-stagger clinical-glass rounded-xl p-6">
            <h2 className="font-display text-base font-semibold text-slate-100">
              02. Structured Triage Notes
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Attach primary symptoms and visit context during booking so your attending clinician
              reviews diagnostic history before you arrive.
            </p>
          </div>

          <div className="hero-stagger clinical-glass rounded-xl p-6">
            <h2 className="font-display text-base font-semibold text-slate-100">
              03. Unified Admin Queue
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Hospital coordinators confirm requests, track visit completion, and manage specialist
              rosters in real time without manual spreadsheets.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
