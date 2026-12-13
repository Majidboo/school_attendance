// === FILE: src/Announcements.jsx ===
import { useState, useEffect } from 'react';
import {
  Menu, X, CheckCircle2, AlertTriangle,
  LayoutGrid, BookOpenCheck, CalendarDays, Megaphone, UserPlus, Power,
  Star, Globe2, Calendar, Paperclip, User, Send, MailOpen,
} from 'lucide-react';

const PHP_BASE_URL = 'https://phronesispre-schoolers.kesug.com';
const API_URL = `${PHP_BASE_URL}/admin/admin_messages.php`;

export default function Announcements() {
  const [isLoading, setIsLoading] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [announcements, setAnnouncements] = useState([]);
  const [students, setStudents] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTarget, setModalTarget] = useState({ type: 'all', name: 'GLOBAL SYSTEM BROADCAST', id: '' });
  const [replyContent, setReplyContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const res = await fetch(API_URL, {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) {
        if (res.redirected && res.url) window.location.href = res.url;
        return;
      }
      const data = await res.json();
      if (data.success) {
        setAnnouncements(Array.isArray(data.announcements) ? data.announcements : []);
        setStudents(Array.isArray(data.students) ? data.students : []);
        setUnreadCount(Number(data.unread_msg_count || 0));
      }
    } catch {
      // keep state
    } finally {
      setIsFadingOut(true);
      setTimeout(() => setIsLoading(false), 300);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Sidebar effects
  useEffect(() => {
    const onKeyDown = (e) => { if (e.key === 'Escape' && sidebarOpen) setSidebarOpen(false); };
    const onResize = () => { if (window.innerWidth >= 1024 && sidebarOpen) setSidebarOpen(false); };
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [sidebarOpen]);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen && window.innerWidth < 1024 ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [sidebarOpen]);

  const handleOpenBroadcastAll = () => {
    setModalTarget({ type: 'all', name: 'GLOBAL SYSTEM BROADCAST', id: '' });
    setReplyContent('');
    setErrorMsg('');
    setSuccessMsg('');
    setIsModalOpen(true);
  };

  const handleOpenTargeted = (studentId, name) => {
    setModalTarget({ type: 'single', name, id: studentId });
    setReplyContent('');
    setErrorMsg('');
    setSuccessMsg('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!replyContent.trim()) {
      setErrorMsg('Announcement text cannot be empty.');
      return;
    }
    setIsSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const formData = new FormData();
      formData.append('reply_content', replyContent);
      if (modalTarget.type === 'all') {
        formData.append('broadcast_all', '1');
      } else {
        formData.append('broadcast_all', '0');
        formData.append('student_id', modalTarget.id);
      }

      const res = await fetch(API_URL, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const data = await res.json();
      
      if (data.success) {
        setSuccessMsg(data.message);
        setIsModalOpen(false);
        await fetchData(); // Refresh list
      } else {
        setErrorMsg(data.error || 'Transmission Failed.');
      }
    } catch {
      setErrorMsg('Network Error: Could not connect to server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true
    }).format(new Date(dateStr));
  };

  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }} className="min-h-screen bg-white text-[#153b2e] overflow-x-hidden antialiased">
      {/* Loading Overlay */}
      {isLoading && (
        <div className={`fixed inset-0 w-full h-full bg-white/90 backdrop-blur-xs z-[9998] flex flex-col items-center justify-center transition-opacity duration-500 ${isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
          <div className="w-[55px] h-[55px] border-4 border-[#e6f5ef] border-t-[#0f7b5a] rounded-full animate-spin" />
          <div className="mt-[18px] font-semibold text-[#0b5e42] text-base tracking-[0.05em]">Loading Announcements</div>
          <div className="mt-1.5 text-slate-400 text-xs">Preparing your messages...</div>
        </div>
      )}

      {/* Sidebar Backdrop */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-[#0b2e21]/40 backdrop-blur-xs z-[1070] lg:hidden transition-opacity duration-300" />
      )}

      {/* Sidebar */}
      <nav className={`fixed top-0 lg:top-3 left-0 lg:left-3 w-[280px] h-screen lg:h-[calc(100vh-24px)] bg-gradient-to-b from-[#0b5e42] to-[#07432f] z-[1080] transition-transform duration-300 ease-out border border-white/10 rounded-r-3xl lg:rounded-[28px] shadow-[0_20px_40px_rgba(11,94,66,0.22),0_0_0_1px_rgba(255,255,255,0.05)] overflow-y-auto overflow-x-hidden flex flex-col pt-2 pb-3 ${sidebarOpen ? 'translate-x-0' : '-translate-x-[110%] lg:translate-x-0'}`}>
        <div className="px-6 py-5 pb-2 relative">
          <div className="flex items-center gap-3">
            <div className="bg-white text-[#0b5e42] w-[46px] h-[46px] rounded-[18px] flex items-center justify-center shrink-0 shadow-[0_8px_16px_rgba(0,0,0,0.15)] overflow-hidden">
              <img src={`download (2) (1).jpg`} alt="Admin Panel Logo" className="w-full h-full object-cover" />
            </div>
            <div>
              <h5 className="font-bold mb-0 text-white text-base tracking-tight">Admin Panel</h5>
              <small className="font-semibold text-white/70 text-[0.7rem] block leading-tight">Phronesis Pre-Schoolers Tutorial Center</small>
            </div>
          </div>
        </div>

        <div className="mt-2 flex-1 flex flex-col">
          <a href="/admin-dashboard" onClick={() => setSidebarOpen(false)} className="text-white/75 hover:text-white hover:bg-white/10 hover:translate-x-1 px-5 py-3 mx-3.5 my-1 rounded-[20px] flex items-center gap-3.5 font-medium text-[0.92rem] no-underline transition-all">
            <LayoutGrid className="w-[1.4rem] h-[1.15rem] text-white/70" strokeWidth={2} />Dashboard
          </a>
          <a href="/manage-grades" onClick={() => setSidebarOpen(false)} className="text-white/75 hover:text-white hover:bg-white/10 hover:translate-x-1 px-5 py-3 mx-3.5 my-1 rounded-[20px] flex items-center gap-3.5 font-medium text-[0.92rem] no-underline transition-all">
            <BookOpenCheck className="w-[1.4rem] h-[1.15rem] text-white/70" strokeWidth={2} />Student Grades
          </a>
          <a href="/class-record" onClick={() => setSidebarOpen(false)} className="text-white/75 hover:text-white hover:bg-white/10 hover:translate-x-1 px-5 py-3 mx-3.5 my-1 rounded-[20px] flex items-center gap-3.5 font-medium text-[0.92rem] no-underline transition-all">
            <CalendarDays className="w-[1.4rem] h-[1.15rem] text-white/70" strokeWidth={2} />Class Record
          </a>
          <a href="/announcements" onClick={() => setSidebarOpen(false)} className="text-[#0b5e42] bg-white font-bold shadow-[0_8px_20px_rgba(0,0,0,0.18),0_2px_4px_rgba(0,0,0,0.06)] px-5 py-3 mx-3.5 my-1 rounded-[20px] flex justify-between items-center text-[0.92rem] no-underline transition-all">
            <span className="flex items-center gap-3.5"><Megaphone className="w-[1.4rem] h-[1.15rem] text-[#0b5e42]" strokeWidth={2} />Announcements</span>
          </a>
          <a href="/edit-student" onClick={() => setSidebarOpen(false)} className="text-white hover:text-white hover:bg-white/10 hover:translate-x-1 px-5 py-3 mx-3.5 my-1 rounded-[20px] flex items-center gap-3.5 font-medium text-[0.92rem] no-underline transition-all">
            <UserPlus className="w-[1.4rem] h-[1.15rem] text-white/70" strokeWidth={2} />Add / Edit Student
          </a>
          <hr className="border-white/10 mx-5 my-4" />
          <a href="/logout" onClick={() => setSidebarOpen(false)} className="text-[#ff8a92] hover:text-white hover:bg-red-500/20 bg-white/5 px-5 py-3 mx-3.5 my-1 mt-auto rounded-[20px] flex items-center gap-3.5 font-medium text-[0.92rem] no-underline transition-all">
            <Power className="w-[1.4rem] h-[1.15rem] text-[#ff8a92]" strokeWidth={2} />Sign Out
          </a>
        </div>
      </nav>

      {/* Main Content */}
      <div id="main-content" className="lg:ml-[292px] p-3 sm:p-5 md:p-6 lg:p-10 min-h-screen transition-all duration-300">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-3">
          <div className="flex items-center gap-3">
            <button type="button" onClick={(e) => { e.stopPropagation(); setSidebarOpen((p) => !p); }} aria-label="Toggle sidebar" className="lg:hidden bg-white hover:bg-[#e6f5ef] text-[#0b5e42] border border-[#d0e6dd] px-3 py-2 rounded-xl shadow-xs cursor-pointer transition-all">
              <Menu className="w-6 h-6 text-[#0b5e42]" strokeWidth={2.2} />
            </button>
            <div>
              <h3 className="font-bold mb-0 text-[#0b5e42] text-xl sm:text-2xl">School Announcements</h3>
              <p className="text-slate-500 text-xs sm:text-sm mb-0">School Announcements directly to all user profiles.</p>
            </div>
          </div>
          <button onClick={handleOpenBroadcastAll} className="inline-flex items-center gap-2 bg-[#0b5e42] hover:bg-[#094a33] text-white font-semibold text-sm px-4 py-2 rounded-[60px] transition-all shadow-sm">
            <Globe2 className="w-5 h-5" /> Announcement to All Users
          </button>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div role="alert" className="bg-red-50 text-red-800 border border-red-200 rounded-2xl p-4 mb-6 shadow-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <div><strong>Transmission Failed:</strong> {errorMsg}</div>
            </div>
            <button onClick={() => setErrorMsg('')} className="text-red-800 hover:opacity-70 bg-transparent border-0 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Success Alert */}
        {successMsg && (
          <div role="alert" className="bg-[#ddf3ea] text-[#0b5e42] border border-[#c4dfd3] rounded-2xl p-4 mb-6 shadow-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-[#0f7b5a]" />
              <div><strong>Success!</strong> {successMsg}</div>
            </div>
            <button onClick={() => setSuccessMsg('')} className="text-[#0b5e42] hover:opacity-70 bg-transparent border-0 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Announcements List */}
        <div className="max-w-4xl">
          {announcements.length === 0 && students.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-[#d0e6dd] p-8">
              <div className="inline-flex p-4 rounded-full mb-4 bg-[#e6f5ef] text-[#0f7b5a]">
                <MailOpen className="w-10 h-10" />
              </div>
              <h5 className="font-bold text-slate-800 text-lg">No Announcements Located</h5>
              <p className="text-slate-500 text-sm mt-1">No system announcements found inside the database.</p>
            </div>
          ) : (
            announcements.map((ann, idx) => {
              const isGlobal = !ann.target_role || ann.target_role === 'ALL';
              const targetDisplay = isGlobal ? 'ALL STUDENTS' : ann.target_role;
              
              return (
                <div key={ann.announcement_id || idx} className="relative bg-white rounded-[20px] border border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.02)] overflow-hidden p-6 md:p-8 mb-6 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(0,0,0,0.05)] transition-all">
                  {/* Ribbon Fold */}
                  <div className="absolute top-0 left-0 w-0 h-0 border-t-[50px] border-t-[#0f7b5a] border-r-[50px] border-r-transparent z-[1]" />
                  <Star className="absolute top-[6px] left-[7px] w-3.5 h-3.5 text-white fill-white z-[2]" />

                  {/* Title */}
                  <div className="flex justify-between items-center flex-wrap gap-2 mb-5 pl-4">
                    <div className="text-[1.35rem] font-medium text-slate-900">
                      Title: <span className="font-bold">{ann.title || 'Principal Announcement'}</span>
                    </div>
                  </div>

                  {/* Inner Box */}
                  <div className="bg-slate-50 rounded-xl p-5 md:p-6 mb-5">
                    <div className="text-[#10b981] text-sm font-bold tracking-wide uppercase mb-2">
                      Target Role: {targetDisplay}
                    </div>
                    <p className="text-slate-800 text-base leading-relaxed m-0">
                      {ann.content || ''}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between text-slate-400 text-sm pt-3 flex-wrap gap-2 border-t border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" />
                      {formatDate(ann.created_at)}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Paperclip className="w-4 h-4" />
                      <a href="#" className="text-slate-500 hover:text-[#0f7b5a] font-medium transition-colors">ANNOUNCEMENT.jpg</a>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <User className="w-4 h-4" />
                      System Admin
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden border border-[#d0e6dd] animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="bg-[#0b5e42] text-white px-6 py-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-white/15 p-2 rounded-xl">
                  <Megaphone className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h5 className="font-bold text-lg leading-tight m-0">
                    {modalTarget.type === 'all' ? 'Mass Broadcast To All Users' : 'Direct Student Announcement'}
                  </h5>
                  <small className="text-white/70 text-xs">System Communications Engine</small>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-white/80 hover:text-white bg-transparent border-0 cursor-pointer">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit}>
              <div className="p-6 md:p-8">
                <div className="mb-5">
                  <label className="block text-xs font-bold text-[#0b5e42] uppercase tracking-wider mb-2">Message Target Destination:</label>
                  <div className={`text-lg font-bold mb-5 flex items-center gap-2 ${modalTarget.type === 'all' ? 'text-red-600' : 'text-[#0f7b5a]'}`}>
                    <User className="w-5 h-5" />
                    {modalTarget.name}
                  </div>
                  
                  <label className="block text-xs font-bold text-[#0b5e42] uppercase tracking-wider mb-2">Announcement Text Content:</label>
                  <textarea 
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    rows={5}
                    className="w-full rounded-xl border border-[#d0e6dd] bg-white p-4 text-sm focus:outline-none focus:border-[#14b789] focus:ring-4 focus:ring-[#14b789]/15 resize-none"
                    placeholder={modalTarget.type === 'all' ? "Type your general announcement notice to broadcast to all profiles..." : "Type your formal notice to this specific student..."}
                    required
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-[#d0e6dd] bg-slate-50 flex justify-end gap-3 flex-wrap">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-[60px] border border-[#0f7b5a] text-[#0f7b5a] font-semibold hover:bg-[#0f7b5a] hover:text-white transition-colors">
                  Discard
                </button>
                <button type="submit" disabled={isSubmitting} className="px-5 py-2.5 rounded-[60px] bg-[#0f7b5a] hover:bg-[#0b5e42] text-white font-semibold transition-colors disabled:opacity-60 flex items-center gap-2">
                  {isSubmitting ? 'Transmitting...' : <><Send className="w-4 h-4" /> Transmit Announcement</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
