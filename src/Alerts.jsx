// === FILE: src/Alerts.jsx ===
import { useState, useEffect } from 'react';

const PHP_BASE_URL = 'https://phronesispre-schoolers.kesug.com';
const ALERTS_API_URL = `${PHP_BASE_URL}/admin/alerts.php?format=json`;

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [ratings, setRatings] = useState({});
  const [toasts, setToasts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const showInAppNotification = (title, message) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, title, message, visible: false }]);

    setTimeout(() => {
      setToasts((prev) =>
        prev.map((t) => (t.id === id ? { ...t, visible: true } : t))
      );
    }, 10);

    setTimeout(() => {
      setToasts((prev) =>
        prev.map((t) => (t.id === id ? { ...t, visible: false } : t))
      );
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 300);
    }, 4000);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    fetch(ALERTS_API_URL, {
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
          setAlerts(Array.isArray(data.alerts) ? data.alerts : []);
        } else if (data.redirect) {
          window.location.href = `${PHP_BASE_URL}/${data.redirect}`;
        }
      })
      .catch(() => {
        // Keep empty list if unreachable
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const handleRate = (alertId, ratingValue) => {
    setRatings((prev) => ({
      ...prev,
      [alertId]: ratingValue,
    }));
    showInAppNotification(
      'Rating Submitted',
      `Thank you! You rated response #${alertId} with ${ratingValue} stars.`
    );
  };

  return (
    <div className="min-h-screen bg-[#f4f6f8] text-[#2c3e50] font-sans pb-24">
      {/* Toast Notification Container */}
      <div
        id="toast-container"
        className="fixed top-4 right-4 left-4 md:left-auto md:w-96 z-50 flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`transform transition-all duration-300 ease-out bg-white/95 backdrop-blur-sm border-l-4 border-[#066b50] rounded-r-lg shadow-xl p-4 pointer-events-auto flex gap-3 items-start ${
              toast.visible
                ? 'translate-y-0 opacity-100'
                : '-translate-y-5 opacity-0'
            }`}
          >
            <div className="bg-[#ecfdf5] text-[#066b50] rounded-full p-1.5 shrink-0">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
              </svg>
            </div>
            <div className="flex-1">
              <h6 className="text-sm font-semibold text-gray-900">
                {toast.title}
              </h6>
              <p className="text-xs text-gray-600 mt-0.5">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Close notification"
              className="text-gray-400 hover:text-gray-600 focus:outline-none text-xs ml-1 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Top Bar Header */}
      <header className="bg-white py-4 px-4 border-b border-gray-200 mb-3 shadow-sm">
        <div className="max-w-md mx-auto flex items-center">
          <a
            href="/"
            aria-label="Back to home"
            className="text-gray-500 hover:text-gray-700 hover:-translate-x-0.5 text-xl mr-3 transition-all inline-flex items-center justify-center"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
          </a>
          <h5 className="text-lg font-bold">Admin Notifications</h5>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-4">
        {!isLoading && alerts.length === 0 ? (
          <div className="text-center py-12">
            <svg className="w-12 h-12 text-gray-300 mb-3 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.143 17.082a24.248 24.248 0 003.844.148m-3.844-.148a23.856 23.856 0 01-5.455-1.31 8.964 8.964 0 002.3-5.542m3.155 6.852a3 3 0 005.667 1.97m1.965-2.277L21 21m-4.225-4.225a8.967 8.967 0 01-1.918-5.775v-.7A6 6 0 006.66 7.06m10.115 9.715L6.66 7.06m0 0L3 3.4" />
            </svg>
            <p className="text-gray-500">No messages or alerts yet.</p>
          </div>
        ) : (
          <>
            {alerts.length > 0 && (
              <div className="text-sm text-gray-500 font-medium my-4 ml-1">
                Newest Notifications
              </div>
            )}

            {alerts.map((row, index) => {
              const cardId = row.id ?? row.item_id ?? index;
              const currentRating = ratings[cardId] || 0;

              return (
                <div key={cardId}>
                  {index === 2 && (
                    <div className="text-sm text-gray-500 font-medium my-5 ml-1">
                      Earlier Notifications
                    </div>
                  )}

                  <div
                    data-id={cardId}
                    className="group relative bg-white rounded-lg shadow-sm hover:shadow-xl hover:-translate-y-0.5 hover:border-emerald-500/30 p-5 mb-3 border border-gray-100 overflow-hidden transition-all duration-200"
                  >
                    {/* Top-Left Star Ribbon Corner */}
                    <div className="pointer-events-none absolute top-0 left-0 w-0 h-0 border-t-[28px] border-t-[#066b50] group-hover:border-t-[#10b981] border-r-[28px] border-r-transparent transition-colors duration-200" />
                    <span className="pointer-events-none absolute -top-[1px] left-1 text-white text-[10px]">
                      ★
                    </span>

                    {/* Target Role Badge Header (For Announcements) */}
                    {row.alert_type === 'global' && (
                      <div className="flex items-center justify-between text-xs mb-2 pl-2 border-b border-gray-50 pb-2">
                        <span className="text-[0.7rem] uppercase font-bold tracking-wider text-gray-400">
                          Target: {row.target_role || 'ALL'}
                        </span>
                      </div>
                    )}

                    {/* Title / User Remark Section */}
                    <div className="text-[0.95rem] text-[#2c3e50] leading-relaxed mb-4 break-words pl-2">
                      {row.user_remark}
                    </div>

                    {/* Content / Admin Response Box + Star Rating */}
                    {row.display_content ? (
                      <>
                        <div className="bg-slate-50 border-l-4 border-[#10b981] rounded p-3 mb-3 text-sm transition-all duration-200 hover:bg-emerald-50/30">
                          <div className="text-[0.75rem] uppercase font-bold text-[#10b981] mb-1">
                            {row.alert_type === 'global'
                              ? 'Global Announcement'
                              : 'Admin Response'}
                          </div>
                          <div className="text-gray-800">{row.display_content}</div>
                        </div>

                        <div className="flex justify-start my-3">
                          <div
                            data-alert-id={cardId}
                            className="bg-[#f7ede2] hover:scale-[1.02] px-4 py-1.5 rounded-full inline-flex gap-2 shadow-xs transition-transform duration-200"
                          >
                            {[1, 2, 3, 4, 5].map((starVal) => {
                              const isActive = starVal <= currentRating;
                              return (
                                <button
                                  key={starVal}
                                  type="button"
                                  data-value={starVal}
                                  onClick={() => handleRate(cardId, starVal)}
                                  aria-label={`Rate ${starVal} stars`}
                                  className="bg-transparent border-0 p-0 cursor-pointer focus:outline-none"
                                >
                                  <svg
                                    className={`w-5 h-5 hover:scale-125 transition-all duration-150 ${
                                      isActive
                                        ? 'text-[#f4b41a]'
                                        : 'text-[#d8c2bc] hover:text-[#f4b41a]'
                                    }`}
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                                  </svg>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="bg-gray-50 rounded text-center py-2 mb-3">
                        <small className="text-gray-400 italic inline-flex items-center justify-center gap-1.5">
                          <svg className="w-3.5 h-3.5 animate-spin text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Waiting for admin response...</span>
                        </small>
                      </div>
                    )}

                    {/* Footer Metadata */}
                    <div className="flex justify-between items-center text-xs text-[#95a5a6] border-t border-gray-50 pt-3 mt-1">
                      <div>{row.formatted_date}</div>
                      <div className="flex items-center gap-1 hover:text-emerald-600 transition-colors duration-200">
                        <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32m.009-.01l-.01.01m5.699-9.941l-7.81 7.81a1.5 1.5 0 002.112 2.13" />
                        </svg>
                        <span>{row.alert_status}.jpg</span>
                      </div>
                      <div>System Admin</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </main>

      {/* Fixed Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around py-2.5 z-50">
        <a
          href="/student-dashboard"
          className="text-center text-gray-400 hover:text-emerald-600 hover:-translate-y-0.5 no-underline text-[0.75rem] transition-all flex flex-col items-center"
        >
          <svg className="w-5 h-5 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
          Dashboard
        </a>
        <a
          href="/view-grades"
          className="text-center text-gray-400 hover:text-emerald-600 hover:-translate-y-0.5 no-underline text-[0.75rem] transition-all flex flex-col items-center"
        >
          <svg className="w-5 h-5 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Grades
        </a>
        <a
          href="/alerts"
          className="text-center no-underline text-[0.75rem] text-[#066b50] font-bold hover:-translate-y-0.5 transition-all flex flex-col items-center"
        >
          <svg className="w-5 h-5 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
          </svg>
          Announcements
        </a>
        <a
          href={`${PHP_BASE_URL}/login_logout/lagout.php`}
          className="text-center text-gray-400 hover:text-emerald-600 hover:-translate-y-0.5 no-underline text-[0.75rem] transition-all flex flex-col items-center"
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
