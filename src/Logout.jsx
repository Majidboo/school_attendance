// === FILE: src/Logout.jsx ===
import { useState } from 'react';

const PHP_BASE_URL = 'https://phronesispre-schoolers.kesug.com';
const LOGOUT_CONFIRM_URL = `${PHP_BASE_URL}/login_logout/lagout.php?action=confirm&format=json`;

export default function Logout() {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);

  const handleCancel = (e) => {
    e.preventDefault();
    window.history.back();
  };

  const handleConfirmLogout = async (e) => {
    e.preventDefault();
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    setTimeout(() => {
      setShowOverlay(true);
    }, 150);

    try {
      await Promise.all([
        fetch(LOGOUT_CONFIRM_URL, {
          method: 'POST',
          credentials: 'include',
          headers: { Accept: 'application/json' },
        }),
        new Promise((resolve) => setTimeout(resolve, 1000)),
      ]);
    } catch {
      // Proceed with redirect even if network request completed or was interrupted
    } finally {
      window.location.href = '/';
    }
  };

  return (
    <div
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
      className="min-h-screen min-h-[100dvh] w-full bg-[#f6fbf9] text-[#153b2e] flex items-center justify-center p-4 overflow-hidden relative select-none"
    >
      {/* Ambient Background Decorations */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -left-12 w-[clamp(200px,35vw,360px)] h-[clamp(200px,35vw,360px)] rounded-full bg-[#e6f5ef] blur-[80px] opacity-60 z-[1] animate-pulse"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -right-20 w-[clamp(220px,40vw,420px)] h-[clamp(220px,40vw,420px)] rounded-full bg-[#14b789]/15 blur-[80px] opacity-60 z-[1] animate-pulse"
      />

      {/* LOGOUT CONFIRMATION UI */}
      <div
        id="logoutCard"
        className={`group relative z-10 max-w-[420px] w-full text-center bg-white/95 backdrop-blur-md rounded-[28px] border border-[#d0e6dd] shadow-[0_20px_48px_-12px_rgba(11,94,66,0.15)] px-[clamp(1.25rem,5vw,2.25rem)] py-[clamp(1.75rem,5vw,2.75rem)] transition-all duration-300 ease-out ${
          isLoggingOut
            ? 'scale-95 opacity-0'
            : 'scale-100 opacity-100'
        }`}
      >
        <div className="w-[clamp(64px,15vw,76px)] h-[clamp(64px,15vw,76px)] rounded-[clamp(18px,4vw,24px)] bg-gradient-to-br from-[#e6f5ef] to-[#14b789]/20 text-[#0b5e42] inline-flex items-center justify-center mb-5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.6)] group-hover:scale-105 group-hover:-rotate-3 transition-transform duration-300">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
          </svg>
        </div>

        <h4
          style={{ letterSpacing: '-0.02em' }}
          className="font-bold mb-2 text-[#0b5e42] text-[clamp(1.15rem,4vw,1.35rem)]"
        >
          Log Out Confirmation
        </h4>

        <p className="text-slate-500 text-[clamp(0.85rem,3vw,0.9rem)] leading-normal mb-6">
          Are you sure you want to Log out?.
        </p>

        <div className="flex flex-col-reverse sm:flex-row items-center justify-center gap-2.5 sm:gap-3 w-full">
          <a
            href="#cancel"
            onClick={handleCancel}
            className="w-full sm:w-1/2 min-h-[48px] px-5 py-3 rounded-[60px] bg-white hover:bg-[#e6f5ef] text-[#4a6d5d] hover:text-[#0b5e42] border border-[#d0e6dd] font-semibold text-[clamp(0.875rem,3vw,0.95rem)] no-underline inline-flex items-center justify-center gap-1.5 hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(11,94,66,0.08)] transition-all duration-200 cursor-pointer"
          >
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span>Cancel</span>
          </a>

          <a
            href="lagout.php?action=confirm"
            id="confirmLogoutBtn"
            onClick={handleConfirmLogout}
            className="w-full sm:w-1/2 min-h-[48px] px-5 py-3 rounded-[60px] bg-gradient-to-br from-[#0f7b5a] to-[#0b5e42] hover:from-[#0b5e42] hover:to-[#084732] text-white font-semibold text-[clamp(0.875rem,3vw,0.95rem)] no-underline inline-flex items-center justify-center gap-1.5 shadow-[0_8px_20px_rgba(11,94,66,0.25)] hover:shadow-[0_12px_24px_rgba(11,94,66,0.35)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
          >
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
            </svg>
            <span>Log Out</span>
          </a>
        </div>
      </div>

      {/* FULLSCREEN ANIMATED LOGOUT OVERLAY */}
      <div
        id="logout-loading"
        className={`fixed inset-0 w-screen h-screen h-[100dvh] bg-[#f6fbf9]/95 backdrop-blur-md z-[1000] flex flex-col items-center justify-center p-6 transition-all duration-300 ${
          showOverlay ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
      >
        <div className="w-[clamp(48px,12vw,58px)] h-[clamp(48px,12vw,58px)] border-4 border-[#e6f5ef] border-t-[#0f7b5a] rounded-full animate-spin" />
        <div
          style={{ letterSpacing: '-0.01em' }}
          className="mt-[22px] font-bold text-[#0b5e42] text-[clamp(1rem,4vw,1.15rem)] animate-pulse"
        >
          Signing Out...
        </div>
        <div className="text-[#618778] text-[clamp(0.8rem,3vw,0.875rem)] mt-1">
          Safely clearing your session
        </div>
      </div>
    </div>
  );
}
