import { Routes, Route, Navigate } from 'react-router-dom'
import { PublicLayout, AppLayout } from './components/layout/Layout'
import { RequireAuth, RequireAdmin, RedirectIfAuthed } from './routes/guards'
import Landing from './pages/public/Landing'
import Explore from './pages/public/Explore'
import ComplaintDetails from './pages/public/ComplaintDetails'
import MapPage from './pages/public/MapPage'
import About from './pages/public/About'
import Login from './pages/public/Login'
import Signup from './pages/public/Signup'
import ForgotPassword from './pages/public/ForgotPassword'
import ResetPassword from './pages/public/ResetPassword'
import Dashboard from './pages/citizen/Dashboard'
import ReportIssue from './pages/citizen/ReportIssue'
import MyReports from './pages/citizen/MyReports'
import NotificationsPage from './pages/citizen/Notifications'
import ProfilePage from './pages/citizen/Profile'
import SettingsPage from './pages/citizen/Settings'
import AdminOverview from './pages/admin/AdminOverview'
import AdminComplaints from './pages/admin/AdminComplaints'
import AdminComplaint from './pages/admin/AdminComplaint'
import AdminUsers from './pages/admin/AdminUsers'
import AdminAnalytics from './pages/admin/AdminAnalytics'

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/complaints/:id" element={<ComplaintDetails />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/about" element={<About />} />
        <Route element={<RedirectIfAuthed />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route element={<AppLayout mode="citizen" />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/report" element={<ReportIssue />} />
          <Route path="/my-reports" element={<MyReports />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route element={<RequireAdmin />}>
        <Route element={<AppLayout mode="admin" />}>
          <Route path="/admin" element={<AdminOverview />} />
          <Route path="/admin/complaints" element={<AdminComplaints />} />
          <Route path="/admin/complaints/:id" element={<AdminComplaint />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
