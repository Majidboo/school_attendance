// === FILE: src/EditGrades.jsx ===
import { useState, useEffect } from 'react';
import {
  Menu, X, CheckCircle2, AlertTriangle,
  LayoutGrid, BookOpenCheck, CalendarDays, Megaphone, UserPlus, Power,
  ArrowLeft, User, GraduationCap, Info, CloudCheck, Eraser, Trash2, CloudUpload
} from 'lucide-react';

const PHP_BASE_URL = 'https://phronesispre-schoolers.kesug.com';
const API_URL = `${PHP_BASE_URL}/edit_student/edit_grades.php`;

const SUBJECTS = ['Filipino', 'Science', 'Math', 'English', 'Values and Art'];
const PERIODS = ['First', 'Second', 'Third', 'Fourth'];

export default function EditGrades() {
  const [isLoading, setIsLoading] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const [studentId, setStudentId] = useState(null);
  const [studentInfo, setStudentInfo] = useState(null);
  const [grades, setGrades] = useState({});
  const [unreadCount, setUnreadCount] = useState(0);

  const [errorMsg, setErrorMsg] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modal States
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState({ subject: '', period: '' });
  const [saveModalOpen, setSaveModalOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('student_id');
    
    if (!id) {
      window.location.href = '/manage-grades?error=missing_student_id';
      return;
    }
    
    setStudentId(id);
    fetchData(id);
  }, []);

  const fetchData = async (id) => {
    try {
      const res = await fetch(`${API_URL}?student_id=${id}`, {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      const data = await res.json();
      
      if (data.success) {
        setStudentInfo(data.student);
        setGrades(data.current_grades || {});
        setUnreadCount(Number(data.unread_msg_count || 0));
        
        if (data.message) {
          setToastMsg(data.message);
          setShowToast(true);
          setTimeout(() => setShowToast(false), 4500);
        }
      } else {
        if (data.redirect) {
          window.location.href = `/${data.redirect}`;
        } else {
          setErrorMsg(data.error || 'Failed to load student data');
        }
      }
    } catch {
      setErrorMsg('Network error while loading grade data.');
    } finally {
      setIsFadingOut(true);
      setTimeout(() => setIsLoading(false), 300);
    }
  };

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

  const handleGradeChange = (subject, period, value) => {
    setGrades(prev => ({
      ...prev,
      [subject]: {
        ...(prev[subject] || {}),
        [period]: value
      }
    }));
  };

  const handleSave = async () => {
    setSaveModalOpen(false);
    setIsSubmitting(true);
    setErrorMsg('');
    
    const formData = new FormData();
    SUBJECTS.forEach(subject => {
      PERIODS.forEach(period => {
        const inputName = `${subject.toLowerCase().replace(/ /g, '_')}_${period.toLowerCase()}`;
        const val = grades[subject]?.[period] || '';
        formData.append(inputName, val);
      });
    });

    try {
      const res = await fetch(`${API_URL}?student_id=${studentId}`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const data = await res.json();
      
      if (data.success) {
        setToastMsg(data.message);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 4500);
        fetchData(studentId); // refresh to show "SAVED" badges
      } else {
        setErrorMsg(data.error || 'Failed to save records.');
      }
    } catch {
      setErrorMsg('Network error while saving records.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setDeleteModalOpen(false);
    setIsSubmitting(true);
    setErrorMsg('');

    const formData = new FormData();
    formData.append('action', 'delete_single_grade');
    formData.append('delete_subject', deleteTarget.subject);
    formData.append('delete_period', deleteTarget.period);

    try {
      const res = await fetch(`${API_URL}?student_id=${studentId}`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const data = await res.json();
      
      if (data.success) {
        setToastMsg(data.message);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 4500);
        fetchData(studentId);
      } else {
        setErrorMsg(data.error || 'Failed to delete record.');
      }
    } catch {
      setErrorMsg('Network error while deleting record.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setGrades({});
  };

  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }} className="min-h-screen bg-[#f4fdf9] text-[#2b3833] overflow-x-hidden antialiased">
      {/* Loading Overlay */}
      {isLoading && (
        <div className={`fixed inset-0 w-full h-full bg-white/90 backdrop-blur-xs z-[9998] flex flex-col items-center justify-center transition-opacity duration-500 ${isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
          <div className="w-[55px] h-[55px] border-4 border-[#e6f5ef] border-t-[#0f7b5a] rounded-full animate-spin" />
          <div className="mt-[18px] font-semibold text-[#0b5e42] text-base tracking-[0.05em]">Loading Grade Management</div>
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
              <img src={`download (2) (1).jpg`} alt="Logo" className="w-full h-full object-cover" />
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
          <a href="/announcements" onClick={() => setSidebarOpen(false)} className="text-white/75 hover:text-white hover:bg-white/10 hover:translate-x-1 px-5 py-3 mx-3.5 my-1 rounded-[20px] flex justify-between items-center font-medium text-[0.92rem] no-underline transition-all">
            <span className="flex items-center gap-3.5"><Megaphone className="w-[1.4rem] h-[1.15rem] text-white/70" strokeWidth={2} />Announcements</span>
            {unreadCount > 0 && (<span className="rounded-full px-2 py-0.5 text-xs font-bold bg-[#d6336c] text-white">{unreadCount}</span>)}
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
      <div className="lg:ml-[292px] p-3 sm:p-5 md:p-6 lg:p-10 min-h-screen transition-all duration-300">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-6">
          <div className="flex items-center gap-3">
            <button type="button" onClick={(e) => { e.stopPropagation(); setSidebarOpen((p) => !p); }} aria-label="Toggle sidebar" className="lg:hidden bg-white hover:bg-[#e6f5ef] text-[#0b5e42] border border-[#d0e6dd] px-3 py-2 rounded-xl shadow-xs cursor-pointer transition-all">
              <Menu className="w-6 h-6 text-[#0b5e42]" strokeWidth={2.2} />
            </button>
            <div>
              <h3 className="font-bold text-[#0b5e42] text-xl sm:text-2xl mb-0">Grade Entry & Management Form</h3>
              <p className="text-slate-500 text-xs sm:text-sm mb-0">Add, edit, or delete academic performance records.</p>
            </div>
          </div>
          <a href="/manage-grades" className="inline-flex items-center gap-2 border border-[#0f7b5a] text-[#0f7b5a] bg-white hover:bg-[#0f7b5a] hover:text-white px-5 py-2 rounded-[60px] font-semibold transition-all shadow-sm">
            <ArrowLeft className="w-4 h-4" /> Back
          </a>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="bg-[#fce8e8] text-[#a13d3d] rounded-2xl p-4 mb-6 shadow-sm flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div><strong>Submission Error:</strong> {errorMsg}</div>
            <button onClick={() => setErrorMsg('')} className="ml-auto text-[#a13d3d] hover:opacity-70"><X className="w-5 h-5" /></button>
          </div>
        )}

        {/* Student Profile Header */}
        {studentInfo && (
          <div className="bg-white rounded-[28px] border border-[#d0e6dd] p-6 sm:p-8 mb-8 flex items-center shadow-[0_4px_6px_-1px_rgba(11,94,66,0.05)]">
            <div className="w-[60px] h-[60px] bg-[#e6f5ef] text-[#0b5e42] rounded-2xl flex items-center justify-center mr-5 shrink-0">
              <User className="w-8 h-8" />
            </div>
            <div>
              <h4 className="text-xl font-bold text-[#0b5e42] mb-2">{studentInfo.first_name}</h4>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center bg-[#e6f5ef] text-[#0b5e42] text-xs font-bold px-3 py-1.5 rounded-full border border-[#d0e6dd]">
                  ID: {studentId}
                </span>
                <span className="inline-flex items-center bg-[#e6f5ef] text-[#0b5e42] text-xs font-bold px-3 py-1.5 rounded-full border border-[#d0e6dd] gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5" />
                  {studentInfo.course_program || 'No Program'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Grade Entry Form Container */}
        <div className="bg-white rounded-[28px] border border-[#d0e6dd] shadow-[0_12px_30px_-8px_rgba(11,94,66,0.06)] p-6 md:p-10 transition-all">
          
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#e6f5ef] border border-[#d0e6dd] mb-8">
            <Info className="w-5 h-5 text-[#0f7b5a] shrink-0 mt-0.5" />
            <p className="text-sm font-medium text-[#0b5e42] leading-relaxed m-0">
              Enter or modify scores (0-100). Changes save when clicking <strong className="font-bold">Save Grade Records</strong>. Click the trash icon to clear a specific record.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#e6f5ef] text-[#0b5e42] text-[0.75rem] font-bold tracking-wider uppercase">
                  <th className="px-4 py-4 rounded-tl-xl w-[250px]">Subject Name</th>
                  {PERIODS.map((p, idx) => (
                    <th key={p} className={`px-4 py-4 text-center ${idx === PERIODS.length - 1 ? 'rounded-tr-xl' : ''}`}>
                      {p} Period
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e6f5ef]">
                {SUBJECTS.map((subject) => (
                  <tr key={subject} className="hover:bg-[#f4fdf9] transition-colors">
                    <td className="px-4 py-5 font-bold text-[#0b5e42]">{subject}</td>
                    {PERIODS.map((period) => {
                      const score = grades[subject]?.[period] || '';
                      const isSaved = score !== '';
                      
                      return (
                        <td key={period} className="px-4 py-5 text-center">
                          <div className="flex flex-col items-center">
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              max="100"
                              value={score}
                              onChange={(e) => handleGradeChange(subject, period, e.target.value)}
                              placeholder="--"
                              className="w-[90px] text-center rounded-xl border border-[#d0e6dd] py-2 px-3 font-semibold text-[#0b5e42] bg-white focus:outline-none focus:border-[#14b789] focus:ring-4 focus:ring-[#14b789]/18 transition-all"
                            />
                            {isSaved && (
                              <div className="flex items-center justify-center gap-1.5 mt-1.5">
                                <span className="text-[0.6rem] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                                  SAVED
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDeleteTarget({ subject, period });
                                    setDeleteModalOpen(true);
                                  }}
                                  className="text-[#d9534f] hover:bg-[#fce8e8] p-1 rounded transition-colors"
                                  title="Delete Grade"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Actions */}
          <div className="mt-8 pt-6 border-t border-[#d0e6dd] flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setSaveModalOpen(true)}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 bg-[#0f7b5a] hover:bg-[#0b5e42] text-white font-semibold px-6 py-3 rounded-[60px] transition-all hover:-translate-y-0.5 shadow-sm disabled:opacity-60"
            >
              <CloudCheck className="w-5 h-5" /> Save Grade Records
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 bg-white border border-[#0f7b5a] text-[#0f7b5a] hover:bg-[#0f7b5a] hover:text-white font-semibold px-6 py-3 rounded-[60px] transition-all hover:-translate-y-0.5 shadow-sm"
            >
              <Eraser className="w-5 h-5" /> Reset Form
            </button>
          </div>
        </div>
      </div>

      {/* ================= MODALS & TOAST ================= */}

      {/* Delete Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-[24px] w-full max-w-sm shadow-2xl border border-[#d0e6dd] p-6 text-center animate-in fade-in zoom-in duration-200">
            <div className="w-16 h-16 bg-[#fce8e8] text-[#d9534f] rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h5 className="font-bold text-[#0b5e42] text-lg mb-2">Confirm Grade Deletion</h5>
            <p className="text-slate-500 text-sm mb-6">
              Are you sure you want to delete the <strong className="text-slate-800">{deleteTarget.period} Period</strong> grade for <strong className="text-slate-800">{deleteTarget.subject}</strong>?
            </p>
            <div className="flex justify-center gap-3">
              <button onClick={() => setDeleteModalOpen(false)} className="px-5 py-2.5 rounded-full border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button onClick={handleDelete} className="px-5 py-2.5 rounded-full bg-[#d9534f] text-white font-semibold hover:bg-[#c9302c] shadow-sm transition-colors">
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Save Modal */}
      {saveModalOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-[24px] w-full max-w-sm shadow-2xl border border-[#d0e6dd] p-6 text-center animate-in fade-in zoom-in duration-200">
            <div className="w-16 h-16 bg-[#e6f5ef] text-[#0f7b5a] rounded-full flex items-center justify-center mx-auto mb-4">
              <CloudUpload className="w-8 h-8" />
            </div>
            <h5 className="font-bold text-[#0b5e42] text-lg mb-2">Transmit Grade Records</h5>
            <p className="text-slate-500 text-sm mb-6">
              Are you sure you want to save and transmit these updated grades for <strong className="text-slate-800">{studentInfo?.first_name}</strong>?
            </p>
            <div className="flex justify-center gap-3">
              <button onClick={() => setSaveModalOpen(false)} className="px-5 py-2.5 rounded-full border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button onClick={handleSave} className="px-5 py-2.5 rounded-full bg-[#0f7b5a] text-white font-semibold hover:bg-[#0b5e42] shadow-sm transition-colors">
                Save & Transmit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Toast */}
      <div className={`fixed bottom-6 right-6 z-[2000] transition-all duration-300 transform ${showToast ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0 pointer-events-none'}`}>
        <div className="bg-white border border-[#d0e6dd] border-l-4 border-l-[#14b789] rounded-2xl shadow-xl p-4 flex items-center gap-4 min-w-[300px] max-w-md">
          <div className="w-10 h-10 rounded-full bg-[#e6f5ef] text-[#0b5e42] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h6 className="font-bold text-[#0b5e42] text-sm m-0">Operation Completed</h6>
            <p className="text-slate-500 text-xs mt-0.5 m-0">{toastMsg}</p>
          </div>
          <button onClick={() => setShowToast(false)} className="ml-auto text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
}
