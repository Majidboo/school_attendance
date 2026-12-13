import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import Index from './index.jsx';
import StudentDashboard from './StudentDashboard.jsx';
import ViewGrades from './ViewGrades.jsx';
import Alerts from './Alerts.jsx';
import Logout from './Logout.jsx';
import AdminDashboard from './AdminDashboard.jsx';
import ManageGrades from './ManageGrades.jsx';
import ClassRecord from './ClassRecord.jsx'; // NEW — was missing, caused ClassRecord undefined
import Announcements from './Announcements.jsx';
import EditStudent from './EditStudent.jsx';
import EditGrades from './EditGrades.jsx'

const rawPath = window.location.pathname.replace(/\/+$/, '') || '/';
const path = rawPath.replace(/^\/attendance(?=\/|$)/, '') || '/';

function RootComponent() {
  if (path === '/student-dashboard') {
    return <StudentDashboard />;
  }
  if (path === '/view-grades') {
    return <ViewGrades />;
  }
  if (path === '/alerts') {
    return <Alerts />;
  }
  if (path === '/logout') {
    return <Logout />;
  }
  if (path === '/class-record' || path === '/admin/attendance_list.php') {
    return <ClassRecord />; // NEW
  }
  if (path === '/manage-grades' || path === '/manage_web/manage_grades.php') {
    return <ManageGrades />; // NEW
  }
  if (path === '/announcements' || path === '/admin/admin_messages.php') {
  return <Announcements />; // NEW
 }
 if (path === '/edit-student' || path === '/edit_student/edit_student.php') {
  return <EditStudent />; // NEW
}
if (path === '/edit-grades' || path === '/edit_student/edit_grades.php') {
  return <EditGrades />; // NEW
}
  if (
    path === '/admin-dashboard' ||
    path === '/manage_web/manage_students.php' ||
    path === '/manage_web/manage_student.php'
  ) {
    return <AdminDashboard />;
  }
  return <Index />;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RootComponent />
  </StrictMode>
);