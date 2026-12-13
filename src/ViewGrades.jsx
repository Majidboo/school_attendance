// === FILE: src/ViewGrades.jsx ===
import { useState, useEffect, useRef } from 'react';
import html2pdf from 'html2pdf.js';

const PHP_BASE_URL = 'http://localhost/attendance';
const GRADES_API_URL = `${PHP_BASE_URL}/student_attendance/view_grades.php?format=json`;

const DEFAULT_PERIODS = ['First', 'Second', 'Third', 'Fourth'];
const DEFAULT_SUBJECTS = [
  'Filipino',
  'English',
  'Math',
  'Science',
  'Values and Art',
];

const DEFAULT_LOV_DATA = {
  'Maka-Diyos': {
    'Expresses spiritual beliefs while respecting others': {
      First: 'AO',
      Second: 'AO',
      Third: 'SO',
      Fourth: 'AO',
    },
    'Upholds ethical principles and truth': {
      First: 'AO',
      Second: 'SO',
      Third: 'AO',
      Fourth: 'AO',
    },
  },
  Makakalikasan: {
    'Cares for the environment and uses resources wisely': {
      First: 'AO',
      Second: 'AO',
      Third: 'AO',
      Fourth: 'SO',
    },
  },
};

export default function ViewGrades() {
  const [studentName, setStudentName] = useState('Student');
  const [faceImage, setFaceImage] = useState(`${PHP_BASE_URL}/assets/no-photo.png`);
  const [periods, setPeriods] = useState(DEFAULT_PERIODS);
  const [subjects, setSubjects] = useState(DEFAULT_SUBJECTS);
  const [gradesBySubject, setGradesBySubject] = useState({});
  const [generalQuarterAverages, setGeneralQuarterAverages] = useState({
    First: null,
    Second: null,
    Third: null,
    Fourth: null,
  });
  const [generalFinalAverage, setGeneralFinalAverage] = useState(null);
  const [generalFinalRemark, setGeneralFinalRemark] = useState('');
  const [lovData, setLovData] = useState(DEFAULT_LOV_DATA);
  const [isDownloading, setIsDownloading] = useState(false);

  const reportRef = useRef(null);

  useEffect(() => {
    fetch(GRADES_API_URL, {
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
          if (data.face_image) {
            const normalizedImg = String(data.face_image).replace(/\\/g, '/');
            const resolvedImg =
              normalizedImg.startsWith('http') || normalizedImg.startsWith('/')
                ? normalizedImg
                : `${PHP_BASE_URL}/student_attendance/${normalizedImg}`;
            setFaceImage(resolvedImg);
          }
          if (Array.isArray(data.periods) && data.periods.length > 0) {
            setPeriods(data.periods);
          }
          if (Array.isArray(data.subjects) && data.subjects.length > 0) {
            setSubjects(data.subjects);
          }
          setGradesBySubject(data.grades_by_subject ?? {});
          setGeneralQuarterAverages(
            data.general_quarter_averages ?? {
              First: null,
              Second: null,
              Third: null,
              Fourth: null,
            }
          );
          setGeneralFinalAverage(data.general_final_average ?? null);
          setGeneralFinalRemark(data.general_final_remark ?? '');
          if (data.lov_data && typeof data.lov_data === 'object') {
            setLovData(data.lov_data);
          }
        } else if (data.redirect) {
          window.location.href = `${PHP_BASE_URL}/${data.redirect}`;
        }
      })
      .catch(() => {
        // Keep defaults if unreachable during UI testing
      });
  }, []);

  const handleDownloadPDF = () => {
    if (!reportRef.current) return;
    setIsDownloading(true);

    const options = {
      margin: 10,
      filename: `Academic_Report_${studentName}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    };

    html2pdf()
      .from(reportRef.current)
      .set(options)
      .save()
      .finally(() => {
        setIsDownloading(false);
      });
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans pb-28 text-slate-800 print:bg-white print:pb-0">
      <div ref={reportRef}>
        {/* Emerald Header */}
        <header className="bg-gradient-to-br from-[#065f46] to-[#10b981] text-white rounded-b-[25px] py-8 px-4 shadow-sm mb-6 print:rounded-none print:bg-[#065f46]">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <div className="flex items-center">
              <img
                src={faceImage}
                alt="Profile Picture"
                className="w-[60px] h-[60px] rounded-full object-cover border-[3px] border-white/30 hover:scale-105 hover:border-white/80 transition-all duration-300 mr-3.5 shadow-sm"
              />
              <div>
                <h5 className="text-lg font-bold leading-tight mb-0.5">
                  Academic Report
                </h5>
                <small className="text-xs opacity-75 block">{studentName}</small>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleDownloadPDF}
                disabled={isDownloading}
                className="bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-bold rounded-full px-4 py-2 shadow-sm hover:-translate-y-0.5 transition-all cursor-pointer print:hidden inline-flex items-center gap-1.5"
              >
                <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
                <span>{isDownloading ? 'EXPORTING...' : 'DOWNLOAD'}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4">
          {/* Learning Achievement Header & Dashboard Link */}
          <div className="flex justify-between items-center mb-3 print:hidden">
            <h6 className="font-bold text-slate-500 text-sm mb-0 flex items-center">
              <svg className="w-4 h-4 mr-2 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0112 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125M3.375 8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m17.25-3.75h-7.5c-.621 0-1.125.504-1.125 1.125m8.625-1.125c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M12 10.875v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 10.875c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125m1.125-1.125h2.25m-2.25 0h-7.5" />
              </svg>
              Learning Achievement
            </h6>
            <a
              href="/student-dashboard"
              className="text-slate-500 hover:text-emerald-600 text-xs no-underline transition-colors inline-flex items-center gap-1"
            >
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
              <span>Dashboard</span>
            </a>
          </div>

          {/* Learning Achievement Table */}
          <div className="overflow-x-auto bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow mb-6">
            <table className="w-full border-collapse text-[13.6px]">
              <thead className="bg-slate-100 text-slate-800">
                <tr>
                  <th
                    rowSpan={2}
                    className="border border-slate-200 p-2 text-left font-semibold align-middle"
                  >
                    Learning Areas
                  </th>
                  <th
                    colSpan={4}
                    className="border border-slate-200 p-2 text-center font-semibold"
                  >
                    Quarter
                  </th>
                  <th
                    rowSpan={2}
                    className="border border-slate-200 p-2 text-center font-semibold align-middle"
                  >
                    Final
                  </th>
                  <th
                    rowSpan={2}
                    className="border border-slate-200 p-2 text-left font-semibold align-middle"
                  >
                    Remarks
                  </th>
                </tr>
                <tr className="text-center text-xs">
                  <th className="border border-slate-200 p-2 font-semibold">1</th>
                  <th className="border border-slate-200 p-2 font-semibold">2</th>
                  <th className="border border-slate-200 p-2 font-semibold">3</th>
                  <th className="border border-slate-200 p-2 font-semibold">4</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map((subject) => {
                  const data = gradesBySubject[subject] || {};
                  const scores = data.scores || {};
                  return (
                    <tr key={subject} className="hover:bg-slate-50/70">
                      <td className="border border-slate-200 p-2 font-bold align-middle">
                        {subject}
                      </td>
                      {periods.map((p) => (
                        <td
                          key={p}
                          className="border border-slate-200 p-2 text-center text-blue-600 align-middle"
                        >
                          {scores[p] ?? ''}
                        </td>
                      ))}
                      <td className="border border-slate-200 p-2 text-center font-bold text-emerald-600 align-middle">
                        {data.final_grade ?? ''}
                      </td>
                      <td className="border border-slate-200 p-2 text-xs font-bold align-middle">
                        {data.remark ?? ''}
                      </td>
                    </tr>
                  );
                })}

                <tr className="bg-cyan-100/70 font-bold text-slate-900">
                  <td className="border border-slate-200 p-2 align-middle">
                    General Average
                  </td>
                  {periods.map((p) => (
                    <td
                      key={p}
                      className="border border-slate-200 p-2 text-center align-middle"
                    >
                      {generalQuarterAverages[p] ?? ''}
                    </td>
                  ))}
                  <td className="border border-slate-200 p-2 text-center text-red-600 align-middle">
                    {generalFinalAverage ?? ''}
                  </td>
                  <td className="border border-slate-200 p-2 align-middle">
                    {generalFinalAverage ? generalFinalRemark : ''}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Grading Scale & Value Marking Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
            {/* Grading Scale Card */}
            <div className="bg-white rounded-2xl shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all p-4">
              <h6 className="font-bold text-emerald-600 text-sm mb-3 flex items-center">
                <svg className="w-4 h-4 mr-2 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                </svg>
                Grading Scale
              </h6>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead className="text-slate-400 text-left">
                    <tr>
                      <th className="py-1.5 pr-2 font-semibold">Descriptor</th>
                      <th className="py-1.5 px-2 font-semibold">Scale</th>
                      <th className="py-1.5 pl-2 font-semibold">Remark</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-1.5 pr-2">Outstanding</td>
                      <td className="py-1.5 px-2">90-100</td>
                      <td className="py-1.5 pl-2 text-emerald-600 font-bold">
                        Passed
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1.5 pr-2">Very Satisfactory</td>
                      <td className="py-1.5 px-2">85-89</td>
                      <td className="py-1.5 pl-2 text-emerald-600">Passed</td>
                    </tr>
                    <tr>
                      <td className="py-1.5 pr-2">Satisfactory</td>
                      <td className="py-1.5 px-2">80-84</td>
                      <td className="py-1.5 pl-2 text-emerald-600">Passed</td>
                    </tr>
                    <tr>
                      <td className="py-1.5 pr-2">Fairly Satisfactory</td>
                      <td className="py-1.5 px-2">75-79</td>
                      <td className="py-1.5 pl-2 text-emerald-600">Passed</td>
                    </tr>
                    <tr>
                      <td className="py-1.5 pr-2">Did Not Meet Expectations</td>
                      <td className="py-1.5 px-2">Below 75</td>
                      <td className="py-1.5 pl-2 text-red-600 font-bold">
                        Failed
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Value Marking Card */}
            <div className="bg-white rounded-2xl shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all p-4">
              <h6 className="font-bold text-blue-600 text-sm mb-3 flex items-center">
                <svg className="w-4 h-4 mr-2 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                </svg>
                Value Marking
              </h6>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/60 hover:-translate-y-0.5 rounded-xl text-center transition-all">
                  <span className="block font-bold text-emerald-600 text-sm">
                    AO
                  </span>
                  <small className="text-slate-500 text-xs">Always Observed</small>
                </div>
                <div className="p-2.5 border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/60 hover:-translate-y-0.5 rounded-xl text-center transition-all">
                  <span className="block font-bold text-blue-600 text-sm">
                    SO
                  </span>
                  <small className="text-slate-500 text-xs">
                    Sometimes Observed
                  </small>
                </div>
                <div className="p-2.5 border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/60 hover:-translate-y-0.5 rounded-xl text-center transition-all">
                  <span className="block font-bold text-amber-500 text-sm">
                    RO
                  </span>
                  <small className="text-slate-500 text-xs">Rarely Observed</small>
                </div>
                <div className="p-2.5 border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/60 hover:-translate-y-0.5 rounded-xl text-center transition-all">
                  <span className="block font-bold text-red-600 text-sm">
                    NO
                  </span>
                  <small className="text-slate-500 text-xs">Not Observed</small>
                </div>
              </div>
            </div>
          </div>

          {/* Learner's Observed Values Table */}
          <h6 className="font-bold text-slate-500 text-sm mt-8 mb-3 flex items-center">
            <svg className="w-4 h-4 mr-2 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Learner&apos;s Observed Values
          </h6>
          <div className="overflow-x-auto bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow mb-12">
            <table className="w-full border-collapse text-[13.6px]">
              <thead className="bg-slate-100 text-slate-800">
                <tr className="text-center">
                  <th className="border border-slate-200 p-2 text-left font-semibold">
                    Core Values / Behavior Statements
                  </th>
                  <th className="border border-slate-200 p-2 font-semibold">Q1</th>
                  <th className="border border-slate-200 p-2 font-semibold">Q2</th>
                  <th className="border border-slate-200 p-2 font-semibold">Q3</th>
                  <th className="border border-slate-200 p-2 font-semibold">Q4</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(lovData).map(([core, statements]) => (
                  <FragmentGroup
                    key={core}
                    core={core}
                    statements={statements}
                    periods={periods}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>

      {/* Fixed Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 flex justify-around py-2.5 z-[1000] print:hidden">
        <a
          href="/student-dashboard"
          className="text-center text-slate-500 hover:text-emerald-500 hover:-translate-y-0.5 text-xs no-underline transition-all flex flex-col items-center"
        >
          <svg className="w-5 h-5 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
          Dashboard
        </a>
        <a
          href="/view-grades"
          className="text-center text-emerald-500 font-bold text-xs no-underline hover:-translate-y-0.5 transition-all flex flex-col items-center"
        >
          <svg className="w-5 h-5 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Grades
        </a>
        <a
          href="/alerts"
          className="text-center text-slate-500 hover:text-emerald-500 hover:-translate-y-0.5 text-xs no-underline transition-all flex flex-col items-center"
        >
          <svg className="w-5 h-5 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
          </svg>
          Announcements
        </a>
        <a
          href={`${PHP_BASE_URL}/login_logout/lagout.php`}
          className="text-center text-slate-500 hover:text-emerald-500 hover:-translate-y-0.5 text-xs no-underline transition-all flex flex-col items-center"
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

function FragmentGroup({ core, statements, periods }) {
  return (
    <>
      <tr className="bg-slate-200/80">
        <td
          colSpan={5}
          className="border border-slate-200 p-2 font-bold text-xs text-slate-800"
        >
          {core}
        </td>
      </tr>
      {Object.entries(statements || {}).map(([text, ratings]) => (
        <tr key={text} className="hover:bg-slate-50/70">
          <td className="border border-slate-200 p-2 pl-6 text-xs text-slate-700">
            {text}
          </td>
          {periods.map((p) => (
            <td
              key={p}
              className="border border-slate-200 p-2 text-center text-emerald-600 font-bold text-xs"
            >
              {ratings?.[p] ?? ''}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}