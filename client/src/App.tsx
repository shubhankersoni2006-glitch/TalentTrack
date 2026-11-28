import { Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Profile from './pages/Profile'
import TrainerDashboard from './pages/trainer/Dashboard'
import ManageCourses from './pages/trainer/ManageCourses'
import Students from './pages/trainer/Students'
import TrainerAssessments from './pages/trainer/TrainerAssessments'
import TrainerPerformance from './pages/trainer/TrainerPerformance'
import RatingsFeedback from './pages/trainer/RatingsFeedback'
import TrainerNotifications from './pages/trainer/TrainerNotifications'
import CourseDetail from './pages/trainer/CourseDetail'
import TraineeDashboard from './pages/trainee/Dashboard'
import BrowseCourses from './pages/trainee/BrowseCourses'
import MyCourses from './pages/trainee/MyCourses'
import TraineeAssessments from './pages/trainee/Assessments'
import Certificates from './pages/trainee/Certificates'
import Leaderboard from './pages/trainee/Leaderboard'
import Notifications from './pages/trainee/Notifications'
import Quiz from './pages/trainee/Quiz'
import SkillDashboard from './pages/trainee/SkillDashboard'
import ProtectedRoute from './components/common/ProtectedRoute'
import { AppShell } from './components/common/AppShell'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <AppShell>
              <Profile />
            </AppShell>
          </ProtectedRoute>
        }
      />

      {/* Trainer routes */}
      <Route
        path="/trainer/dashboard"
        element={
          <ProtectedRoute allowedRoles={["Trainer", "Admin"]}>
            <AppShell>
              <TrainerDashboard />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/trainer/manage-courses"
        element={
          <ProtectedRoute allowedRoles={["Trainer", "Admin"]}>
            <AppShell>
              <ManageCourses />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/trainer/students"
        element={
          <ProtectedRoute allowedRoles={["Trainer", "Admin"]}>
            <AppShell>
              <Students />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/trainer/assessments"
        element={
          <ProtectedRoute allowedRoles={["Trainer", "Admin"]}>
            <AppShell>
              <TrainerAssessments />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/trainer/performance"
        element={
          <ProtectedRoute allowedRoles={["Trainer", "Admin"]}>
            <AppShell>
              <TrainerPerformance />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/trainer/ratings-feedback"
        element={
          <ProtectedRoute allowedRoles={["Trainer", "Admin"]}>
            <AppShell>
              <RatingsFeedback />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/trainer/notifications"
        element={
          <ProtectedRoute allowedRoles={["Trainer", "Admin"]}>
            <AppShell>
              <TrainerNotifications />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/trainer/courses/:courseId"
        element={
          <ProtectedRoute allowedRoles={["Trainer", "Admin"]}>
            <AppShell>
              <CourseDetail />
            </AppShell>
          </ProtectedRoute>
        }
      />

      {/* Trainee routes */}
      <Route
        path="/trainee/dashboard"
        element={
          <ProtectedRoute allowedRoles={["Trainee"]}>
            <AppShell>
              <TraineeDashboard />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route path="/courses" element={<BrowseCourses />} />
      <Route
        path="/trainee/browse-courses"
        element={
          <ProtectedRoute allowedRoles={["Trainee"]}>
            <AppShell>
              <BrowseCourses />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/trainee/my-courses"
        element={
          <ProtectedRoute allowedRoles={["Trainee"]}>
            <AppShell>
              <MyCourses />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/trainee/assessments"
        element={
          <ProtectedRoute allowedRoles={["Trainee"]}>
            <AppShell>
              <TraineeAssessments />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/trainee/certificates"
        element={
          <ProtectedRoute allowedRoles={["Trainee"]}>
            <AppShell>
              <Certificates />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/trainee/leaderboard"
        element={
          <ProtectedRoute allowedRoles={["Trainee"]}>
            <AppShell>
              <Leaderboard />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/trainee/notifications"
        element={
          <ProtectedRoute allowedRoles={["Trainee"]}>
            <AppShell>
              <Notifications />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/trainee/quiz/:assessmentId"
        element={
          <ProtectedRoute allowedRoles={["Trainee"]}>
            <AppShell>
              <Quiz />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/trainee/skills"
        element={
          <ProtectedRoute allowedRoles={["Trainee"]}>
            <AppShell>
              <SkillDashboard />
            </AppShell>
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}

export default App
