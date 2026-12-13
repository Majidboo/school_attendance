// === FILE: src/ManageGrades.jsx ===
import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  Menu,
  X,
  CheckCircle2,
  LayoutGrid,
  BookOpenCheck,
  CalendarDays,
  Megaphone,
  UserPlus,
  Power,
  Plus,
} from 'lucide-react';

const PHP_BASE_URL = 'https://phronesispre-schoolers.kesug.com';
const API_URL = `${PHP_BASE_URL}/manage_web/manage_grades.php`;

export default function ManageGrades() {
  const [isLoading, setIsLoading] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMessage, setSuccessMessage] = useState(null);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);

  const [search, setSearch] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('q') || '';
  });
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [isSearching, setIsSearching] = useState(false);

  const [students, setStudents] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const hasFetchedOnce = useRef(false);

  // Initial fetch
  const fetchData = async (q = '') => {
    try {
      const url = new URL(API_URL);
      if (q) url.searchParams.set('q', q);
      const res = await fetch(url.toString(), {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        if (res.redirected && res.url) {
          window.location.href = res.url;
          return;
        }
        return;
      }

      const data = await res.json();
      if (data && data.success) {
        setStudents(Array.isArray(data.students) ? data.students : []);
        setUnreadCount(Number(data.unread_msg_count ?? 0));
        if (data.success_message) {
          setSuccessMessage(String(data.success_message));
          setShowSuccessAlert(true);
        }
      } else if (data && data.error) {
        setErrorMsg(String(data.error));
      }
    } catch {
      // keep current state
    } finally {
      if (!hasFetchedOnce.current) {
        hasFetchedOnce.current = true;
        setIsFadingOut(true);
        setTimeout(() => setIsLoading(false), 300);
      }
    }
  };

  useEffect(() => {
    fetchData(search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced live search (250ms — matches original)
  useEffect(() => {
    if (!hasFetchedOnce.current) return; // skip initial
    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const url = new URL(API_URL);
        url.searchParams.set('ajax_search', '1');
        url.searchParams.set('q', search);
        const res = await fetch(url.toString(), {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: 'application/json' },
        });
        const data = await res.json();
        if (Array.isArray(data)) {
          setStudents(data);
        }
      } catch {
        // keep current state
      } finally {
        setIsSearching(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  // Sidebar escape/resize
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && sidebarOpen) setSidebarOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024 && sidebarOpen) setSidebarOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [sidebarOpen]);

  // Prevent body scroll when sidebar open on mobile
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (sidebarOpen && window.innerWidth < 1024) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [sidebarOpen]);

  const filteredStudents = useMemo(() => students, [students]);

  return (
    <div
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
      className="min-h-screen bg-[#f6fbf9] text-[#153b2e] overflow-x-hidden antialiased"
    >
      {/* Loading Overlay */}
      {isLoading && (
        <div
          id="main-loading"
          className={`fixed inset-0 w-full h-full bg-white/90 backdrop-blur-xs z-[9998] flex flex-col items-center justify-center transition-opacity duration-500 ${
            isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div className="w-[55px] h-[55px] border-4 border-[#e6f5ef] border-t-[#0f7b5a] rounded-full animate-spin" />
          <div className="mt-[18px] font-semibold text-[#0b5e42] text-base tracking-[0.05em]">
            Loading Grade Management
          </div>
          <div className="mt-1.5 text-slate-400 text-xs">
            Preparing student data...
          </div>
        </div>
      )}

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          id="sidebarOverlay"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-[#0b2e21]/40 backdrop-blur-xs z-[1070] lg:hidden transition-opacity duration-300"
        />
      )}

      {/* Sidebar */}
      <nav
        id="sidebar"
        className={`fixed top-0 lg:top-3 left-0 lg:left-3 w-[280px] h-screen lg:h-[calc(100vh-24px)] bg-gradient-to-b from-[#0b5e42] to-[#07432f] z-[1080] transition-transform duration-300 ease-out border border-white/10 rounded-r-3xl lg:rounded-[28px] shadow-[0_20px_40px_rgba(11,94,66,0.22),0_0_0_1px_rgba(255,255,255,0.05)] overflow-y-auto overflow-x-hidden flex flex-col pt-2 pb-3 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-[110%] lg:translate-x-0'
        }`}
      >
        <div className="px-6 py-5 pb-2 relative">
          <div className="flex items-center gap-3">
            <div className="bg-white text-[#0b5e42] w-[46px] h-[46px] rounded-[18px] flex items-center justify-center shrink-0 shadow-[0_8px_16px_rgba(0,0,0,0.15)] overflow-hidden">
              <img
                src={`download (2) (1).jpg`}
                alt="Admin Panel Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h5 className="font-bold mb-0 text-white text-base tracking-tight">
                Admin Panel
              </h5>
              <small className="font-semibold text-white/70 text-[0.7rem] block leading-tight">
                Phronesis Pre-Schoolers Tutorial Center
              </small>
            </div>
          </div>
        </div>

        <div className="mt-2 flex-1 flex flex-col">
          <a
            href="/admin-dashboard"
            onClick={() => setSidebarOpen(false)}
            className="text-white/75 hover:text-white hover:bg-white/10 hover:translate-x-1 px-5 py-3 mx-3.5 my-1 rounded-[20px] flex items-center gap-3.5 font-medium text-[0.92rem] no-underline transition-all"
          >
            <LayoutGrid className="w-[1.4rem] h-[1.15rem] text-white/70" strokeWidth={2} />
            Dashboard
          </a>

          <a
            href="/manage-grades"
            onClick={() => setSidebarOpen(false)}
            className="text-[#0b5e42] bg-white font-bold shadow-[0_8px_20px_rgba(0,0,0,0.18),0_2px_4px_rgba(0,0,0,0.06)] px-5 py-3 mx-3.5 my-1 rounded-[20px] flex items-center gap-3.5 text-[0.92rem] no-underline transition-all"
          >
            <BookOpenCheck className="w-[1.4rem] h-[1.15rem] text-[#0b5e42]" strokeWidth={2} />
            Student Grades
          </a>

          <a
            href="/class-record"
            onClick={() => setSidebarOpen(false)}
            className="text-white/75 hover:text-white hover:bg-white/10 hover:translate-x-1 px-5 py-3 mx-3.5 my-1 rounded-[20px] flex items-center gap-3.5 font-medium text-[0.92rem] no-underline transition-all"
          >
            <CalendarDays className="w-[1.4rem] h-[1.15rem] text-white/70" strokeWidth={2} />
            Class Record
          </a>

          <a
            href="/announcements"
            onClick={() => setSidebarOpen(false)}
            className="text-white/75 hover:text-white hover:bg-white/10 hover:translate-x-1 px-5 py-3 mx-3.5 my-1 rounded-[20px] flex justify-between items-center font-medium text-[0.92rem] no-underline transition-all"
          >
            <span className="flex items-center gap-3.5">
              <Megaphone className="w-[1.4rem] h-[1.15rem] text-white/70" strokeWidth={2} />
              Announcements
            </span>
            {unreadCount > 0 && (
              <span className="rounded-full px-2 py-0.5 text-xs font-bold bg-[#d6336c] text-white">
                {unreadCount}
              </span>
            )}
          </a>

          <a
            href="/edit-student"
            onClick={() => setSidebarOpen(false)}
            className="text-white hover:text-white hover:bg-white/10 hover:translate-x-1 px-5 py-3 mx-3.5 my-1 rounded-[20px] flex items-center gap-3.5 font-medium text-[0.92rem] no-underline transition-all"
          >
            <UserPlus className="w-[1.4rem] h-[1.15rem] text-white/70" strokeWidth={2} />
            Add / Edit Student
          </a>

          <hr className="border-white/10 mx-5 my-4" />

          <a
            href={`${PHP_BASE_URL}/login_logout/lagout.php`}
            onClick={() => setSidebarOpen(false)}
            className="text-[#ff8a92] hover:text-white hover:bg-red-500/20 bg-white/5 px-5 py-3 mx-3.5 my-1 mt-auto rounded-[20px] flex items-center gap-3.5 font-medium text-[0.92rem] no-underline transition-all"
          >
            <Power className="w-[1.4rem] h-[1.15rem] text-[#ff8a92]" strokeWidth={2} />
            Sign Out
          </a>
        </div>
      </nav>

      {/* Main Content */}
      <div
        id="main-content"
        className="lg:ml-[292px] p-3 sm:p-5 md:p-6 lg:p-10 min-h-screen transition-all duration-300"
      >
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              id="toggleSidebar"
              onClick={(e) => {
                e.stopPropagation();
                setSidebarOpen((prev) => !prev);
              }}
              aria-label="Toggle sidebar"
              className="lg:hidden bg-white hover:bg-[#e6f5ef] text-[#0b5e42] border border-[#d0e6dd] px-3 py-2 rounded-xl shadow-xs cursor-pointer transition-all"
            >
              <Menu className="w-6 h-6 text-[#0b5e42]" strokeWidth={2.2} />
            </button>
            <div>
              <h3 className="font-bold mb-0 text-[#0b5e42] text-xl sm:text-2xl">
                Grade Management
              </h3>
              <p className="text-slate-500 text-xs sm:text-sm mb-0">
                Review and update student academic performance.
              </p>
            </div>
          </div>
        </div>

        {/* Success Alert */}
        {showSuccessAlert && successMessage && (
          <div
            role="alert"
            className="bg-[#ddf3ea] text-[#0b5e42] rounded-2xl p-4 mb-6 shadow-xs flex items-center justify-between gap-3"
          >
            <div className="flex items-center">
              <CheckCircle2 className="me-3 w-6 h-6 text-[#0f7b5a] shrink-0" strokeWidth={2.2} />
              <div>
                <strong>Success!</strong> Grade record successfully {successMessage}.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowSuccessAlert(false)}
              aria-label="Close"
              className="text-[#0b5e42]/70 hover:text-[#0b5e42] bg-transparent border-0 cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={2.5} />
            </button>
          </div>
        )}

        {/* Error Alert */}
        {errorMsg && (
          <div
            role="alert"
            className="bg-red-100 text-red-800 rounded-2xl p-4 mb-6 shadow-xs flex items-center justify-between gap-3"
          >
            <div>{errorMsg}</div>
            <button
              type="button"
              onClick={() => setErrorMsg('')}
              className="text-red-800 bg-transparent border-0 cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={2.5} />
            </button>
          </div>
        )}

        {/* Search */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="absolute left-[18px] top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#0f7b5a] z-[1] pointer-events-none"
              strokeWidth={2.2}
            />
            <input
              type="text"
              id="searchInput"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or student ID..."
              autoComplete="off"
              aria-label="Search students"
              className={`w-full pl-[48px] pr-4 rounded-[60px] border h-[44px] sm:h-[52px] bg-white text-sm focus:outline-none focus:border-[#14b789] focus:ring-4 focus:ring-[#14b789]/15 transition-all ${
                isSearching ? 'border-[#14b789] bg-[#fafffd]' : 'border-[#d0e6dd]'
              }`}
            />
            {debouncedSearch.trim() !== '' && (
              <div className="text-[0.7rem] text-[#0f7b5a] font-semibold mt-1.5 pl-[18px]">
                Showing {filteredStudents.length} matching student
                {filteredStudents.length === 1 ? '' : 's'}
              </div>
            )}
          </div>
        </div>

        {/* Content Card / Table */}
        <div className="bg-white rounded-[20px] sm:rounded-[28px] border border-[#d0e6dd] shadow-[0_12px_30px_-8px_rgba(11,94,66,0.06)] p-3 sm:p-6 md:p-8 mb-8 transition-all">
          <div className="overflow-x-auto rounded-2xl border border-[#d0e6dd] bg-white">
            <table className="w-full text-left border-collapse align-middle">
              <thead>
                <tr>
                  <th className="sticky top-0 z-[5] bg-[#e6f5ef] text-[#0b5e42] text-[0.7rem] tracking-[0.06em] uppercase border-b border-[#d0e6dd] px-3.5 py-4 shadow-[0_2px_0_#d0e6dd]">
                    Student Information
                  </th>
                  <th className="sticky top-0 z-[5] bg-[#e6f5ef] text-[#0b5e42] text-[0.7rem] tracking-[0.06em] uppercase border-b border-[#d0e6dd] px-3.5 py-4 shadow-[0_2px_0_#d0e6dd]">
                    Student ID
                  </th>
                  <th className="sticky top-0 z-[5] bg-[#e6f5ef] text-[#0b5e42] text-[0.7rem] tracking-[0.06em] uppercase border-b border-[#d0e6dd] px-3.5 py-4 text-right shadow-[0_2px_0_#d0e6dd]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="text-center py-10 px-4 text-[#8aa79b] font-medium"
                    >
                      <Search className="inline-block mr-2 w-4 h-4" strokeWidth={2.2} />
                      No students found.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((r) => {
                    const firstChar = r.first_name
                      ? r.first_name.charAt(0).toUpperCase()
                      : '';
                    const fullName = `${r.first_name || ''} ${r.middle_initial || ''} ${r.last_name || ''}`.trim();
                    const course = r.course_program || 'Academic Track';

                    return (
                      <tr key={r.id || r.student_id} className="hover:bg-[#f4fcf9] transition-colors">
                        <td className="px-3.5 py-3.5 align-middle">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-[16px] flex items-center justify-center shrink-0 bg-[#e6f5ef] text-[#0b5e42] font-bold text-lg">
                              {firstChar}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 text-sm">
                                {fullName}
                              </div>
                              <small className="text-slate-500 text-xs">{course}</small>
                            </div>
                          </div>
                        </td>
                        <td className="px-3.5 py-3.5 align-middle">
                          <span className="inline-block bg-white text-slate-900 border border-[#d0e6dd] px-3 py-1.5 rounded-2xl text-xs font-medium">
                            {r.student_id}
                          </span>
                        </td>
                        <td className="px-3.5 py-3.5 text-right align-middle">
                          <a
                            href={`edit-grades?student_id=${encodeURIComponent(
                              r.student_id
                            )}`}
                            className="inline-flex items-center gap-2 bg-[#0f7b5a] hover:bg-[#0b5e42] text-white text-xs font-semibold px-4 py-2 rounded-[60px] no-underline transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_20px_-8px_rgba(11,94,66,0.4)]"
                          >
                            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                            Manage Grades
                          </a>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
