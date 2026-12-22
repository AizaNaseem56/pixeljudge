import { Routes, Route } from 'react-router-dom'
import PublicLayout from './components/layout/PublicLayout'
import AppLayout from './components/layout/AppLayout'
import AdminLayout from './components/layout/AdminLayout'
import RequireAuth from './components/layout/RequireAuth'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Analyze from './pages/Analyze'
import Report from './pages/Report'
import RedesignPreview from './pages/RedesignPreview'
import FixEditor from './pages/FixEditor'
import SavedDesigns from './pages/SavedDesigns'
import SavedDesignView from './pages/SavedDesignView'
import ReportHistory from './pages/ReportHistory'
import Pricing from './pages/Pricing'
import Upgrade from './pages/Upgrade'
import Account from './pages/Account'
import Messages from './pages/Messages'
import AdminOverview from './pages/admin/AdminOverview'
import AdminUsers from './pages/admin/AdminUsers'
import AdminAnalyses from './pages/admin/AdminAnalyses'
import AdminRevenue from './pages/admin/AdminRevenue'
import AdminMessages from './pages/admin/AdminMessages'

function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/analyze" element={<Analyze />} />
        <Route path="/reports/:reportId" element={<Report />} />
        <Route path="/reports/:reportId/redesign" element={<RedesignPreview />} />
        <Route path="/reports/:reportId/fix" element={<FixEditor />} />
        <Route path="/designs" element={<SavedDesigns />} />
        <Route path="/designs/:designId" element={<SavedDesignView />} />
        <Route path="/history" element={<ReportHistory />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/upgrade/:planId" element={<Upgrade />} />
        <Route path="/account" element={<Account />} />
        <Route path="/messages" element={<Messages />} />
      </Route>

      <Route path="/admin" element={<RequireAuth><AdminLayout /></RequireAuth>}>
        <Route index element={<AdminOverview />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="analyses" element={<AdminAnalyses />} />
        <Route path="revenue" element={<AdminRevenue />} />
        <Route path="messages" element={<AdminMessages />} />
      </Route>
    </Routes>
  )
}

export default App