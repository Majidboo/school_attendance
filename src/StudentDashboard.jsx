// === FILE: src/StudentDashboard.jsx ===
import { useState, useEffect, useRef } from 'react';
import {
  Chart,
  DoughnutController,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';

Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

const PHP_BASE_URL = 'https://phronesispre-schoolers.kesug.com';
const DASHBOARD_API_URL = `${PHP_BASE_URL}/login_logout/student_dashboard.php?format=json`;

export default function StudentDashboard() {
  const [studentName, setStudentName] = useState('Student');
  const [course, setCourse] = useState('Academic Portal');
  const [imgSrc, setImgSrc] = useState(`${PHP_BASE_URL}/assets/no-photo.png`);
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const [statusCounts, setStatusCounts] = useState({
    PRESENT: 0,
    LATE: 0,
    ABSENT: 0,
  });
  const [attendanceRows, setAttendanceRows] = useState([]);
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [alertBanner, setAlertBanner] = useState(null);

  const chartCanvasRef = useRef(null);
  const chartInstanceRef = useRef(null);

  const showAlert = (msg, type = 'success') => {
    setAlertBanner({ message: msg, type });
  };

  useEffect(() => {
    fetch(DASHBOARD_API_URL, {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    })
      .then((res) => {
        if (res.redirected) {
          window.location.href = res.url;
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!data) return;
        if (data.success) {
          setStudentName(data.student_name ?? 'Student');
          setCourse(data.course ?? 'Academic Portal');
          if (data.img_src) {
            const normalizedImg = String(data.img_src).replace(/\\/g, '/');
            const resolvedImg =
              normalizedImg.startsWith('http') || normalizedImg.startsWith('/')
                ? normalizedImg
                : `${PHP_BASE_URL}/login_logout/${normalizedImg}`;
            setImgSrc(resolvedImg);
          }
          setUnreadAlerts(Number(data.unread_alerts ?? 0));
          setStatusCounts({
            PRESENT: Number(data.status_counts?.PRESENT ?? 0),
            LATE: Number(data.status_counts?.LATE ?? 0),
            ABSENT: Number(data.status_counts?.ABSENT ?? 0),
          });
          setAttendanceRows(Array.isArray(data.attendance_rows) ? data.attendance_rows : []);
        } else if (data.redirect) {
          window.location.href = `${PHP_BASE_URL}/${data.redirect}`;
        }
      })
      .catch(() => {
        showAlert('Unable to load student dashboard data.', 'danger');
      });
  }, []);

  useEffect(() => {
    const canvas = chartCanvasRef.current;
    if (!canvas) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const labels = Object.keys(statusCounts);
    const values = Object.values(statusCounts);

    chartInstanceRef.current = new Chart(canvas.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels,
        datasets: [
          {
            data: values,
            backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
            borderWidth: 0,
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        animation: {
          animateScale: true,
          animateRotate: true,
          duration: 1200,
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: { usePointStyle: true, padding: 20 },
          },
        },
        cutout: '70%',
      },
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }
    };
  }, [statusCounts]);

  const handleSendQuery = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    setIsSending(true);
    const formData = new FormData();
    formData.append('message', message);

    try {
      const res = await fetch(`${PHP_BASE_URL}/admin/send_admin_query.php`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const data = await res.json();
      showAlert(data.message, data.status === 'success' ? 'success' : 'danger');
      if (data.status === 'success') {
        setMessage('');
      }
    } catch {
      showAlert('Connection error', 'danger');
    } finally {
      setIsSending(false);
    }
  };

  const getBadgeClasses = (displayStatus) => {
    if (displayStatus === 'Late') return 'bg-amber-400 text-slate-900';
    if (displayStatus === 'Absent') return 'bg-red-500 text-white';
    return 'bg-emerald-500 text-white';
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-24 text-slate-800">
      {/* Top Floating Alert */}
      {alertBanner && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[2000] w-[90%] max-w-lg">
          <div
            role="alert"
            className={`flex items-center justify-between px-4 py-3 rounded-full shadow-lg text-sm font-medium ${
              alertBanner.type === 'success'
                ? 'bg-emerald-600 text-white'
                : 'bg-red-600 text-white'
            }`}
          >
            <span>{alertBanner.message}</span>
            <button
              type="button"
              onClick={() => setAlertBanner(null)}
              aria-label="Close"
              className="ml-3 text-white/85 hover:text-white font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Emerald User Header */}
      <header className="bg-gradient-to-br from-emerald-800 to-emerald-500 text-white rounded-b-[25px] py-8 px-4 shadow-sm mb-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center">
            <img
              src={imgSrc}
              alt="Student"
              className="w-[65px] h-[65px] rounded-full object-cover border-[3px] border-white/30 hover:scale-105 hover:border-white/80 transition-all duration-300 mr-3.5 shadow-sm"
            />
            <div>
              <h5 className="text-lg font-bold leading-tight mb-0.5">{studentName}</h5>
              <small className="text-xs opacity-75 block">{course}</small>
            </div>
          </div>

          {/* Updated logout link to login_logout directory */}
          <a
            href={`${PHP_BASE_URL}/login_logout/lagout.php`}
            className="text-white/75 hover:text-white text-2xl transition-opacity inline-flex items-center justify-center"
            title="Logout"
            aria-label="Logout"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
            </svg>
          </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 space-y-6">
        {/* Summary Stat Cards */}
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-white rounded-[18px] p-3 shadow-sm hover:-translate-y-0.5 active:scale-95 transition-all">
            <span className="text-emerald-500 font-bold text-3xl block">
              {statusCounts.PRESENT}
            </span>
            <small className="text-slate-500 text-xs">Present</small>
          </div>

          <div className="bg-white rounded-[18px] p-3 shadow-sm hover:-translate-y-0.5 active:scale-95 transition-all">
            <span className="text-amber-500 font-bold text-3xl block">
              {statusCounts.LATE}
            </span>
            <small className="text-slate-500 text-xs">Late</small>
          </div>

          <div className="bg-white rounded-[18px] p-3 shadow-sm hover:-translate-y-0.5 active:scale-95 transition-all">
            <span className="text-red-500 font-bold text-3xl block">
              {statusCounts.ABSENT}
            </span>
            <small className="text-slate-500 text-xs">Absent</small>
          </div>
        </div>

        {/* Attendance Distribution Doughnut Chart */}
        <section className="bg-white rounded-[20px] p-5 shadow-md hover:shadow-lg transition-shadow">
          <h6 className="font-bold text-slate-500 text-sm mb-3 flex items-center">
            <svg className="w-4 h-4 mr-2 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
            </svg>
            Attendance Distribution
          </h6>
          <div className="max-w-md mx-auto">
            <canvas ref={chartCanvasRef} height="200" />
          </div>
        </section>

        {/* Detailed Attendance Logs */}
        <section className="bg-white rounded-[20px] p-5 shadow-md hover:shadow-lg transition-shadow">
          <h6 className="font-bold text-slate-500 text-sm mb-3 flex items-center">
            <svg className="w-4 h-4 mr-2 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM3.75 12h.007v.008H3.75V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm-.375 5.25h.007v.008H3.75v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
            Detailed Attendance Logs
          </h6>
          <div className="max-h-[300px] overflow-y-auto space-y-2.5 pr-1">
            {attendanceRows.length === 0 ? (
              <p className="text-slate-400 text-center py-4 text-xs my-0">
                No attendance records found.
              </p>
            ) : (
              attendanceRows.map((row, idx) => (
                <div
                  key={row.id ?? idx}
                  className="bg-white p-3 rounded-[14px] border border-slate-100 hover:border-slate-300 hover:translate-x-1 shadow-2xs transition-all"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <div className="col-span-2 text-right">
                      <span
                        className={`inline-block text-xs font-semibold px-3 py-0.5 rounded-full ${getBadgeClasses(
                          row.status
                        )}`}
                      >
                        {row.status}
                      </span>
                    </div>

                    <div>
                      <div className="text-[11px] text-slate-400 uppercase font-semibold mb-0.5">
                        Student ID
                      </div>
                      <div className="text-[13px] text-slate-700 font-medium">
                        {row.student_id}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] text-slate-400 uppercase font-semibold mb-0.5">
                        Student Full Name
                      </div>
                      <div className="text-[13px] text-slate-700 font-medium truncate">
                        {row.last_name}, {row.first_name} {row.middle_initial}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] text-slate-400 uppercase font-semibold mb-0.5">
                        Time In
                      </div>
                      <div className="text-xs text-slate-700 font-medium">
                        {row.time_in}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] text-slate-400 uppercase font-semibold mb-0.5">
                        Time Out
                      </div>
                      <div className="text-xs text-slate-700 font-medium">
                        {row.time_out}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Action Button & Send Note to Admin Card */}
        <div className="grid gap-3">
          <a
            href={`${PHP_BASE_URL}/student_attendance/view_grades.php`}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-[12px] py-3.5 px-5 text-center shadow-sm hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
            </svg>
            <span>View Academic Grades</span>
          </a>

          <div className="bg-white rounded-2xl p-5 shadow-sm mt-1">
            <h6 className="font-bold text-slate-800 text-sm mb-3 flex items-center">
              <svg className="w-4 h-4 mr-2 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
              </svg>
              Send Note to Admin
            </h6>
            <form onSubmit={handleSendQuery}>
              <textarea
                className="w-full bg-slate-100 rounded-xl p-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 mb-2.5"
                name="message"
                rows="2"
                placeholder="Ask about attendance or schedules..."
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <button
                type="submit"
                disabled={isSending}
                className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-semibold rounded-[12px] py-2.5 px-5 text-sm transition-all cursor-pointer"
              >
                {isSending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </main>

      {/* Fixed Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 flex justify-around py-2.5 z-[1000]">
        <a
          href="/student-dashboard"
          className="relative text-center text-emerald-500 font-bold text-xs hover:-translate-y-0.5 transition-transform flex flex-col items-center"
        >
          <svg className="w-5 h-5 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
          Dashboard
        </a>

        <a
          href={`${PHP_BASE_URL}/student_attendance/view_grades.php`}
          className="relative text-center text-slate-500 hover:text-emerald-500 hover:-translate-y-0.5 text-xs transition-all flex flex-col items-center"
        >
          <svg className="w-5 h-5 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Grades
        </a>

        <a
          href={`${PHP_BASE_URL}/admin/alerts.php`}
          className="relative text-center text-slate-500 hover:text-emerald-500 hover:-translate-y-0.5 text-xs transition-all flex flex-col items-center"
        >
          <svg className="w-5 h-5 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
          </svg>
          Announcements
          {unreadAlerts > 0 && (
            <span className="absolute -top-0.5 right-2 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full border-2 border-white animate-pulse">
              {unreadAlerts}
            </span>
          )}
        </a>

        <a
          href={`${PHP_BASE_URL}/login_logout/lagout.php`}
          className="relative text-center text-slate-500 hover:text-emerald-500 hover:-translate-y-0.5 text-xs transition-all flex flex-col items-center"
        >
          <svg className="w-5 h-5 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
          </svg>
          Logout
        </a>
      </nav>
    </div>
  );
}
