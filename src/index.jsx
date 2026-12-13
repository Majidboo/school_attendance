import { useState, useEffect } from 'react';
import logoImg from './assets/download (2) (1).jpg';

const API_BASE_URL = 'https://phronesispre-schoolers.kesug.com/api/login.php';
const REACT_BASE_URL = 'http://localhost:5173';

export default function Index() {
  const [view, setView] = useState('parent');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isLoadingOverlay, setIsLoadingOverlay] = useState(false);

  const redirectToDestination = (redirectPath, role) => {
    const cleanPath = (redirectPath || '').replace(/^\/+/, '');
    const isAdminUser =
      role === 'admin' ||
      cleanPath.includes('admin-dashboard') ||
      cleanPath.includes('manage_students.php');

    if (isAdminUser) {
      window.location.href = `${REACT_BASE_URL}/admin-dashboard`;
      return;
    }

    window.location.href = `${REACT_BASE_URL}/student-dashboard`;
  };

  // Read URL params (?view=teacher and ?success=registered) & check existing PHP session
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('view') === 'teacher') {
      setView('teacher');
    }
    if (params.get('success') === 'registered') {
      setSuccessMsg('Registration successful! Please log in.');
    }

    // Check if already logged in via PHP session
    fetch(`${API_BASE_URL}/login.php`, {
      method: 'GET',
      credentials: 'include',
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated && data.redirect) {
          redirectToDestination(data.redirect, data.role);
        }
      })
      .catch(() => {
        // Ignore if backend isn't reachable during isolated UI testing
      });
  }, []);

  // Handle Form Submit + Fade Out + Loading Overlay + PHP Auth Request
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    // Trigger Fade Out Animation
    setIsFadingOut(true);

    // Show Overlay Spinner after 150ms
    const overlayTimer = setTimeout(() => {
      setIsLoadingOverlay(true);
    }, 150);

    try {
      // Preserve your 450ms visual transition feel while calling PHP backend
      const [response] = await Promise.all([
        fetch(`${API_BASE_URL}/login.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ username, password, rememberMe, view }),
        }),
        new Promise((resolve) => setTimeout(resolve, 450)),
      ]);

      const data = await response.json();

      if (response.ok && data.success) {
        redirectToDestination(data.redirect, data.role);
      } else {
        clearTimeout(overlayTimer);
        setIsLoadingOverlay(false);
        setIsFadingOut(false);
        setError(data.error || 'Invalid username or password.');
      }
    } catch (err) {
      clearTimeout(overlayTimer);
      setIsLoadingOverlay(false);
      setIsFadingOut(false);
      setError('Unable to connect to the server. Please check your PHP backend.');
    }
  };

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4 overflow-hidden text-[#064e3b] bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `radial-gradient(125% 125% at 50% 10%, rgba(236, 253, 245, 0.9) 0%, rgba(209, 250, 229, 0.85) 100%), url("${logoImg}")`,
      }}
    >
      {/* FULLSCREEN ANIMATED LOADING OVERLAY */}
      <div
        className={`fixed inset-0 w-screen h-screen bg-[#f0fdf4]/92 backdrop-blur-md z-[2000] flex flex-col items-center justify-center transition-all duration-300 ${
          isLoadingOverlay ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
      >
        <div className="w-[46px] h-[46px] border-4 border-[#ecfdf5] border-t-[#059669] rounded-full animate-spin" />
        <div className="mt-4 font-bold text-[#064e3b] text-[0.95rem] tracking-[0.02em]">
          Signing in...
        </div>
      </div>

      {/* RESPONSIVE COMPACT MOBILE CARD */}
      <div
        className={`w-full max-w-[390px] h-full max-h-[710px] max-[740px]:max-h-[96vh] bg-white rounded-[36px] border border-[#a7f3d0] relative overflow-hidden flex flex-col shadow-[0_20px_40px_-15px_rgba(6,78,59,0.15),0_0_0_1px_rgba(255,255,255,0.9)_inset] transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isFadingOut
            ? 'opacity-0 scale-95 translate-y-2'
            : 'opacity-100 scale-100 translate-y-0'
        }`}
      >
        {/* ALERT CONTAINER */}
        <div className="absolute top-3 left-3 right-3 z-[1000] space-y-1">
          {error && (
            <div
              role="alert"
              className="text-[12px] font-semibold px-3.5 py-2.5 rounded-[14px] bg-[#fef2f2] text-[#991b1b] border border-[#fecaca] shadow-[0_4px_12px_rgba(6,78,59,0.08)] text-center"
            >
              {error}
            </div>
          )}
          {successMsg && (
            <div
              role="alert"
              className="text-[12px] font-semibold px-3.5 py-2.5 rounded-[14px] bg-[#ecfdf5] text-[#065f46] border border-[#a7f3d0] shadow-[0_4px_12px_rgba(6,78,59,0.08)] text-center"
            >
              {successMsg}
            </div>
          )}
        </div>

        {/* TOP HEADER AREA WITH CUSTOM DRAWING ELEMENTS */}
        <div className="h-[210px] min-h-[180px] relative flex flex-col items-center pt-6 shrink-0 bg-gradient-to-b from-[#ecfdf5] to-transparent">
          {/* Avatar Circle with Logo */}
          <div className="w-[84px] h-[84px] bg-gradient-to-br from-[#059669] to-[#064e3b] rounded-full mb-2 shadow-[0_8px_16px_-4px_rgba(6,78,59,0.25)] border-2 border-white flex items-center justify-center overflow-hidden">
            <img
              src={logoImg}
              alt="Phronesis Logo"
              className="w-20 h-20 rounded-full object-cover"
            />
          </div>

          <h1 className="text-[15px] font-bold text-[#064e3b] mb-0 tracking-[-0.2px] text-center px-4">
            Phronesis Pre-Schoolers Tutorial Center
          </h1>

          {/* Hand-drawn Mock Math Graphics */}
          <div
            style={{
              '--rot': '-12deg',
              fontFamily: '"Comic Sans MS", "Chalkboard SE", cursive, sans-serif',
            }}
            className="animate-float-symbol absolute text-[#10b981] text-[30px] font-extrabold top-[48px] left-[38px] select-none drop-shadow-[0_4px_6px_rgba(5,150,105,0.15)]"
          >
            ×
          </div>

          <div
            style={{
              '--rot': '6deg',
              fontFamily: '"Comic Sans MS", "Chalkboard SE", cursive, sans-serif',
              animationDelay: '0.5s',
            }}
            className="animate-float-symbol absolute text-[#047857] text-[38px] font-extrabold top-[44px] right-[38px] select-none drop-shadow-[0_4px_6px_rgba(5,150,105,0.15)]"
          >
            =
          </div>

          <div
            style={{
              '--rot': '-8deg',
              fontFamily: '"Comic Sans MS", "Chalkboard SE", cursive, sans-serif',
              animationDelay: '1s',
            }}
            className="animate-float-symbol absolute text-[#34d399] text-[34px] font-extrabold top-[124px] left-[24px] select-none drop-shadow-[0_4px_6px_rgba(5,150,105,0.15)]"
          >
            +
          </div>

          <div
            style={{ fontFamily: "'Courier New', Courier, monospace" }}
            className="absolute top-[118px] text-[34px] font-extrabold text-[#064e3b] tracking-[-1.5px] opacity-80 -rotate-2 select-none"
          >
            abc
          </div>

          <div
            style={{
              '--rot': '10deg',
              fontFamily: '"Comic Sans MS", "Chalkboard SE", cursive, sans-serif',
              animationDelay: '1.5s',
            }}
            className="animate-float-symbol absolute text-[#059669] text-[32px] font-extrabold top-[128px] right-[28px] select-none drop-shadow-[0_4px_6px_rgba(5,150,105,0.15)]"
          >
            ÷
          </div>
        </div>

        {/* WHITE BOTTOM SHEET */}
        <div className="bottom-sheet-scroll bg-white rounded-t-[32px] flex-1 px-[26px] pt-[28px] pb-[20px] flex flex-col shadow-[0_-12px_30px_rgba(6,78,59,0.05)] overflow-y-auto border-t border-[#d1fae5]">
          <form onSubmit={handleSubmit}>
            <h2 className="text-[21px] font-extrabold text-center tracking-[0.5px] mb-0.5 text-[#064e3b] uppercase">
              WELCOME
            </h2>

            <div className="text-[12.5px] text-[#047857] text-center mb-5 font-semibold">
              {view === 'parent' ? 'Login Here, Parent!' : 'Login Here, Teacher!'}
            </div>

            {/* Username Field */}
            <div className="relative mb-3">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#059669] flex items-center justify-center">
                <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
              </span>
              <input
                type="text"
                id="username"
                name="username"
                placeholder="Username"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full h-[48px] border-[1.5px] border-[#a7f3d0] rounded-[16px] pl-10 pr-10 py-2.5 text-[14px] font-medium text-[#064e3b] bg-[#f0fdf4] text-center placeholder:text-[#059669]/60 placeholder:text-center placeholder:font-medium focus:bg-white focus:border-[#059669] focus:shadow-[0_0_0_4px_rgba(5,150,105,0.25)] focus:outline-none transition-all duration-200"
              />
            </div>

            {/* Password Field with Show/Hide Toggle */}
            <div className="relative mb-3.5 text-center">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#059669] flex items-center justify-center">
                <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                </svg>
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                placeholder="Password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-[48px] border-[1.5px] border-[#a7f3d0] rounded-[16px] pl-10 pr-[46px] py-2.5 text-[14px] font-medium text-[#064e3b] bg-[#f0fdf4] text-center placeholder:text-[#059669]/60 placeholder:text-center placeholder:font-medium focus:bg-white focus:border-[#059669] focus:shadow-[0_0_0_4px_rgba(5,150,105,0.25)] focus:outline-none transition-all duration-200"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none text-[#059669] hover:text-[#064e3b] active:scale-90 p-1.5 flex items-center justify-center rounded-lg z-[5] cursor-pointer transition-all"
              >
                {showPassword ? (
                  /* Eye Slash SVG */
                  <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                  </svg>
                ) : (
                  /* Eye SVG */
                  <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                )}
              </button>
            </div>

            {/* Remember Me Checkbox */}
            <div className="mb-4 flex items-center pl-1">
              <input
                type="checkbox"
                id="rememberMe"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded-[5px] border-[1.5px] border-[#059669] bg-[#f0fdf4] accent-[#059669] cursor-pointer mr-2"
              />
              <label
                htmlFor="rememberMe"
                className="text-[12.5px] text-[#064e3b] select-none cursor-pointer font-medium"
              >
                Remember me
              </label>
            </div>

            {/* Action Login Button */}
            <div className="text-center mt-1">
              <button
                type="submit"
                className="w-full h-[48px] bg-[#059669] hover:bg-[#047857] text-white border-none rounded-[16px] p-2.5 text-[14.5px] font-bold tracking-[0.2px] shadow-[0_4px_14px_rgba(5,150,105,0.25)] hover:shadow-[0_6px_18px_rgba(5,150,105,0.35)] hover:-translate-y-px active:translate-y-px active:shadow-[0_2px_6px_rgba(5,150,105,0.15)] transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
              >
                <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                </svg>
                <span>Login</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
