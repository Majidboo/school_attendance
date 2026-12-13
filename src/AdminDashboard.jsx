// === FILE: src/AdminDashboard.jsx ===
import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Chart,
  DoughnutController,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import {
  Search,
  Menu,
  X,
  XCircle,
  CheckCircle2,
  Users,
  UserCheck,
  UserMinus,
  UserPlus,
  Clock,
  CalendarDays,
  CalendarCheck2,
  LayoutGrid,
  BookOpenCheck,
  Megaphone,
  Power,
  Pencil,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Zap,
} from 'lucide-react';

Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

const PHP_BASE_URL = 'https://phronesispre-schoolers.kesug.com';
const MANAGE_API_URL = `${PHP_BASE_URL}/manage_web/manage_students.php?format=json`;

export default function AdminDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [csrfToken, setCsrfToken] = useState('');

  const [activeTab, setActiveTab] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('tab') === 'attendance-list' ? 'attendance-list' : 'roster';
  });

  const [studentSearch, setStudentSearch] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('q_student') || '';
  });
  const [debouncedStudentSearch, setDebouncedStudentSearch] = useState(studentSearch);
  const [isSearchingStudent, setIsSearchingStudent] = useState(false);

  const [attendanceSearch, setAttendanceSearch] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('q_attendance') || '';
  });
  const [debouncedAttendanceSearch, setDebouncedAttendanceSearch] = useState(attendanceSearch);
  const [isSearchingAttendance, setIsSearchingAttendance] = useState(false);

  const [showSuccessAlert, setShowSuccessAlert] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return Boolean(params.get('success'));
  });
  const [errorMsg, setErrorMsg] = useState('');

  const [stats, setStats] = useState({
    total_students: 0,
    present_today: 0,
    absent_today: 0,
    late_today: 0,
    attendance_logs_today: 0,
    unread_msg_count: 0,
  });

  const [tally, setTally] = useState({
    Present: 0,
    Absent: 0,
    Late: 0,
    Other: 0,
  });

  const [chartDataMap, setChartDataMap] = useState({});
  const [studentsRows, setStudentsRows] = useState([]);
  const [attendanceRows, setAttendanceRows] = useState([]);

  const chartCanvasRef = useRef(null);
  const chartInstanceRef = useRef(null);

  const fetchDashboardData = async () => {
    try {
      const res = await fetch(MANAGE_API_URL, {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        // PHP redirected us to an HTML page (e.g. /logout). Follow it.
        if (res.redirected && res.url) {
          window.location.href = res.url;
          return;
        }
        // Unauthorized HTML response — bail out without breaking state.
        return;
      }

      const data = await res.json();

      if (data && data.success) {
        if (data.csrf_token) {
          setCsrfToken(String(data.csrf_token));
        }
        setStats({
          total_students: Number(data.total_students ?? 0),
          present_today: Number(data.present_today ?? 0),
          absent_today: Number(data.absent_today ?? 0),
          late_today: Number(data.late_today ?? 0),
          attendance_logs_today: Number(data.attendance_logs_today ?? 0),
          unread_msg_count: Number(data.unread_msg_count ?? 0),
        });
        setTally({
          Present: Number(data.tally?.Present ?? 0),
          Absent: Number(data.tally?.Absent ?? 0),
          Late: Number(data.tally?.Late ?? 0),
          Other: Number(data.tally?.Other ?? 0),
        });
        setChartDataMap(data.chart_data && typeof data.chart_data === 'object' ? data.chart_data : {});
        setStudentsRows(Array.isArray(data.students_rows) ? data.students_rows : []);
        setAttendanceRows(Array.isArray(data.attendance_rows) ? data.attendance_rows : []);
      } else if (data && data.redirect) {
        // Prevent redirect loops: if PHP tells us to go to /admin-dashboard
        // and we're already there, just stay put and show the data we have.
        const target = String(data.redirect);
        const isAdminDashboard = target.includes('/admin-dashboard');
        if (isAdminDashboard) {
          // We're already on the SPA route — do nothing, let the page render.
          return;
        }
        window.location.href = target.startsWith('http')
          ? target
          : `${PHP_BASE_URL}/${target.replace(/^\/+/, '')}`;
      } else if (data && data.error) {
        setErrorMsg(String(data.error));
      }
    } catch {
      // Keep current state if unreachable
    } finally {
      setIsFadingOut(true);
      setTimeout(() => {
        setIsLoading(false);
      }, 300);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Debounced Student Live Search (150ms)
  useEffect(() => {
    setIsSearchingStudent(true);
    const timer = setTimeout(() => {
      setDebouncedStudentSearch(studentSearch);
      setIsSearchingStudent(false);
    }, 150);
    return () => clearTimeout(timer);
  }, [studentSearch]);

  // Debounced Attendance Live Search (150ms)
  useEffect(() => {
    setIsSearchingAttendance(true);
    const timer = setTimeout(() => {
      setDebouncedAttendanceSearch(attendanceSearch);
      setIsSearchingAttendance(false);
    }, 150);
    return () => clearTimeout(timer);
  }, [attendanceSearch]);

  // Escape key & resize sidebar handling
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && sidebarOpen) {
        setSidebarOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1024 && sidebarOpen) {
        setSidebarOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [sidebarOpen]);

  // Render Doughnut Chart
  useEffect(() => {
    const canvas = chartCanvasRef.current;
    if (!canvas) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
      chartInstanceRef.current = null;
    }

    const labels = Object.keys(chartDataMap || {});
    const values = Object.values(chartDataMap || {}).map((v) => Number(v) || 0);

    chartInstanceRef.current = new Chart(canvas.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels,
        datasets: [
          {
            data: values,
            backgroundColor: ['#0f7b5a', '#d9534f', '#e6a017', '#14b789', '#85b8a8'],
            hoverOffset: 12,
            borderWidth: 5,
            borderColor: '#ffffff',
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              usePointStyle: true,
              padding: 14,
              font: {
                family: "'Plus Jakarta Sans', sans-serif",
                size: 12,
                weight: '500',
              },
            },
          },
        },
        cutout: '72%',
      },
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [chartDataMap, isLoading]);

  const filteredStudents = useMemo(() => {
    const q = debouncedStudentSearch.toLowerCase().trim();
    if (!q) return studentsRows;
    return studentsRows.filter((r) => {
      const hay = `${r.first_name || ''} ${r.middle_initial || ''} ${r.last_name || ''} ${r.student_id || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [studentsRows, debouncedStudentSearch]);

  const filteredAttendance = useMemo(() => {
    const q = debouncedAttendanceSearch.toLowerCase().trim();
    if (!q) return attendanceRows;
    return attendanceRows.filter((r) => {
      const hay = `${r.first_name || ''} ${r.student_id || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [attendanceRows, debouncedAttendanceSearch]);

  const handleDeleteStudent = async (e, id) => {
    e.preventDefault();
    if (!window.confirm('Delete this student and all their data?')) return;
    setErrorMsg('');
    try {
      const res = await fetch(MANAGE_API_URL, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
        },
        body: JSON.stringify({
          action: 'delete_student',
          id,
          delete_student_id: id,
          csrf_token: csrfToken,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setShowSuccessAlert(true);
        await fetchDashboardData();
      } else {
        setErrorMsg(data.error || 'Failed to delete student.');
      }
    } catch {
      setErrorMsg('Error deleting student record.');
    }
  };

  const handleDeleteAttendance = async (e, id) => {
    e.preventDefault();
    if (!window.confirm('Delete log?')) return;
    setErrorMsg('');
    try {
      const res = await fetch(MANAGE_API_URL, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
        },
        body: JSON.stringify({
          action: 'delete_attendance',
          id,
          delete_attendance_id: id,
          csrf_token: csrfToken,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setShowSuccessAlert(true);
        await fetchDashboardData();
      } else {
        setErrorMsg(data.error || 'Failed to delete attendance log.');
      }
    } catch {
      setErrorMsg('Error deleting attendance record.');
    }
  };

  // FIXED: correctly handles all path shapes PHP may return
  const resolveStudentImg = (imgSrc) => {
    if (!imgSrc) return `${PHP_BASE_URL}/assets/no-photo.png`;

    const normalized = String(imgSrc).replace(/\\/g, '/');

    // Absolute URLs pass through
    if (normalized.startsWith('http')) return normalized;

    // Already-rooted paths (e.g. /attendance/manage_web/...)
    if (normalized.startsWith('/')) return `http://localhost${normalized}`;

    // PHP returns relative paths like "../assets/no-photo.png" or
    // "../edit_student/know_faces/x.jpg". These are relative to the
    // manage_web directory, so resolve them against PHP_BASE_URL/manage_web/
    const base = `${PHP_BASE_URL}/manage_web/`;
    try {
      return new URL(normalized, base).href;
    } catch {
      return `${PHP_BASE_URL}/assets/no-photo.png`;
    }
  };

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
            Loading Dashboard
          </div>
          <div className="mt-1.5 text-slate-400 text-xs">
            Preparing your data...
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
                alt=""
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
            className="text-[#0b5e42] bg-white font-bold shadow-[0_8px_20px_rgba(0,0,0,0.18),0_2px_4px_rgba(0,0,0,0.06)] px-5 py-3 mx-3.5 my-1 rounded-[20px] flex items-center gap-3.5 text-[0.92rem] no-underline transition-all"
          >
            <LayoutGrid className="w-[1.4rem] h-[1.15rem] text-[#0b5e42]" strokeWidth={2} />
            Dashboard
          </a>

          <a
            href="/manage-grades"
            onClick={() => setSidebarOpen(false)}
            className="text-white/75 hover:text-white hover:bg-white/10 hover:translate-x-1 px-5 py-3 mx-3.5 my-1 rounded-[20px] flex items-center gap-3.5 font-medium text-[0.92rem] no-underline transition-all"
          >
            <BookOpenCheck className="w-[1.4rem] h-[1.15rem] text-white/70" strokeWidth={2} />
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
            {stats.unread_msg_count > 0 && (
              <span className="rounded-full px-2 py-0.5 text-xs font-bold bg-[#d6336c] text-white">
                {stats.unread_msg_count}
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
                Overview
              </h3>
              <p className="text-slate-500 text-xs sm:text-sm mb-0">
                Welcome back, Administrator.
              </p>
            </div>
          </div>
        </div>

        {/* TOP STATS CARDS (5 cards, all numbers from DB) */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 xl:gap-[18px] mb-6 w-full">
          {/* 1. Total Students */}
          <div className="bg-white rounded-[18px] border border-[#e6ede9] px-4 py-4 sm:px-5 sm:py-[18px] flex items-center gap-3.5 shadow-[0_2px_10px_-4px_rgba(11,94,66,0.05)] hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-10px_rgba(11,94,66,0.12)] transition-all min-h-[82px] sm:min-h-[96px] min-w-0">
            <div className="w-12 h-12 sm:w-[54px] sm:h-[54px] rounded-[16px] bg-[#e3f5ed] text-[#0f7b5a] flex items-center justify-center shrink-0">
              <Users className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2} />
            </div>
            <div className="flex flex-col leading-tight min-w-0">
              <div className="text-[0.6rem] sm:text-[0.68rem] font-bold tracking-[0.06em] uppercase text-[#5b7a6d] mb-1 truncate">
                Total Students
              </div>
              <div className="text-2xl sm:text-[1.85rem] font-bold text-[#0b5e42] leading-none mb-0.5">
                {stats.total_students}
              </div>
              <div className="text-[0.7rem] sm:text-[0.8rem] text-[#8aa79b] font-medium truncate">
                Enrolled
              </div>
            </div>
          </div>

          {/* 2. Present Today */}
          <div className="bg-white rounded-[18px] border border-[#e6ede9] px-4 py-4 sm:px-5 sm:py-[18px] flex items-center gap-3.5 shadow-[0_2px_10px_-4px_rgba(11,94,66,0.05)] hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-10px_rgba(11,94,66,0.12)] transition-all min-h-[82px] sm:min-h-[96px] min-w-0">
            <div className="w-12 h-12 sm:w-[54px] sm:h-[54px] rounded-[16px] bg-[#fef0e0] text-[#e08a3c] flex items-center justify-center shrink-0">
              <UserCheck className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2} />
            </div>
            <div className="flex flex-col leading-tight min-w-0">
              <div className="text-[0.6rem] sm:text-[0.68rem] font-bold tracking-[0.06em] uppercase text-[#5b7a6d] mb-1 truncate">
                Present Today
              </div>
              <div className="text-2xl sm:text-[1.85rem] font-bold text-[#0b5e42] leading-none mb-0.5">
                {stats.present_today}
              </div>
              <div className="text-[0.7rem] sm:text-[0.8rem] text-[#8aa79b] font-medium truncate">
                Students
              </div>
            </div>
          </div>

          {/* 3. Absent Today */}
          <div className="bg-white rounded-[18px] border border-[#e6ede9] px-4 py-4 sm:px-5 sm:py-[18px] flex items-center gap-3.5 shadow-[0_2px_10px_-4px_rgba(11,94,66,0.05)] hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-10px_rgba(11,94,66,0.12)] transition-all min-h-[82px] sm:min-h-[96px] min-w-0">
            <div className="w-12 h-12 sm:w-[54px] sm:h-[54px] rounded-[16px] bg-[#e3f0fb] text-[#3c8bd4] flex items-center justify-center shrink-0">
              <UserMinus className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2} />
            </div>
            <div className="flex flex-col leading-tight min-w-0">
              <div className="text-[0.6rem] sm:text-[0.68rem] font-bold tracking-[0.06em] uppercase text-[#5b7a6d] mb-1 truncate">
                Absent Today
              </div>
              <div className="text-2xl sm:text-[1.85rem] font-bold text-[#0b5e42] leading-none mb-0.5">
                {stats.absent_today}
              </div>
              <div className="text-[0.7rem] sm:text-[0.8rem] text-[#8aa79b] font-medium truncate">
                Students
              </div>
            </div>
          </div>

          {/* 4. Late Today */}
          <div className="bg-white rounded-[18px] border border-[#e6ede9] px-4 py-4 sm:px-5 sm:py-[18px] flex items-center gap-3.5 shadow-[0_2px_10px_-4px_rgba(11,94,66,0.05)] hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-10px_rgba(11,94,66,0.12)] transition-all min-h-[82px] sm:min-h-[96px] min-w-0">
            <div className="w-12 h-12 sm:w-[54px] sm:h-[54px] rounded-[16px] bg-[#e3f0fb] text-[#3c8bd4] flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2} />
            </div>
            <div className="flex flex-col leading-tight min-w-0">
              <div className="text-[0.6rem] sm:text-[0.68rem] font-bold tracking-[0.06em] uppercase text-[#5b7a6d] mb-1 truncate">
                Late Today
              </div>
              <div className="text-2xl sm:text-[1.85rem] font-bold text-[#0b5e42] leading-none mb-0.5">
                {stats.late_today}
              </div>
              <div className="text-[0.7rem] sm:text-[0.8rem] text-[#8aa79b] font-medium truncate">
                Students
              </div>
            </div>
          </div>

          {/* 5. Attendance Logs */}
          <div className="col-span-2 lg:col-span-1 bg-white rounded-[18px] border border-[#e6ede9] px-4 py-4 sm:px-5 sm:py-[18px] flex items-center gap-3.5 shadow-[0_2px_10px_-4px_rgba(11,94,66,0.05)] hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-10px_rgba(11,94,66,0.12)] transition-all min-h-[82px] sm:min-h-[96px] min-w-0">
            <div className="w-12 h-12 sm:w-[54px] sm:h-[54px] rounded-[16px] bg-[#f0e6fb] text-[#8b5cf6] flex items-center justify-center shrink-0">
              <CalendarCheck2 className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2} />
            </div>
            <div className="flex flex-col leading-tight min-w-0">
              <div className="text-[0.6rem] sm:text-[0.68rem] font-bold tracking-[0.06em] uppercase text-[#5b7a6d] mb-1 truncate">
                Attendance Logs
              </div>
              <div className="text-2xl sm:text-[1.85rem] font-bold text-[#0b5e42] leading-none mb-0.5">
                {stats.attendance_logs_today}
              </div>
              <div className="text-[0.7rem] sm:text-[0.8rem] text-[#8aa79b] font-medium truncate">
                Records
              </div>
            </div>
          </div>
        </div>

        {/* Success Alert */}
        {showSuccessAlert && (
          <div
            role="alert"
            className="bg-[#ddf3ea] text-[#0b5e42] rounded-2xl p-4 mb-6 shadow-xs flex items-center justify-between gap-3"
          >
            <div className="flex items-center">
              <CheckCircle2 className="me-3 w-6 h-6 text-[#0f7b5a] shrink-0" strokeWidth={2.2} />
              <div>
                <strong>Action Successful!</strong> The record has been updated
                in the cloud database.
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

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Roster & Attendance Log Card */}
          <div className="xl:col-span-8">
            <div className="bg-white rounded-[20px] sm:rounded-[28px] border border-[#d0e6dd] shadow-[0_12px_30px_-8px_rgba(11,94,66,0.06)] p-3 sm:p-6 md:p-8 mb-8 transition-all">
              {/* Pills Tabs */}
              <ul
                id="adminTabs"
                role="tablist"
                className="grid grid-cols-2 gap-2 mb-6 p-1 rounded-full bg-[#ebf7f1] list-none"
              >
                <li role="presentation" className="text-center">
                  <button
                    type="button"
                    id="roster-tab"
                    onClick={() => setActiveTab('roster')}
                    className={`w-full py-2 px-3 rounded-full font-semibold text-xs sm:text-sm transition-all cursor-pointer border-0 inline-flex items-center justify-center gap-2 ${
                      activeTab === 'roster'
                        ? 'bg-[#0f7b5a] text-white shadow-[0_4px_12px_rgba(11,94,66,0.2)]'
                        : 'text-[#2b5a47] hover:bg-[#e6f5ef] bg-transparent'
                    }`}
                  >
                    <Users className="w-4 h-4" strokeWidth={2.2} />
                    Student Roster
                  </button>
                </li>
                <li role="presentation" className="text-center">
                  <button
                    type="button"
                    id="attendance-list-tab"
                    onClick={() => setActiveTab('attendance-list')}
                    className={`w-full py-2 px-3 rounded-full font-semibold text-xs sm:text-sm transition-all cursor-pointer border-0 inline-flex items-center justify-center gap-2 ${
                      activeTab === 'attendance-list'
                        ? 'bg-[#0f7b5a] text-white shadow-[0_4px_12px_rgba(11,94,66,0.2)]'
                        : 'text-[#2b5a47] hover:bg-[#e6f5ef] bg-transparent'
                    }`}
                  >
                    <Clock className="w-4 h-4" strokeWidth={2.2} />
                    Attendance Log
                  </button>
                </li>
              </ul>

              {/* Roster Tab */}
              {activeTab === 'roster' && (
                <div id="roster" role="tabpanel">
                  <div className="relative mb-6">
                    <Search
                      aria-hidden="true"
                      className="absolute left-[18px] top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#0f7b5a] z-[1] pointer-events-none"
                      strokeWidth={2.2}
                    />
                    <input
                      id="liveStudentSearch"
                      type="search"
                      placeholder="Search by name or student ID..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      aria-label="Search students"
                      autoComplete="off"
                      className={`w-full pl-[48px] pr-4 rounded-[60px] border h-[44px] sm:h-[52px] bg-white text-sm focus:outline-none focus:border-[#14b789] focus:ring-4 focus:ring-[#14b789]/15 transition-all ${
                        isSearchingStudent
                          ? 'border-[#14b789] bg-[#fafffd]'
                          : 'border-[#d0e6dd]'
                      }`}
                    />
                    {debouncedStudentSearch.trim() !== '' && (
                      <div
                        id="studentSearchIndicator"
                        className="text-[0.7rem] text-[#0f7b5a] font-semibold mt-1.5 pl-[18px]"
                      >
                        Showing {filteredStudents.length} of {studentsRows.length}{' '}
                        students
                      </div>
                    )}
                  </div>

                  <div className="max-h-[480px] overflow-y-auto overflow-x-auto rounded-2xl border border-[#d0e6dd] bg-white scroll-smooth">
                    <table
                      id="studentRosterTable"
                      className="w-full text-left border-collapse align-middle"
                    >
                      <thead>
                        <tr>
                          <th className="sticky top-0 z-[5] bg-[#e6f5ef] text-[#0b5e42] text-[0.7rem] tracking-[0.06em] uppercase border-b border-[#d0e6dd] px-3.5 py-4 shadow-[0_2px_0_#d0e6dd]">
                            Student
                          </th>
                          <th className="sticky top-0 z-[5] bg-[#e6f5ef] text-[#0b5e42] text-[0.7rem] tracking-[0.06em] uppercase border-b border-[#d0e6dd] px-3.5 py-4 shadow-[0_2px_0_#d0e6dd]">
                            ID Number
                          </th>
                          <th className="sticky top-0 z-[5] bg-[#e6f5ef] text-[#0b5e42] text-[0.7rem] tracking-[0.06em] uppercase border-b border-[#d0e6dd] px-3.5 py-4 text-right shadow-[0_2px_0_#d0e6dd]">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody
                        id="studentRosterBody"
                        className="divide-y divide-slate-100"
                      >
                        {filteredStudents.length === 0 ? (
                          <tr>
                            <td
                              colSpan={3}
                              className="text-center py-8 px-4 text-[#8aa79b] font-medium"
                            >
                              <Search className="inline-block mr-2 w-4 h-4" strokeWidth={2.2} />
                              No matching students found
                            </td>
                          </tr>
                        ) : (
                          filteredStudents.map((r) => (
                            <tr
                              key={r.id}
                              className="hover:bg-[#f4fcf9] transition-colors"
                            >
                              <td className="px-3.5 py-3.5 align-middle">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={resolveStudentImg(r.img_src)}
                                    alt={`Photo of ${r.first_name}`}
                                    loading="lazy"
                                    onError={(e) => {
                                      e.currentTarget.onerror = null;
                                      e.currentTarget.src = `${PHP_BASE_URL}/assets/no-photo.png`;
                                    }}
                                    className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-[16px] border-2 border-white shadow-[0_4px_8px_rgba(11,94,66,0.08)] shrink-0"
                                  />
                                  <div>
                                    <div className="font-bold text-slate-900 text-sm">
                                      {r.first_name} {r.middle_initial}{' '}
                                      {r.last_name}
                                    </div>
                                    <small className="text-slate-500 text-xs">
                                      {r.course_program || 'Basic Education'}
                                    </small>
                                  </div>
                                </div>
                              </td>
                              <td className="px-3.5 py-3.5 align-middle">
                                <span className="inline-block bg-white text-slate-900 border border-[#d0e6dd] px-3 py-1.5 rounded-2xl text-xs font-medium">
                                  {r.student_id}
                                </span>
                              </td>
                              <td className="px-3.5 py-3.5 text-right align-middle">
                                <div className="inline-flex shadow-xs rounded-2xl overflow-hidden border border-[#d0e6dd]">
                                  <a
                                    href={`/edit-student?id=${r.id}`}
                                    aria-label="Edit student"
                                    className="px-2.5 py-1.5 text-xs bg-white hover:bg-[#f4fcf9] text-[#0f7b5a] border-r border-[#d0e6dd] transition-colors inline-flex items-center"
                                  >
                                    <Pencil className="w-3.5 h-3.5" strokeWidth={2.2} />
                                  </a>
                                  <form
                                    onSubmit={(e) => handleDeleteStudent(e, r.id)}
                                    className="inline"
                                  >
                                    <button
                                      type="submit"
                                      aria-label="Delete student"
                                      className="px-2.5 py-1.5 text-xs bg-white hover:bg-red-50 text-[#b33c4a] border-0 cursor-pointer transition-colors inline-flex items-center"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" strokeWidth={2.2} />
                                    </button>
                                  </form>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Attendance Log Tab */}
              {activeTab === 'attendance-list' && (
                <div id="attendance-list" role="tabpanel">
                  <div className="relative mb-6">
                    <Search
                      aria-hidden="true"
                      className="absolute left-[18px] top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#0f7b5a] z-[1] pointer-events-none"
                      strokeWidth={2.2}
                    />
                    <input
                      id="liveAttendanceSearch"
                      type="search"
                      placeholder="Search attendance history..."
                      value={attendanceSearch}
                      onChange={(e) => setAttendanceSearch(e.target.value)}
                      aria-label="Search attendance"
                      autoComplete="off"
                      className={`w-full pl-[48px] pr-4 rounded-[60px] border h-[44px] sm:h-[52px] bg-white text-sm focus:outline-none focus:border-[#14b789] focus:ring-4 focus:ring-[#14b789]/15 transition-all ${
                        isSearchingAttendance
                          ? 'border-[#14b789] bg-[#fafffd]'
                          : 'border-[#d0e6dd]'
                      }`}
                    />
                    {debouncedAttendanceSearch.trim() !== '' && (
                      <div
                        id="attendanceSearchIndicator"
                        className="text-[0.7rem] text-[#0f7b5a] font-semibold mt-1.5 pl-[18px]"
                      >
                        Showing {filteredAttendance.length} of{' '}
                        {attendanceRows.length} records
                      </div>
                    )}
                  </div>

                  <div className="max-h-[480px] overflow-y-auto overflow-x-auto rounded-2xl border border-[#d0e6dd] bg-white scroll-smooth">
                    <table
                      id="attendanceLogTable"
                      className="w-full text-left border-collapse align-middle text-sm"
                    >
                      <thead>
                        <tr>
                          <th className="sticky top-0 z-[5] bg-[#e6f5ef] text-[#0b5e42] text-[0.7rem] tracking-[0.06em] uppercase border-b border-[#d0e6dd] px-3.5 py-4 shadow-[0_2px_0_#d0e6dd]">
                            Student
                          </th>
                          <th className="sticky top-0 z-[5] bg-[#e6f5ef] text-[#0b5e42] text-[0.7rem] tracking-[0.06em] uppercase border-b border-[#d0e6dd] px-3.5 py-4 shadow-[0_2px_0_#d0e6dd]">
                            Date
                          </th>
                          <th className="sticky top-0 z-[5] bg-[#e6f5ef] text-[#0b5e42] text-[0.7rem] tracking-[0.06em] uppercase border-b border-[#d0e6dd] px-3.5 py-4 shadow-[0_2px_0_#d0e6dd]">
                            Timeline
                          </th>
                          <th className="sticky top-0 z-[5] bg-[#e6f5ef] text-[#0b5e42] text-[0.7rem] tracking-[0.06em] uppercase border-b border-[#d0e6dd] px-3.5 py-4 text-right shadow-[0_2px_0_#d0e6dd]" />
                        </tr>
                      </thead>
                      <tbody
                        id="attendanceLogBody"
                        className="divide-y divide-slate-100"
                      >
                        {filteredAttendance.length === 0 ? (
                          <tr>
                            <td
                              colSpan={4}
                              className="text-center py-8 px-4 text-[#8aa79b] font-medium"
                            >
                              <Search className="inline-block mr-2 w-4 h-4" strokeWidth={2.2} />
                              No matching attendance records found
                            </td>
                          </tr>
                        ) : (
                          filteredAttendance.map((r) => (
                            <tr
                              key={r.id}
                              className="hover:bg-[#f4fcf9] transition-colors"
                            >
                              <td className="px-3.5 py-3 align-middle">
                                <div className="font-bold text-slate-900">
                                  {r.first_name}
                                </div>
                                <small className="text-slate-500 text-xs">
                                  {r.student_id}
                                </small>
                              </td>
                              <td className="px-3.5 py-3 align-middle">
                                <span className="bg-[#e6f5ef] text-[#0b5e42] font-semibold px-4 py-1.5 rounded-[40px] text-xs inline-block">
                                  {r.formatted_date}
                                </span>
                              </td>
                              <td className="px-3.5 py-3 align-middle">
                                <small className="font-medium text-[#0f7b5a] inline-flex items-center">
                                  <ArrowRight className="w-3.5 h-3.5 mr-0.5" strokeWidth={2.2} />
                                  {r.formatted_in}
                                </small>
                                <small className="text-slate-500 ml-2 inline-flex items-center">
                                  <ArrowLeft className="w-3.5 h-3.5 mr-0.5" strokeWidth={2.2} />
                                  {r.formatted_out}
                                </small>
                              </td>
                              <td className="px-3.5 py-3 text-right align-middle">
                                <form
                                  onSubmit={(e) => handleDeleteAttendance(e, r.id)}
                                  className="inline"
                                >
                                  <button
                                    type="submit"
                                    aria-label="Delete attendance record"
                                    className="text-[#b33c4a] hover:text-red-700 bg-transparent border-0 p-0 ml-2 cursor-pointer transition-colors inline-flex items-center"
                                  >
                                    <XCircle className="w-4 h-4" strokeWidth={2.2} />
                                  </button>
                                </form>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Daily Insight Card */}
          <div className="xl:col-span-4">
            <div className="bg-white rounded-[20px] sm:rounded-[28px] border border-[#d0e6dd] shadow-[0_12px_30px_-8px_rgba(11,94,66,0.06)] p-4 sm:p-6 md:p-8 mb-8 transition-all">
              <h5 className="font-bold mb-6 text-[#0b5e42] text-lg">
                Daily Insight
              </h5>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="p-3 sm:p-4 rounded-2xl bg-[#e3f5ed] border border-[#14b789] text-center hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(11,94,66,0.08)] transition-all">
                  <div className="font-bold text-2xl sm:text-4xl text-[#0b5e42]">
                    {tally.Present}
                  </div>
                  <div className="text-xs uppercase font-bold text-[#0f7b5a] mt-1">
                    Present
                  </div>
                </div>

                <div className="p-3 sm:p-4 rounded-2xl bg-[#fce8e8] border border-[#f5baba] text-center hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(11,94,66,0.08)] transition-all">
                  <div className="font-bold text-2xl sm:text-4xl text-[#a13d3d]">
                    {tally.Absent}
                  </div>
                  <div className="text-xs uppercase font-bold text-[#a13d3d] mt-1">
                    Absent
                  </div>
                </div>
              </div>

              <div className="relative h-[200px] sm:h-[260px]">
                <canvas ref={chartCanvasRef} id="dailyAttendanceChart" />
              </div>

              <div className="mt-6 p-3.5 rounded-2xl bg-[#e6f5ef] border border-[#c4dfd3]">
                <div className="flex items-start gap-2">
                  <Zap
                    aria-hidden="true"
                    className="w-4 h-4 text-[#0f7b5a] shrink-0 mt-0.5"
                    strokeWidth={2.2}
                  />
                  <p className="text-xs mb-0 text-[#1e4f3c]">
                    Live sync active. Updates reflect immediately after biometric
                    or manual scan.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
