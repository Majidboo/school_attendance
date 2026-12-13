// === FILE: src/ClassRecord.jsx ===
import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import flatpickr from 'flatpickr';
import 'flatpickr/dist/flatpickr.min.css';
import {
  Search, Menu, X, CheckCircle2,
  LayoutGrid, BookOpenCheck, CalendarDays, Megaphone, UserPlus, Power,
  Save, Plus, PlusCircle, Grid3X3, UserRound, Loader2,
} from 'lucide-react';

const PHP_BASE_URL = 'https://phronesispre-schoolers.kesug.com';
const API_URL = `${PHP_BASE_URL}/admin/attendance_list.php`;

const SUBJECTS = ['Filipino', 'Science', 'Math', 'English', 'Values and Art'];
const TERMS = ['First', 'Second', 'Third', 'Fourth'];
const SCHOOL_YEARS = ['2025-2026', '2026-2027', '2027-2028', '2028-2029'];
const YEARS = ['Nursery', 'Kinder'];

const SUBJECT_STYLES = {
  Filipino:       { active: { bg: '#dc3545', color: 'white' }, idle: { bg: '#fce4e4', color: '#a13d3d' } },
  Science:        { active: { bg: '#fd7e14', color: 'white' }, idle: { bg: '#fff3e0', color: '#b85a00' } },
  Math:           { active: { bg: '#198754', color: 'white' }, idle: { bg: '#d4edda', color: '#0a5e3a' } },
  English:        { active: { bg: '#0d6efd', color: 'white' }, idle: { bg: '#cfe2ff', color: '#084298' } },
  'Values and Art': { active: { bg: '#6f42c1', color: 'white' }, idle: { bg: '#e7d4f5', color: '#4a1a7a' } },
};

const DEFAULT_WW_HPS = ['10','10','10','0','0','0','0'];
const DEFAULT_PT_HPS = ['20','20','20','0','0','0','0'];

function transmuteGrade(initialGrade) {
  if (initialGrade >= 100) return 100;
  if (initialGrade >= 95.2) return 97;
  if (initialGrade >= 90.4) return 94;
  if (initialGrade >= 85.6) return 91;
  if (initialGrade >= 80.8) return 88;
  if (initialGrade >= 76.0) return 85;
  if (initialGrade >= 60.0) return 75;
  return 60;
}

function emptyStore() { return {}; }

