// === FILE: src/EditStudent.jsx ===
import { useState, useEffect, useRef } from 'react';
import {
  Menu, X, CheckCircle2, AlertTriangle,
  LayoutGrid, BookOpenCheck, CalendarDays, Megaphone, UserPlus, Power,
  User, Database, Key, ShieldCheck, CloudUpload, ArrowLeft, Info
} from 'lucide-react';

const PHP_BASE_URL = 'https://phronesispre-schoolers.kesug.com';
const API_URL = `${PHP_BASE_URL}/edit_student/edit_student.php`;

export default function EditStudent() {
  const [isLoading, setIsLoading] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const [isEditMode, setIsEditMode] = useState(false);
  const [studentDbId, setStudentDbId] = useState(null);
  
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    student_id: '',
    course_program: '',
    first_name: '',
    middle_initial: '',
    last_name: '',
    contact_number: '',
    username: '',
    password: '',
    create_account: false,
  });

  // Image State
  const [currentImage, setCurrentImage] = useState('');
  const [previewImage, setPreviewImage] = useState('https://via.placeholder.com/200?text=Upload+Photo');
  const [imageFile, setImageFile] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    
    if (id) {
      setIsEditMode(true);
      setStudentDbId(id);
      fetchStudent(id);
    } else {
      setIsLoading(false);
    }
  }, []);

  const fetchStudent = async (id) => {
    try {
      const res = await fetch(`${API_URL}?action=get_student&id=${id}`, {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      const data = await res.json();
      
      if (data.success) {
        setUnreadCount(Number(data.unread_msg_count || 0));
        const s = data.student;
        setFormData({
          student_id: s.student_id || '',
          course_program: s.course_program || '',
          first_name: s.first_name || '',
          middle_initial: s.middle_initial || '',
          last_name: s.last_name || '',
          contact_number: s.contact_number || '',
          username: '',
          password: '',
          create_account: false, // Always false on load for security
        });
        setCurrentImage(s.face_image || '');
        if (s.face_image) {
          setPreviewImage(`${PHP_BASE_URL}/edit_student/${s.face_image.replace(/\\/g, '/')}`);
        }
      } else {
        setErrorMsg(data.error || 'Failed to load student data');
      }
    } catch {
      setErrorMsg('Network error while loading student data.');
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

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => setPreviewImage(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    const data = new FormData();
    if (isEditMode) data.append('id', studentDbId);
    
    // Append all text fields
    Object.keys(formData).forEach(key => {
      // Handle boolean explicitly
      if (key === 'create_account') {
        data.append(key, formData[key] ? '1' : '0');
      } else {
        data.append(key, formData[key]);
      }
    });
    
    data.append('current_image', currentImage);
    if (imageFile) {
      data.append('face_image', imageFile);
    }

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        credentials: 'include',
        body: data,
      });
      const result = await res.json();
      
      if (result.success) {
        setSuccessMsg(result.message);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setErrorMsg(result.error || 'Failed to save student record.');
      }
    } catch {
      setErrorMsg('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }} className="min-h-screen bg-white text-[#153b2e] overflow-x-hidden antialiased">
      {/* Loading Overlay */}
      {isLoading && (
        <div className={`fixed inset-0 w-full h-full bg-white/90 backdrop-blur-xs z-[9998] flex flex-col items-center justify-center transition-opacity duration-500 ${isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
          <div className="w-[55px] h-[55px] border-4 border-[#e6f5ef] border-t-[#0f7b5a] rounded-full animate-spin" />
          <div className="mt-[18px] font-semibold text-[#0b5e42] text-base tracking-[0.05em]">Loading Student Form</div>
          <div className="mt-1.5 text-slate-400 text-xs">Preparing your registration...</div>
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
            <BookOpenCheck className="w-[1.4rem] h-[1.15rem] text-white/70" strokeWidth={2} />Grades
          </a>
          <a href="/class-record" onClick={() => setSidebarOpen(false)} className="text-white/75 hover:text-white hover:bg-white/10 hover:translate-x-1 px-5 py-3 mx-3.5 my-1 rounded-[20px] flex items-center gap-3.5 font-medium text-[0.92rem] no-underline transition-all">
            <CalendarDays className="w-[1.4rem] h-[1.15rem] text-white/70" strokeWidth={2} />Class Record
          </a>
          <a href="/announcements" onClick={() => setSidebarOpen(false)} className="text-white/75 hover:text-white hover:bg-white/10 hover:translate-x-1 px-5 py-3 mx-3.5 my-1 rounded-[20px] flex justify-between items-center font-medium text-[0.92rem] no-underline transition-all">
            <span className="flex items-center gap-3.5"><Megaphone className="w-[1.4rem] h-[1.15rem] text-white/70" strokeWidth={2} />Announcements</span>
            {unreadCount > 0 && (<span className="rounded-full px-2 py-0.5 text-xs font-bold bg-[#d6336c] text-white">{unreadCount}</span>)}
          </a>
          <a href="/edit-student" onClick={() => setSidebarOpen(false)} className="text-[#0b5e42] bg-white font-bold shadow-[0_8px_20px_rgba(0,0,0,0.18),0_2px_4px_rgba(0,0,0,0.06)] px-5 py-3 mx-3.5 my-1 rounded-[20px] flex items-center gap-3.5 text-[0.92rem] no-underline transition-all">
            <UserPlus className="w-[1.4rem] h-[1.15rem] text-[#0b5e42]" strokeWidth={2} />Add / Edit Student
          </a>
          <hr className="border-white/10 mx-5 my-4" />
          <a href="/logout" onClick={() => setSidebarOpen(false)} className="text-[#ff8a92] hover:text-white hover:bg-red-500/20 bg-white/5 px-5 py-3 mx-3.5 my-1 mt-auto rounded-[20px] flex items-center gap-3.5 font-medium text-[0.92rem] no-underline transition-all">
            <Power className="w-[1.4rem] h-[1.15rem] text-[#ff8a92]" strokeWidth={2} />Sign Out
          </a>
        </div>
      </nav>

      {/* Main Content */}
      <div className="lg:ml-[292px] p-3 sm:p-5 md:p-6 lg:p-10 min-h-screen bg-white transition-all duration-300">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-6">
          <div className="flex items-center gap-3">
            <button type="button" onClick={(e) => { e.stopPropagation(); setSidebarOpen((p) => !p); }} aria-label="Toggle sidebar" className="lg:hidden bg-white hover:bg-[#e6f5ef] text-[#0b5e42] border border-[#d0e6dd] px-3 py-2 rounded-xl shadow-xs cursor-pointer transition-all">
              <Menu className="w-6 h-6 text-[#0b5e42]" strokeWidth={2.2} />
            </button>
            <div>
              <h3 className="font-bold text-[#0b5e42] text-xl sm:text-2xl mb-0">
                {isEditMode ? 'Edit Student Profile' : 'Registration Terminal'}
              </h3>
              <p className="text-slate-500 text-xs sm:text-sm mb-0">Manage core student data and system access credentials.</p>
            </div>
          </div>
          <a href="/admin-dashboard" className="inline-flex items-center gap-2 border border-[#0f7b5a] text-[#0f7b5a] hover:bg-[#0f7b5a] hover:text-white px-5 py-2 rounded-[60px] font-semibold transition-all">
            <ArrowLeft className="w-4 h-4" /> Return to Roster
          </a>
        </div>

        {/* Alerts */}
        {errorMsg && (
          <div className="bg-[#fce8e8] text-[#a13d3d] rounded-2xl p-4 mb-6 shadow-sm flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div><strong>Error Encountered:</strong> {errorMsg}</div>
            <button onClick={() => setErrorMsg('')} className="ml-auto text-[#a13d3d] hover:opacity-70"><X className="w-5 h-5" /></button>
          </div>
        )}
        {successMsg && (
          <div className="bg-[#ddf3ea] text-[#0b5e42] rounded-2xl p-4 mb-6 shadow-sm flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#0f7b5a]" />
            <div><strong>Success!</strong> {successMsg}</div>
            <button onClick={() => setSuccessMsg('')} className="ml-auto text-[#0b5e42] hover:opacity-70"><X className="w-5 h-5" /></button>
          </div>
        )}

        {/* Form Card */}
        <form onSubmit={handleSubmit} className="bg-white rounded-[28px] border border-[#d0e6dd] shadow-[0_12px_30px_-8px_rgba(11,94,66,0.06)] p-6 md:p-10 transition-all">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            
            {/* LEFT: Biometric */}
            <div className="lg:col-span-4 flex flex-col items-center lg:border-r border-[#d0e6dd] lg:pr-8">
              <div className="text-[0.7rem] uppercase tracking-wider font-bold text-[#0f7b5a] flex items-center justify-center gap-2 mb-6">
                <User className="w-5 h-5" /> Biometric Identity
              </div>
              
              <div className="w-[180px] h-[180px] rounded-[24px] overflow-hidden border-4 border-white shadow-[0_10px_25px_rgba(11,94,66,0.12)] bg-[#e6f5ef] mb-6">
                <img src={previewImage} alt="Student photo preview" className="w-full h-full object-cover" />
              </div>
              
              <div className="w-full px-2">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleImageChange}
                  ref={fileInputRef}
                  className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-[#e6f5ef] file:text-[#0b5e42] hover:file:bg-[#c4dfd3] transition-all mb-4"
                />
                <div className="p-4 rounded-2xl text-sm bg-[#f6fbf9] border border-[#d0e6dd] text-[#0b5e42]">
                  <div className="flex gap-2">
                    <Info className="w-4 h-4 text-[#0f7b5a] shrink-0 mt-0.5" /> 
                    <span>Please provide a clear front-facing photo for the facial recognition engine.</span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: Form Fields */}
            <div className="lg:col-span-8">
              <div className="text-[0.7rem] uppercase tracking-wider font-bold text-[#0f7b5a] flex items-center gap-2 mb-6">
                <Database className="w-5 h-5" /> Primary Information
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                <div>
                  <label className="block text-xs font-semibold text-[#0b5e42] mb-1.5 tracking-wide">Student ID Number</label>
                  <input type="text" name="student_id" value={formData.student_id} onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-[#d0e6dd] bg-white text-sm focus:outline-none focus:border-[#14b789] focus:ring-4 focus:ring-[#14b789]/15 transition-all" placeholder="e.g. 2024-0001" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0b5e42] mb-1.5 tracking-wide">Course / Academic Program</label>
                  <input type="text" name="course_program" value={formData.course_program} onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-[#d0e6dd] bg-white text-sm focus:outline-none focus:border-[#14b789] focus:ring-4 focus:ring-[#14b789]/15 transition-all" placeholder="e.g. BS in Information Technology" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0b5e42] mb-1.5 tracking-wide">First Name</label>
                  <input type="text" name="first_name" value={formData.first_name} onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-[#d0e6dd] bg-white text-sm focus:outline-none focus:border-[#14b789] focus:ring-4 focus:ring-[#14b789]/15 transition-all" placeholder="Firstname" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0b5e42] mb-1.5 tracking-wide">Middle Initial</label>
                  <input type="text" name="middle_initial" value={formData.middle_initial} onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-[#d0e6dd] bg-white text-sm focus:outline-none focus:border-[#14b789] focus:ring-4 focus:ring-[#14b789]/15 transition-all" placeholder="M.I." />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0b5e42] mb-1.5 tracking-wide">Last Name</label>
                  <input type="text" name="last_name" value={formData.last_name} onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-[#d0e6dd] bg-white text-sm focus:outline-none focus:border-[#14b789] focus:ring-4 focus:ring-[#14b789]/15 transition-all" placeholder="Lastname" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0b5e42] mb-1.5 tracking-wide">Contact Number</label>
                  <input type="text" name="contact_number" value={formData.contact_number} onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-[#d0e6dd] bg-white text-sm focus:outline-none focus:border-[#14b789] focus:ring-4 focus:ring-[#14b789]/15 transition-all" placeholder="Contact Number" />
                </div>
              </div>

              <div className="text-[0.7rem] uppercase tracking-wider font-bold text-[#0f7b5a] flex items-center gap-2 mb-6">
                <Key className="w-5 h-5" /> System Governance
              </div>

              <div className="p-6 rounded-2xl bg-[#f6fbf9] border border-[#d0e6dd]">
                {/* FIXED: Wrapped the toggle in a proper label and removed the conflicting onClick */}
                <label className="flex items-center gap-3 mb-4 cursor-pointer">
                  <div className="relative inline-flex items-center">
                    <input 
                      type="checkbox" 
                      name="create_account"
                      checked={formData.create_account}
                      onChange={handleChange}
                      className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0f7b5a]"></div>
                  </div>
                  <span className="font-bold text-[#0b5e42] text-sm select-none">
                    Authorize System Access Account
                  </span>
                </label>

                {formData.create_account && (
                  <div className="mt-4 pt-4 border-t border-[#d0e6dd]">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#0b5e42] mb-1.5 tracking-wide">Portal Username</label>
                        <input type="text" name="username" value={formData.username} onChange={handleChange} required={formData.create_account} className="w-full px-4 py-3 rounded-xl border border-[#d0e6dd] bg-white text-sm focus:outline-none focus:border-[#14b789] focus:ring-4 focus:ring-[#14b789]/15 transition-all" placeholder="juan.delacruz" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#0b5e42] mb-1.5 tracking-wide">Portal Password</label>
                        <input type="password" name="password" value={formData.password} onChange={handleChange} required={formData.create_account} className="w-full px-4 py-3 rounded-xl border border-[#d0e6dd] bg-white text-sm focus:outline-none focus:border-[#14b789] focus:ring-4 focus:ring-[#14b789]/15 transition-all" placeholder="••••••••" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-[#0f7b5a]">
                      <ShieldCheck className="w-4 h-4" />
                      This student will be assigned the 'student' role automatically.
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 pt-6 border-t border-[#d0e6dd]">
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 bg-[#0f7b5a] hover:bg-[#0b5e42] disabled:opacity-60 text-white font-semibold px-8 py-3.5 rounded-[60px] transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(11,94,66,0.3)] w-full sm:w-auto"
                >
                  <CloudUpload className="w-5 h-5" /> 
                  {isSubmitting ? 'Saving...' : 'Confirm & Save Record'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
