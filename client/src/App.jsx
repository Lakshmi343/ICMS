

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';
import SystemSetup from './pages/setup/SystemSetup';
import Welcome from './pages/Welcome';
import AdminLayout from './components/admin/AdminLayout';
import DashboardOverview from './pages/admin/DashboardOverview';
import UserManagement from './pages/admin/UserManagement';
import DepartmentManagement from './pages/admin/DepartmentManagement';
import FeeManagement from './pages/admin/FeeManagement';
import ExamManagement from './pages/admin/ExamManagement';
import AdmissionAdmin from './pages/admin/AdmissionAdmin';
import ServicesAdmin from './pages/admin/ServicesAdmin';
import ReportsAnalytics from './pages/admin/ReportsAnalytics';
import SystemSettings from './pages/admin/SystemSettings';
import PlacementCell from './pages/admin/PlacementCell';
import AnnouncementManagement from './pages/admin/AnnouncementManagement';
import SubjectManagement from './pages/admin/SubjectManagement';
import About from './pages/About';
import Contact from './pages/Contact';
import Services from './pages/Services';
import Admission from './pages/Admission';
import Academics from './pages/Academics';
import ProtectedRoute from './components/ProtectedRoute';
import StudentLayout from './components/student/StudentLayout';
import StudentDashboard from './pages/student/StudentDashboard';
import StudentAnnouncements from './pages/student/StudentAnnouncements';
import StudentAttendance from './pages/student/StudentAttendance';
import StudentInternalMarks from './pages/student/StudentInternalMarks';
import SemesterRegistration from './pages/student/SemesterRegistration';
import AcademicRecords from './pages/student/AcademicRecords';
import PerformanceTracking from './pages/student/PerformanceTracking';
import FeeManagementStudent from './pages/student/FeeManagement';
import StudentExams from './pages/student/StudentExams';
import PlacementServices from './pages/student/PlacementServices';
import LeaveCommunication from './pages/student/LeaveCommunication';
import StudentProfile from './pages/student/StudentProfile';
import StudyNotesStudent from './pages/student/StudyNotesStudent';
import HostelManagement from "./pages/student/HostelManagement.jsx"
import StudentAssignments from './pages/student/StudentAssignments';
import TeacherLayout from './components/teacher/TeacherLayout';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TeacherAnnouncements from './pages/teacher/TeacherAnnouncements';
import ClassroomManager from './pages/teacher/ClassroomManager';
import Evaluation from './pages/teacher/Evaluation';
import StudyNotes from './pages/teacher/StudyNotes';
import LeaveRequests from './pages/teacher/LeaveRequests';
import TeacherStudents from './pages/teacher/TeacherStudents';
import TeacherNotifications from './pages/teacher/TeacherNotifications';
import TeacherAssignments from './pages/teacher/TeacherAssignments';
import TeacherAttendance from './pages/teacher/TeacherAttendance';
import TeacherInternalMarks from './pages/teacher/TeacherInternalMarks';
import TeacherSemesterRegistrations from './pages/teacher/TeacherSemesterRegistrations';
import TeacherAnalytics from './pages/teacher/TeacherAnalytics';
import MarksAttendance from './pages/teacher/MarksAttendance';
import SyllabusManager from './pages/teacher/SyllabusManager';
import CoursePlanManager from './pages/teacher/CoursePlanManager';
import TimetableManager from './pages/teacher/TimetableManager';
import StudentDues from './pages/teacher/StudentDues';
import StudentFeedback from './pages/teacher/StudentFeedback';
import HODLayout from './components/hod/HODLayout';
import HODDashboard from './pages/hod/HODDashboard';
import FacultyManagement from './pages/hod/FacultyManagement';
import StudentPerformance from './pages/hod/StudentPerformance';
import StudyNotesHOD from './pages/hod/StudyNotesHOD';
import HODSemesterRegistrations from './pages/hod/HODSemesterRegistrations';
import HODAnnouncements from './pages/hod/HODAnnouncements';
import TaskManagement from './pages/hod/TaskManagement';
import HODTimetableManager from './pages/hod/TimetableManager';
import AcademicMonitoring from './pages/hod/AcademicMonitoring';
import PlacementLayout from './components/placement/PlacementLayout';
import PlacementDashboard from './pages/placement/PlacementDashboard';
import PlacementAnnouncements from './pages/placement/PlacementAnnouncements';
import JobPostings from './pages/placement/JobPostings';
import PrincipalLayout from './components/principal/PrincipalLayout';
import PrincipalDashboard from './pages/principal/PrincipalDashboard';
import PrincipalAnnouncements from './pages/principal/PrincipalAnnouncements';
import AdminHostelMangmeent from './pages/admin/AdminHostelMangmeent.jsx';
import HODTasksPage from './pages/common/HODTasksPage';
import ForwardedFeeReports from './pages/common/ForwardedFeeReports';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/services" element={<Services />} />
          <Route path="/admission" element={<Admission />} />
          <Route path="/academics" element={<Academics />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/setup" element={<SystemSetup />} />
          <Route path="/welcome" element={<Welcome />} />

          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['SuperAdmin', 'Accounts']}>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<DashboardOverview />} />
            <Route path='users' element={<UserManagement />} />
            <Route path="departments" element={<DepartmentManagement />} />
            <Route path="fees" element={<FeeManagement />} />
            <Route path="exams" element={<ExamManagement />} />
            <Route path='hostel' element={<AdminHostelMangmeent />} />
            <Route path="admission" element={<AdmissionAdmin />} />
            <Route path="services" element={<ServicesAdmin />} />
            <Route path="services" element={<ServicesAdmin />} />
            <Route path="reports" element={<ReportsAnalytics />} />
            <Route path="placement" element={<PlacementCell />} />
            <Route path="announcements" element={<AnnouncementManagement />} />
            <Route path="subjects" element={<SubjectManagement />} />
            <Route path="settings" element={<SystemSettings />} />
            <Route path="fee-reports" element={<ForwardedFeeReports />} />
            <Route path="*" element={<DashboardOverview />} />
          </Route>


          <Route path="/student" element={
            <ProtectedRoute allowedRoles={['Student']}>
              <StudentLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="announcements" element={<StudentAnnouncements />} />
            <Route path="attendance" element={<StudentAttendance />} />
            <Route path="internal-marks" element={<StudentInternalMarks />} />
            <Route path="semester-registration" element={<SemesterRegistration />} />
            <Route path="academic-records" element={<AcademicRecords />} />
            <Route path="performance-tracking" element={<PerformanceTracking />} />
            <Route path="fee-management" element={<FeeManagementStudent />} />
            <Route path="exams" element={<StudentExams />} />
            <Route path="hostel-management" element={<HostelManagement />} />
            <Route path="placement-services" element={<PlacementServices />} />
            <Route path="leave-communication" element={<LeaveCommunication />} />
            <Route path="profile" element={<StudentProfile />} />
            <Route path="study-notes" element={<StudyNotesStudent />} />
            <Route path="assignments" element={<StudentAssignments />} />
            <Route path="tasks" element={<HODTasksPage isStudent={true} />} />
          </Route>

          <Route path="/teacher" element={
            <ProtectedRoute allowedRoles={['Teacher']}>
              <TeacherLayout />
            </ProtectedRoute>
          }>
            <Route index element={<React.Fragment><TeacherDashboard /></React.Fragment>} />
            <Route path="dashboard" element={<TeacherDashboard />} />
            <Route path="announcements" element={<TeacherAnnouncements />} />
            <Route path="classroom" element={<ClassroomManager />} />
            <Route path="evaluation" element={<Evaluation />} />
            <Route path="study-notes" element={<StudyNotes />} />
            <Route path="leave-requests" element={<LeaveRequests />} />
            <Route path="students" element={<TeacherStudents />} />
            <Route path="notifications" element={<TeacherNotifications />} />
            <Route path="assignments" element={<TeacherAssignments />} />
            <Route path="attendance" element={<TeacherAttendance />} />
            <Route path="internal-marks" element={<TeacherInternalMarks />} />
            <Route path="semester-registrations" element={<TeacherSemesterRegistrations />} />
            <Route path="marks-attendance" element={<MarksAttendance />} />
            <Route path="analytics" element={<TeacherAnalytics />} />
            <Route path="syllabus" element={<SyllabusManager />} />
            <Route path="course-plan" element={<CoursePlanManager />} />
            <Route path="timetable" element={<TimetableManager />} />
            <Route path="student-dues" element={<StudentDues />} />
            <Route path="feedback" element={<StudentFeedback />} />
            <Route path="tasks" element={<HODTasksPage isStudent={false} />} />
            <Route path="fee-reports" element={<ForwardedFeeReports />} />
          </Route>

          <Route path="/hod" element={
            <ProtectedRoute allowedRoles={['HOD']}>
              <HODLayout />
            </ProtectedRoute>
          }>
            <Route index element={<React.Fragment><HODDashboard /></React.Fragment>} />
            <Route path="dashboard" element={<HODDashboard />} />
            <Route path="announcements" element={<HODAnnouncements />} />
            <Route path="faculty" element={<FacultyManagement />} />
            <Route path="performance" element={<StudentPerformance />} />
            <Route path="study-notes" element={<StudyNotesHOD />} />
            <Route path="semester-registrations" element={<HODSemesterRegistrations />} />
            <Route path="timetable" element={<HODTimetableManager />} />
            <Route path="tasks" element={<TaskManagement />} />
            <Route path="fee-reports" element={<ForwardedFeeReports />} />

            <Route path="academic-monitoring" element={<AcademicMonitoring />} />
            <Route path="academics" element={<AcademicMonitoring />} />
            <Route path="approvals" element={<div className="p-8 text-center text-gray-500">Approvals Module Coming Soon</div>} />
          </Route>

          <Route path="/principal" element={
            <ProtectedRoute allowedRoles={['Principal']}>
              <PrincipalLayout />
            </ProtectedRoute>
          }>
            <Route index element={<React.Fragment><PrincipalDashboard /></React.Fragment>} />
            <Route path="dashboard" element={<PrincipalDashboard />} />
            <Route path="announcements" element={<PrincipalAnnouncements />} />

            <Route path="departments" element={<div className="p-8 text-center text-gray-500">Department Reports Coming Soon</div>} />
            <Route path="faculty" element={<div className="p-8 text-center text-gray-500">Faculty Performance Coming Soon</div>} />
            <Route path="students" element={<div className="p-8 text-center text-gray-500">Student Analytics Coming Soon</div>} />
            <Route path="placements" element={<div className="p-8 text-center text-gray-500">Placement Reports Coming Soon</div>} />
          </Route>

          <Route path="/placement" element={
            <ProtectedRoute allowedRoles={['PlacementOfficer']}>
              <PlacementLayout />
            </ProtectedRoute>
          }>
            <Route index element={<React.Fragment><PlacementDashboard /></React.Fragment>} />
            <Route path="dashboard" element={<PlacementDashboard />} />
            <Route path="announcements" element={<PlacementAnnouncements />} />
            <Route path="jobs" element={<JobPostings />} />

            <Route path="applications" element={<div className="p-8 text-center text-gray-500">Applications Module Coming Soon</div>} />
            <Route path="students" element={<div className="p-8 text-center text-gray-500">Student DB Coming Soon</div>} />
            <Route path="companies" element={<div className="p-8 text-center text-gray-500">Company Management Coming Soon</div>} />
          </Route>

          <Route path="/unauthorized" element={
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
              <div className="text-center">
                <h1 className="text-3xl font-bold text-slate-900 mb-4">Access Denied</h1>
                <p className="text-slate-500 mb-8">You don't have permission to access this page.</p>
                <button
                  onClick={() => window.history.back()}
                  className="btn-primary"
                >
                  Go Back
                </button>
              </div>
            </div>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