export default function ClassRecord() {
  const [isLoading, setIsLoading] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [csrfToken, setCsrfToken] = useState('');

  const [currentSubject, setCurrentSubject]       = useState('Filipino');
  const [currentTerm, setCurrentTerm]             = useState('First');
  const [currentSchoolYear, setCurrentSchoolYear] = useState('2025-2026');
  const [yearLevel, setYearLevel]                 = useState('Nursery');
  const [unreadCount, setUnreadCount]             = useState(0);

  const [wwColumnCount, setWwColumnCount] = useState(7);
  const [ptColumnCount, setPtColumnCount] = useState(7);

  const [wwHps, setWwHps] = useState(DEFAULT_WW_HPS);
  const [ptHps, setPtHps] = useState(DEFAULT_PT_HPS);
  const [qaHps, setQaHps] = useState('50');
  const [dateHeaders, setDateHeaders] = useState(Array(25).fill(''));

  const [records, setRecords] = useState([]);
  const [nextTempRowId, setNextTempRowId] = useState(-1000);
  const [savingGrades, setSavingGrades] = useState(false);

  const gradebookStoreRef = useRef(emptyStore());
  const wrapperRef = useRef(null);
  const datePickerElsRef = useRef(new Map());

  const fetchData = useCallback(async (subject, term, sy) => {
    try {
      const url = new URL(API_URL);
      url.searchParams.set('subject', subject);
      url.searchParams.set('term', term);
      url.searchParams.set('school_year', sy);

      const res = await fetch(url.toString(), {
        method: 'GET',
        mode: 'cors',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) {
        if (res.redirected && res.url) window.location.href = res.url;
        return;
      }
      const data = await res.json();
      if (!data.success) {
        if (data.error) setErrorMsg(String(data.error));
        return;
      }

      setCsrfToken(String(data.csrf_token || ''));
      setUnreadCount(Number(data.unread_msg_count || 0));
      setWwColumnCount(Number(data.wwColumnCount || 7));
      setPtColumnCount(Number(data.ptColumnCount || 7));
      setWwHps(Array.isArray(data.ww_hps) ? data.ww_hps : DEFAULT_WW_HPS);
      setPtHps(Array.isArray(data.pt_hps) ? data.pt_hps : DEFAULT_PT_HPS);
      setQaHps(String(data.qa_hps ?? '50'));
      setDateHeaders(Array.isArray(data.dateHeaders) ? data.dateHeaders : Array(25).fill(''));

      const recList = [];
      const recObj = data.records || {};
      Object.keys(recObj).forEach((rid) => {
        const r = recObj[rid] || {};
        const fullName = `${r.first_name || ''} ${r.middle_initial || ''} ${r.last_name || ''}`.trim();
        recList.push({
          rowId: Number(rid),
          studentId: Number(r.student_id) || 0,
          first_name: fullName,
          ww_scores: typeof r.ww_scores === 'string' ? r.ww_scores : '',
          pt_scores: typeof r.pt_scores === 'string' ? r.pt_scores : '',
          qa_score: r.qa_score || '',
        });
      });
      setRecords(recList);

      const st = gradebookStoreRef.current;
      st[subject] = st[subject] || {};
      st[subject][term] = st[subject][term] || {};
      st[subject][term][sy] = st[subject][term][sy] || {};

      st[subject][term][sy][-1] = st[subject][term][sy][-1] || {};
      st[subject][term][sy][-1].date_headers = (data.dateHeaders || []).join(',');
      st[subject][term][sy][0] = st[subject][term][sy][0] || {};
      st[subject][term][sy][0].ww_hps = (data.ww_hps || DEFAULT_WW_HPS).join(',');
      st[subject][term][sy][0].pt_hps = (data.pt_hps || DEFAULT_PT_HPS).join(',');
      st[subject][term][sy][0].qa_hps = String(data.qa_hps ?? '50');
      st[subject][term][sy][0].column_count_ww = String(data.wwColumnCount || 7);
      st[subject][term][sy][0].column_count_pt = String(data.ptColumnCount || 7);
      st[subject][term][sy][0].date_headers_global = (data.dateHeaders || []).join(',');

      recList.forEach((r) => {
        st[subject][term][sy][r.rowId] = st[subject][term][sy][r.rowId] || {};
        st[subject][term][sy][r.rowId].first_name = r.first_name;
        st[subject][term][sy][r.rowId].ww_scores  = r.ww_scores;
        st[subject][term][sy][r.rowId].pt_scores  = r.pt_scores;
        st[subject][term][sy][r.rowId].qa_score   = r.qa_score;
      });
    } catch {
      // keep current state
    } finally {
      setIsFadingOut(true);
      setTimeout(() => setIsLoading(false), 300);
    }
  }, []);

  useEffect(() => {
    fetchData(currentSubject, currentTerm, currentSchoolYear);
  }, [currentSubject, currentTerm, currentSchoolYear, fetchData]);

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

  const storeKey = () => [currentSubject, currentTerm, currentSchoolYear];

  const ensureStorePath = () => {
    const st = gradebookStoreRef.current;
    const [s, t, y] = storeKey();
    st[s] = st[s] || {};
    st[s][t] = st[s][t] || {};
    st[s][t][y] = st[s][t][y] || {};
    return st[s][t][y];
  };

  const postForm = (fields, action = 'update_spreadsheet') => {
    const fd = new FormData();
    Object.entries(fields).forEach(([k, v]) => fd.append(k, v));
    return fetch(`${API_URL}?action=${action}`, {
      method: 'POST',
      mode: 'cors',
      credentials: 'include',
      body: fd,
    }).catch(() => {});
  };

  const persistField = (rowId, field, value) => {
    const [s, t] = storeKey();
    postForm({
      row_id: rowId, field, value,
      subject: s, term: t, quarter: t, school_year: currentSchoolYear,
    });
  };

  const persistColumnCount = (section, count) => {
    const [s, t] = storeKey();
    postForm({
      row_id: 0,
      field: section === 'ww' ? 'column_count_ww' : 'column_count_pt',
      value: count,
      subject: s, term: t, quarter: t, school_year: currentSchoolYear,
    });
  };

  const persistHps = (section) => {
    const [s, t] = storeKey();
    const path = ensureStorePath();
    path[0] = path[0] || {};
    let value = '';
    if (section === 'ww') { value = wwHps.join(','); path[0].ww_hps = value; }
    if (section === 'pt') { value = ptHps.join(','); path[0].pt_hps = value; }
    if (section === 'qa') { value = String(qaHps); path[0].qa_hps = value; }
    postForm({
      row_id: 0,
      field: section === 'ww' ? 'ww_hps' : section === 'pt' ? 'pt_hps' : 'qa_hps',
      value,
      subject: s, term: t, quarter: t, school_year: currentSchoolYear,
    });
  };

  const persistDateHeaders = (newHeaders) => {
    const [s, t] = storeKey();
    const path = ensureStorePath();
    path[0] = path[0] || {};
    path[0].date_headers_global = newHeaders.join(',');
    postForm({
      row_id: 0,
      field: 'date_headers_global',
      value: newHeaders.join(','),
      subject: s, term: t, quarter: t, school_year: currentSchoolYear,
    });
  };

  const updateRecordField = (rowId, field, value) => {
    setRecords((prev) =>
      prev.map((r) => (r.rowId === rowId ? { ...r, [field]: value } : r))
    );
    const path = ensureStorePath();
    path[rowId] = path[rowId] || {};
    path[rowId][field] = value;
  };

  const saveRowToServer = (rowId, field, value) => {
    persistField(rowId, field, value);
  };

  const handleTermChange = (newTerm) => {
    if (newTerm === currentTerm) return;
    const path = ensureStorePath();
    path[0] = path[0] || {};
    path[0].ww_hps = wwHps.join(',');
    path[0].pt_hps = ptHps.join(',');
    path[0].qa_hps = String(qaHps);
    path[0].date_headers_global = dateHeaders.join(',');

    setCurrentTerm(newTerm);
  };

  const handleSchoolYearChange = (newSy) => {
    if (newSy === currentSchoolYear) return;
    const path = ensureStorePath();
    path[0] = path[0] || {};
    path[0].ww_hps = wwHps.join(',');
    path[0].pt_hps = ptHps.join(',');
    path[0].qa_hps = String(qaHps);
    path[0].date_headers_global = dateHeaders.join(',');

    setCurrentSchoolYear(newSy);
  };

  const handleSubjectChange = (newSubject) => {
    if (newSubject === currentSubject) return;
    const path = ensureStorePath();
    path[0] = path[0] || {};
    path[0].ww_hps = wwHps.join(',');
    path[0].pt_hps = ptHps.join(',');
    path[0].qa_hps = String(qaHps);
    path[0].date_headers_global = dateHeaders.join(',');

    setCurrentSubject(newSubject);
  };

  const addWwColumn = () => {
    const next = wwColumnCount + 1;
    setWwColumnCount(next);
    setWwHps((prev) => { const n = [...prev]; while (n.length < next) n.push('0'); return n; });
    persistColumnCount('ww', next);
  };
  const addPtColumn = () => {
    const next = ptColumnCount + 1;
    setPtColumnCount(next);
    setPtHps((prev) => { const n = [...prev]; while (n.length < next) n.push('0'); return n; });
    persistColumnCount('pt', next);
  };

  const addStudentRow = () => {
    const newId = nextTempRowId;
    setNextTempRowId(newId - 1);
    const newRec = {
      rowId: newId,
      studentId: 0,
      first_name: '',
      ww_scores: '',
      pt_scores: '',
      qa_score: '',
    };
    setRecords((prev) => [...prev, newRec]);
    const path = ensureStorePath();
    path[newId] = path[newId] || {};
    path[newId].first_name = '';
    setTimeout(() => {
      if (wrapperRef.current) wrapperRef.current.scrollTop = wrapperRef.current.scrollHeight;
    }, 50);
  };

  const handleSaveGrades = async () => {
    const batch = [];
    let firstStudentId = null;

    records.forEach((r) => {
      const final = computeRow(r).finalGrade;
      if (r.studentId > 0 && final && final !== '00') {
        batch.push({
          student_id: r.studentId,
          subject: currentSubject,
          grading_period: currentTerm,
          score: final,
        });
        if (!firstStudentId) firstStudentId = r.studentId;
      }
    });

    if (batch.length === 0) {
      window.alert('Warning: No valid student records with grades to save.');
      return;
    }

    setSavingGrades(true);
    setErrorMsg('');
    
    try {
      const res = await fetch(`${API_URL}?action=save_final_grades`, {
        method: 'POST',
        mode: 'cors',
        credentials: 'include',
        headers: { 
          'Content-Type': 'application/json', 
          'Accept': 'application/json' 
        },
        body: JSON.stringify({ grades: batch, school_year: currentSchoolYear }),
      });
      
      const data = await res.json();
      if (data.success) {
        setSuccessMsg(data.message || 'All calculated grades have been saved to the database.');
        setShowSuccessAlert(true);
        setTimeout(() => setShowSuccessAlert(false), 4000);
        
        // Refresh data locally to show updated values
        fetchData(currentSubject, currentTerm, currentSchoolYear);

        // Redirect to Edit Grades page for the first student
        if (firstStudentId) {
          setTimeout(() => {
            window.location.href = `/edit-grades?student_id=${firstStudentId}`;
          }, 1000);
        }
      } else {
        setErrorMsg(data.error || 'Unknown error occurred');
      }
    } catch (err) {
      console.error("Save grades error:", err);
      setErrorMsg('Network Error: Could not connect to server. Check CORS or PHP session.');
    } finally {
      setSavingGrades(false);
    }
  };

  const computeRow = (r) => {
    const wwScoresArr = (r.ww_scores || '').split(',').map((v) => parseFloat(v) || 0);
    const ptScoresArr = (r.pt_scores || '').split(',').map((v) => parseFloat(v) || 0);
    const wwHpsArr = wwHps.map((v) => parseFloat(v) || 0);
    const ptHpsArr = ptHps.map((v) => parseFloat(v) || 0);

    const wwTotal = wwScoresArr.reduce((a, b) => a + b, 0);
    const ptTotal = ptScoresArr.reduce((a, b) => a + b, 0);
    const wwHpsTotal = wwHpsArr.reduce((a, b) => a + b, 0);
    const ptHpsTotal = ptHpsArr.reduce((a, b) => a + b, 0);

    const wwPS = wwHpsTotal > 0 ? (wwTotal / wwHpsTotal) * 100 : 0;
    const ptPS = ptHpsTotal > 0 ? (ptTotal / ptHpsTotal) * 100 : 0;

    const qaScore = parseFloat(r.qa_score) || 0;
    const qaHpsVal = parseFloat(qaHps) || 0;
    const qaPS = qaHpsVal > 0 ? (qaScore / qaHpsVal) * 100 : 0;
    const qaWeighted = qaPS * 0.2;

    const initialGrade = wwPS * 0.4 + ptPS * 0.4 + qaWeighted;
    const finalTransmuted = transmuteGrade(initialGrade);

    return { wwTotal, wwPS, ptTotal, ptPS, qaPS, qaWeighted, initialGrade, finalGrade: finalTransmuted };
  };

  useEffect(() => {
    datePickerElsRef.current.forEach((fp) => fp.destroy());
    datePickerElsRef.current.clear();

    const inputs = document.querySelectorAll('.header-date-input');
    inputs.forEach((input) => {
      const fp = flatpickr(input, {
        dateFormat: 'm-d',
        allowInput: true,
        onChange: () => {
          const all = Array.from(document.querySelectorAll('.header-date-input')).map((i) => i.value || '');
          setDateHeaders(all);
          persistDateHeaders(all);
        },
        onClose: () => {
          const all = Array.from(document.querySelectorAll('.header-date-input')).map((i) => i.value || '');
          setDateHeaders(all);
          persistDateHeaders(all);
        },
      });
      datePickerElsRef.current.set(input, fp);
    });

    return () => {
      datePickerElsRef.current.forEach((fp) => fp.destroy());
      datePickerElsRef.current.clear();
    };
  }, [wwColumnCount, ptColumnCount, currentSubject, currentTerm, currentSchoolYear]);

  const rows = useMemo(() => records.map((r) => ({ ...r, computed: computeRow(r) })), [records, wwHps, ptHps, qaHps]);

  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }} className="min-h-screen bg-[#f6fbf9] text-[#153b2e] overflow-x-hidden antialiased">
      {isLoading && (
        <div className={`fixed inset-0 w-full h-full bg-white/90 backdrop-blur-xs z-[9998] flex flex-col items-center justify-center transition-opacity duration-500 ${isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
          <div className="w-[55px] h-[55px] border-4 border-[#e6f5ef] border-t-[#0f7b5a] rounded-full animate-spin" />
          <div className="mt-[18px] font-semibold text-[#0b5e42] text-base tracking-[0.05em]">Loading Class Record</div>
          <div className="mt-1.5 text-slate-400 text-xs">Preparing your gradebook...</div>
        </div>
      )}

      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-[#0b2e21]/40 backdrop-blur-xs z-[1070] lg:hidden transition-opacity duration-300" />
      )}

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
          <a href="/class-record" onClick={() => setSidebarOpen(false)} className="text-[#0b5e42] bg-white font-bold shadow-[0_8px_20px_rgba(0,0,0,0.18),0_2px_4px_rgba(0,0,0,0.06)] px-5 py-3 mx-3.5 my-1 rounded-[20px] flex items-center gap-3.5 text-[0.92rem] no-underline transition-all">
            <CalendarDays className="w-[1.4rem] h-[1.15rem] text-[#0b5e42]" strokeWidth={2} />Class Record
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

      <div id="main-content" className="lg:ml-[292px] p-3 sm:p-5 md:p-6 lg:p-10 min-h-screen transition-all duration-300">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <button type="button" onClick={(e) => { e.stopPropagation(); setSidebarOpen((p) => !p); }} aria-label="Toggle sidebar" className="lg:hidden bg-white hover:bg-[#e6f5ef] text-[#0b5e42] border border-[#d0e6dd] px-3 py-2 rounded-xl shadow-xs cursor-pointer transition-all">
              <Menu className="w-6 h-6 text-[#0b5e42]" strokeWidth={2.2} />
            </button>
            <div>
              <h3 className="font-bold mb-0 text-[#0b5e42] text-xl sm:text-2xl">Class Record</h3>
              <p className="text-slate-500 text-xs sm:text-sm mb-0">DepEd-compliant electronic class record.</p>
            </div>
          </div>
        </div>

        {showSuccessAlert && (
          <div role="alert" className="bg-[#ddf3ea] text-[#0b5e42] rounded-2xl p-4 mb-6 shadow-xs flex items-center justify-between gap-3">
            <div className="flex items-center">
              <CheckCircle2 className="me-3 w-6 h-6 text-[#0f7b5a] shrink-0" strokeWidth={2.2} />
              <div><strong>Success!</strong> {successMsg}</div>
            </div>
            <button onClick={() => setShowSuccessAlert(false)} aria-label="Close" className="text-[#0b5e42]/70 hover:text-[#0b5e42] bg-transparent border-0 cursor-pointer">
              <X className="w-5 h-5" strokeWidth={2.5} />
            </button>
          </div>
        )}

        {errorMsg && (
          <div role="alert" className="bg-red-100 text-red-800 rounded-2xl p-4 mb-6 shadow-xs flex items-center justify-between gap-3">
            <div>{errorMsg}</div>
            <button onClick={() => setErrorMsg('')} className="text-red-800 bg-transparent border-0 cursor-pointer">
              <X className="w-5 h-5" strokeWidth={2.5} />
            </button>
          </div>
        )}

        <div className="bg-white rounded-[20px] sm:rounded-[28px] border border-[#d0e6dd] shadow-[0_12px_30px_-8px_rgba(11,94,66,0.06)] p-4 sm:p-6 md:p-8 mb-6 transition-all">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0b5e42] mb-1.5">Year Level</label>
              <select value={yearLevel} onChange={(e) => setYearLevel(e.target.value)} className="w-full rounded-xl border border-[#d0e6dd] bg-white font-medium text-sm px-3 py-2.5 focus:outline-none focus:border-[#14b789] focus:ring-4 focus:ring-[#14b789]/15">
                {YEARS.map((y) => (<option key={y}>{y}</option>))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0b5e42] mb-1.5">School Year</label>
              <select value={currentSchoolYear} onChange={(e) => handleSchoolYearChange(e.target.value)} className="w-full rounded-xl border border-[#d0e6dd] bg-white font-medium text-sm px-3 py-2.5 focus:outline-none focus:border-[#14b789] focus:ring-4 focus:ring-[#14b789]/15">
                {SCHOOL_YEARS.map((sy) => (<option key={sy} value={sy}>S.Y {sy}</option>))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0b5e42] mb-1.5">Quarter Selection</label>
              <select value={currentTerm} onChange={(e) => handleTermChange(e.target.value)} className="w-full rounded-xl border border-[#d0e6dd] bg-white font-bold text-sm px-3 py-2.5 text-[#0f7b5a] focus:outline-none focus:border-[#14b789] focus:ring-4 focus:ring-[#14b789]/15">
                {TERMS.map((t, i) => (
                  <option key={t} value={t}>{['1st','2nd','3rd','4th'][i]} Quarter</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0b5e42] mb-1.5">Subject Area</label>
              <div className="flex rounded-2xl overflow-hidden border border-[#d0e6dd] h-[42px]">
                {SUBJECTS.map((s) => {
                  const isActive = s === currentSubject;
                  const st = SUBJECT_STYLES[s];
                  return (
                    <button
                      key={s}
                      onClick={() => handleSubjectChange(s)}
                      className={`flex-1 text-[0.7rem] sm:text-xs font-semibold px-1 transition-all ${isActive ? 'ring-2 ring-inset ring-[#0b5e42] brightness-90' : ''}`}
                      style={{ background: isActive ? st.active.bg : st.idle.bg, color: isActive ? st.active.color : st.idle.color }}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[20px] sm:rounded-[28px] border border-[#d0e6dd] shadow-[0_12px_30px_-8px_rgba(11,94,66,0.06)] p-4 sm:p-6 md:p-8 mb-8 transition-all">
          <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
            <h5 className="font-bold mb-0 text-[#0b5e42] flex items-center gap-2 flex-wrap text-sm sm:text-base">
              <Grid3X3 className="w-5 h-5 text-[#0f7b5a]" strokeWidth={2.2} />
              E-Class Record Engine
              <span className="inline-block bg-[#e6f5ef] text-[#0b5e42] font-semibold px-3 py-1 rounded-[40px] text-xs">
                {currentSubject} - {currentTerm} Quarter <span className="ml-1">({currentSchoolYear})</span>
              </span>
            </h5>
            <div className="flex gap-2 flex-wrap">
              <button onClick={handleSaveGrades} disabled={savingGrades} className="inline-flex items-center gap-1.5 bg-[#14b789] hover:bg-[#0b5e42] disabled:opacity-60 text-white font-semibold text-xs px-4 py-2 rounded-[60px] transition-all hover:-translate-y-0.5">
                {savingGrades ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Save Grades
              </button>
              <button onClick={addStudentRow} className="inline-flex items-center gap-1.5 bg-[#0f7b5a] hover:bg-[#0b5e42] text-white font-semibold text-xs px-4 py-2 rounded-[60px] transition-all hover:-translate-y-0.5">
                <UserPlus className="w-3.5 h-3.5" /> Add Student
              </button>
              <button onClick={addWwColumn} title="Add new date column" className="inline-flex items-center gap-1.5 bg-[#0f7b5a] hover:bg-[#0b5e42] text-white font-semibold text-xs px-4 py-2 rounded-[60px] transition-all hover:-translate-y-0.5">
                <PlusCircle className="w-3.5 h-3.5" /> Add Column
              </button>
            </div>
          </div>

          <div ref={wrapperRef} className="relative overflow-auto rounded-2xl border border-[#d0e6dd] bg-white" style={{ maxHeight: '70vh', minHeight: '400px' }}>
            <table className="border-separate border-spacing-0 w-full text-[11px] min-w-[1400px]">
              <thead>
                <tr>
                  <th rowSpan={2} className="sticky left-0 z-[3] bg-[#e6f5ef] border-r border-b border-[#d0e6dd] p-1.5 text-[0.7rem] uppercase text-[#0b5e42] min-w-[40px] w-[40px]">No.</th>
                  <th rowSpan={2} className="sticky left-[40px] z-[3] bg-white border-r border-b border-[#d0e6dd] text-left px-2 py-1.5 text-[0.7rem] uppercase text-[#0b5e42] min-w-[180px] max-w-[180px]">Learner's Name</th>
                  <th colSpan={wwColumnCount + 3} style={{ background: '#fce4e4', color: '#a13d3d', minWidth: 50 }} className="border-r border-b border-[#d0e6dd] p-1.5 text-[0.7rem] uppercase">WRITTEN WORKS (40%)</th>
                  <th colSpan={ptColumnCount + 3} style={{ background: '#fff3e0', color: '#b85a00', minWidth: 50 }} className="border-r border-b border-[#d0e6dd] p-1.5 text-[0.7rem] uppercase">PERFORMANCE TASK (40%)</th>
                  <th colSpan={3} style={{ background: '#d4edda', color: '#0a5e3a', minWidth: 50 }} className="border-r border-b border-[#d0e6dd] p-1.5 text-[0.7rem] uppercase">QUARTER ASSESSMENT (20%)</th>
                  <th rowSpan={2} className="border-r border-b border-[#d0e6dd] p-1.5 text-[0.7rem] uppercase min-w-[60px]" style={{ background: '#e6f5ef', color: '#0b5e42', fontWeight: 700 }}>Initial Grade</th>
                  <th rowSpan={2} className="border-r border-b border-[#d0e6dd] p-1.5 text-[0.7rem] uppercase min-w-[60px]" style={{ background: '#0f7b5a', color: 'white', fontWeight: 700 }}>Final Grade</th>
                </tr>
                <tr className="text-[9px]">
                  {Array.from({ length: wwColumnCount }).map((_, i) => (
                    <th key={`wwh-${i}`} className="border-r border-b border-[#d0e6dd] p-0.5 min-w-[55px]" style={{ background: '#e6f5ef' }}>
                      <input type="text" className="header-date-input w-full bg-transparent border-0 outline-none text-center text-[9px] font-semibold text-[#0b5e42] cursor-pointer px-0.5 py-1 rounded min-w-[55px]" placeholder="MM-DD" defaultValue={dateHeaders[i] || ''} />
                    </th>
                  ))}
                  <th style={{ background: '#fce4e4', minWidth: 50 }} className="border-r border-b border-[#d0e6dd] p-0.5">
                    <button type="button" onClick={addWwColumn} title="Add Written Works column" className="w-5 h-5 rounded-full bg-[#0f7b5a] hover:bg-[#0b5e42] text-white inline-flex items-center justify-center transition-all hover:scale-110"><Plus className="w-3 h-3" strokeWidth={3} /></button>
                  </th>
                  <th className="border-r border-b border-[#d0e6dd] p-1 text-[0.7rem] min-w-[40px]" style={{ background: '#d0e6dd', fontWeight: 700 }}>Total</th>
                  <th className="border-r border-b border-[#d0e6dd] p-1 text-[0.7rem] min-w-[40px]" style={{ background: '#d0e6dd', fontWeight: 700 }}>PS</th>

                  {Array.from({ length: ptColumnCount }).map((_, i) => (
                    <th key={`pth-${i}`} className="border-r border-b border-[#d0e6dd] p-0.5 min-w-[55px]" style={{ background: '#e6f5ef' }}>
                      <input type="text" className="header-date-input w-full bg-transparent border-0 outline-none text-center text-[9px] font-semibold text-[#0b5e42] cursor-pointer px-0.5 py-1 rounded min-w-[55px]" placeholder="MM-DD" defaultValue={dateHeaders[wwColumnCount + i] || ''} />
                    </th>
                  ))}
                  <th style={{ background: '#fff3e0', minWidth: 50 }} className="border-r border-b border-[#d0e6dd] p-0.5">
                    <button type="button" onClick={addPtColumn} title="Add Performance Task column" className="w-5 h-5 rounded-full bg-[#0f7b5a] hover:bg-[#0b5e42] text-white inline-flex items-center justify-center transition-all hover:scale-110"><Plus className="w-3 h-3" strokeWidth={3} /></button>
                  </th>
                  <th className="border-r border-b border-[#d0e6dd] p-1 text-[0.7rem] min-w-[40px]" style={{ background: '#d0e6dd', fontWeight: 700 }}>Total</th>
                  <th className="border-r border-b border-[#d0e6dd] p-1 text-[0.7rem] min-w-[40px]" style={{ background: '#d0e6dd', fontWeight: 700 }}>PS</th>

                  <th className="border-r border-b border-[#d0e6dd] p-0.5 min-w-[50px]">
                    <input type="text" className="header-date-input w-full bg-transparent border-0 outline-none text-center text-[9px] font-semibold text-[#0b5e42] cursor-pointer px-0.5 py-1 rounded min-w-[55px]" placeholder="MM-DD" defaultValue={dateHeaders[wwColumnCount + ptColumnCount] || ''} />
                  </th>
                  <th className="border-r border-b border-[#d0e6dd] p-1 text-[0.7rem] min-w-[40px]" style={{ background: '#d0e6dd', fontWeight: 700 }}>20%</th>
                  <th className="border-r border-b border-[#d0e6dd] p-1 text-[0.7rem] min-w-[40px]" style={{ background: '#d0e6dd', fontWeight: 700 }}>WS</th>
                </tr>
                <tr style={{ background: '#e6f5ef', fontWeight: 700, color: '#0b5e42' }}>
                  <td className="sticky left-0 z-[2] border-r border-b border-[#d0e6dd] p-1 min-w-[40px]" style={{ background: '#c4dfd3' }}>-</td>
                  <td className="sticky left-[40px] z-[2] border-r border-b border-[#d0e6dd] px-2 py-1 text-left text-[0.75rem] min-w-[180px]" style={{ background: '#c4dfd3' }}>Highest Possible Score</td>
                  {Array.from({ length: wwColumnCount }).map((_, i) => (
                    <td key={`wwhps-${i}`} className="border-r border-b border-[#d0e6dd] p-0.5 min-w-[45px]">
                      <input type="text" className="excel-input w-full bg-transparent border-0 outline-none text-center text-[12px] px-0.5 py-1 rounded focus:bg-[#e6f5ef] focus:font-semibold" value={wwHps[i] ?? '0'}
                        onChange={(e) => { const n = [...wwHps]; n[i] = e.target.value; setWwHps(n); const p = ensureStorePath(); p[0] = p[0] || {}; p[0].ww_hps = n.join(','); }}
                        onBlur={() => persistHps('ww')}
                      />
                    </td>
                  ))}
                  <td className="border-r border-b border-[#d0e6dd] p-1 min-w-[50px]" style={{ background: '#c4dfd3' }} />
                  <td className="border-r border-b border-[#d0e6dd] p-1 text-center min-w-[40px]" style={{ background: '#c4dfd3' }}>{wwHps.reduce((a, b) => a + (parseFloat(b) || 0), 0)}</td>
                  <td className="border-r border-b border-[#d0e6dd] p-1 text-center text-[0.7rem] min-w-[40px]" style={{ background: '#c4dfd3' }}>100%</td>

                  {Array.from({ length: ptColumnCount }).map((_, i) => (
                    <td key={`pthps-${i}`} className="border-r border-b border-[#d0e6dd] p-0.5 min-w-[45px]">
                      <input type="text" className="excel-input w-full bg-transparent border-0 outline-none text-center text-[12px] px-0.5 py-1 rounded focus:bg-[#e6f5ef] focus:font-semibold" value={ptHps[i] ?? '0'}
                        onChange={(e) => { const n = [...ptHps]; n[i] = e.target.value; setPtHps(n); const p = ensureStorePath(); p[0] = p[0] || {}; p[0].pt_hps = n.join(','); }}
                        onBlur={() => persistHps('pt')}
                      />
                    </td>
                  ))}
                  <td className="border-r border-b border-[#d0e6dd] p-1 min-w-[50px]" style={{ background: '#c4dfd3' }} />
                  <td className="border-r border-b border-[#d0e6dd] p-1 text-center min-w-[40px]" style={{ background: '#c4dfd3' }}>{ptHps.reduce((a, b) => a + (parseFloat(b) || 0), 0)}</td>
                  <td className="border-r border-b border-[#d0e6dd] p-1 text-center text-[0.7rem] min-w-[40px]" style={{ background: '#c4dfd3' }}>100%</td>

                  <td className="border-r border-b border-[#d0e6dd] p-0.5 min-w-[50px]">
                    <input type="text" className="excel-input w-full bg-transparent border-0 outline-none text-center text-[12px] px-0.5 py-1 rounded focus:bg-[#e6f5ef] focus:font-semibold" value={qaHps}
                      onChange={(e) => { setQaHps(e.target.value); const p = ensureStorePath(); p[0] = p[0] || {}; p[0].qa_hps = e.target.value; }}
                      onBlur={() => persistHps('qa')}
                    />
                  </td>
                  <td className="border-r border-b border-[#d0e6dd] p-1 text-center text-[0.7rem] min-w-[40px]" style={{ background: '#c4dfd3' }}>100%</td>
                  <td className="border-r border-b border-[#d0e6dd] p-1 text-center text-[0.7rem] min-w-[40px]" style={{ background: '#c4dfd3' }}>20%</td>
                  <td className="border-r border-b border-[#d0e6dd] p-1 text-center min-w-[40px]" style={{ background: '#c4dfd3' }}>-</td>
                  <td className="border-r border-b border-[#d0e6dd] p-1 text-center min-w-[60px]" style={{ background: '#0f7b5a', color: 'white' }}>-</td>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={wwColumnCount + ptColumnCount + 9} className="text-center py-8 text-[#8aa79b] text-sm">No students yet. Click "Add Student" to begin.</td></tr>
                ) : rows.map((r, idx) => {
                  const c = r.computed;
                  const wwScoresArr = (r.ww_scores || '').split(',');
                  const ptScoresArr = (r.pt_scores || '').split(',');
                  return (
                    <tr key={r.rowId} className="hover:bg-[#f4fcf9]">
                      <td className="sticky left-0 z-[1] border-r border-b border-[#d0e6dd] p-1 text-center font-semibold text-slate-400 min-w-[40px]" style={{ background: '#e6f5ef' }}>{idx + 1}</td>
                      <td className="sticky left-[40px] z-[1] border-r border-b border-[#d0e6dd] p-0 min-w-[180px] max-w-[180px]" style={{ background: 'white' }}>
                        <input type="text" className="w-full bg-transparent border-0 outline-none text-left ps-2 py-1.5 font-medium text-slate-800 text-[12px]" value={r.first_name || ''}
                          onChange={(e) => updateRecordField(r.rowId, 'first_name', e.target.value)}
                          onBlur={() => {
                            if (r.studentId > 0) {
                              const fd = new FormData();
                              fd.append('student_id', r.studentId);
                              fd.append('first_name', r.first_name);
                              fetch(`${API_URL}?action=update_student_name`, { method: 'POST', mode: 'cors', credentials: 'include', body: fd }).catch(() => {});
                            }
                            saveRowToServer(r.rowId, 'first_name', r.first_name);
                          }}
                          placeholder="Enter Name..."
                        />
                      </td>
                      {Array.from({ length: wwColumnCount }).map((_, i) => (
                        <td key={`wws-${i}`} className="border-r border-b border-[#d0e6dd] p-0.5 min-w-[45px]">
                          <input type="text" className="excel-input w-full bg-transparent border-0 outline-none text-center text-[12px] px-0.5 py-1 rounded focus:bg-[#e6f5ef] focus:font-semibold" value={wwScoresArr[i] || ''}
                            onChange={(e) => {
                              const n = [...wwScoresArr]; n[i] = e.target.value;
                              updateRecordField(r.rowId, 'ww_scores', n.join(','));
                            }}
                            onBlur={() => saveRowToServer(r.rowId, 'ww_scores', r.ww_scores)}
                          />
                        </td>
                      ))}
                      <td className="border-r border-b border-[#d0e6dd] p-1 min-w-[50px]" style={{ background: '#fce4e4', opacity: 0.3 }} />
                      <td className="border-r border-b border-[#d0e6dd] p-1 text-center font-semibold min-w-[40px]" style={{ background: '#e6f5ef' }}>{c.wwTotal}</td>
                      <td className="border-r border-b border-[#d0e6dd] p-1 text-center font-semibold min-w-[40px]" style={{ background: '#e6f5ef' }}>{c.wwPS.toFixed(2)}</td>

                      {Array.from({ length: ptColumnCount }).map((_, i) => (
                        <td key={`pts-${i}`} className="border-r border-b border-[#d0e6dd] p-0.5 min-w-[45px]">
                          <input type="text" className="excel-input w-full bg-transparent border-0 outline-none text-center text-[12px] px-0.5 py-1 rounded focus:bg-[#e6f5ef] focus:font-semibold" value={ptScoresArr[i] || ''}
                            onChange={(e) => {
                              const n = [...ptScoresArr]; n[i] = e.target.value;
                              updateRecordField(r.rowId, 'pt_scores', n.join(','));
                            }}
                            onBlur={() => saveRowToServer(r.rowId, 'pt_scores', r.pt_scores)}
                          />
                        </td>
                      ))}
                      <td className="border-r border-b border-[#d0e6dd] p-1 min-w-[50px]" style={{ background: '#fff3e0', opacity: 0.3 }} />
                      <td className="border-r border-b border-[#d0e6dd] p-1 text-center font-semibold min-w-[40px]" style={{ background: '#e6f5ef' }}>{c.ptTotal}</td>
                      <td className="border-r border-b border-[#d0e6dd] p-1 text-center font-semibold min-w-[40px]" style={{ background: '#e6f5ef' }}>{c.ptPS.toFixed(2)}</td>

                      <td className="border-r border-b border-[#d0e6dd] p-0.5 min-w-[50px]">
                        <input type="text" className="excel-input w-full bg-transparent border-0 outline-none text-center text-[12px] px-0.5 py-1 rounded focus:bg-[#e6f5ef] focus:font-semibold" value={r.qa_score || ''}
                          onChange={(e) => updateRecordField(r.rowId, 'qa_score', e.target.value)}
                          onBlur={() => saveRowToServer(r.rowId, 'qa_score', r.qa_score)}
                        />
                      </td>
                      <td className="border-r border-b border-[#d0e6dd] p-1 text-center font-semibold min-w-[40px]" style={{ background: '#e6f5ef' }}>{c.qaPS.toFixed(2)}</td>
                      <td className="border-r border-b border-[#d0e6dd] p-1 text-center font-semibold min-w-[40px]" style={{ background: '#e6f5ef' }}>{c.qaWeighted.toFixed(2)}</td>
                      <td className="border-r border-b border-[#d0e6dd] p-1 text-center font-bold min-w-[60px]" style={{ background: '#e6f5ef', color: '#0b5e42' }}>{c.initialGrade.toFixed(2)}</td>
                      <td className="border-r border-b border-[#d0e6dd] p-1 text-center font-bold min-w-[60px]" style={{ background: c.finalGrade >= 75 ? '#d4edda' : '#fce4e4', color: c.finalGrade >= 75 ? '#0a5e3a' : '#a13d3d' }}>{c.finalGrade}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
