import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { StudentShell, VerifyModal } from './components/Shell.jsx'
import Landing from './pages/Landing.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Menu from './pages/Menu.jsx'
import Subscription from './pages/Subscription.jsx'
import SkipSwap from './pages/SkipSwap.jsx'
import Tracking from './pages/Tracking.jsx'
import TiffinReturn from './pages/TiffinReturn.jsx'
import Assistant from './pages/Assistant.jsx'
import Settings from './pages/Settings.jsx'
import Kitchen from './pages/Kitchen.jsx'
// Chart pages load on demand so the landing page stays light.
const Khata = lazy(() => import('./pages/Khata.jsx'))
const Analytics = lazy(() => import('./pages/Analytics.jsx'))

const Loading = () => <div aria-label="Loading" className="space-y-5"><div className="skeleton h-9 w-72 rounded-lg" /><div className="grid gap-4 md:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-24 rounded-[14px]" />)}</div><div className="skeleton h-80 rounded-[14px]" /></div>
const wait = (el) => <Suspense fallback={<Loading />}>{el}</Suspense>

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/kitchen" element={<Kitchen />} />
        <Route element={<StudentShell />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/subscription" element={<Subscription />} />
          <Route path="/skip-swap" element={<SkipSwap />} />
          <Route path="/khata" element={wait(<Khata />)} />
          <Route path="/tracking" element={<Tracking />} />
          <Route path="/tiffin-return" element={<TiffinReturn />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/analytics" element={wait(<Analytics />)} />
          <Route path="/settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <VerifyModal />
    </>
  )
}
