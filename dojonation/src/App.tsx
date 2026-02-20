import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { AuthLayout } from './ui/layouts/AuthLayout';
import { AppLayout } from './ui/layouts/AppLayout';
import { ProtectedRoute, PublicOnlyRoute } from './components/ProtectedRoute';

// Auth Screens
import { Welcome } from './ui/auth/Welcome';
import { Signin } from './ui/auth/Signin';
import { SignupProvider } from './ui/auth/SignupContext';
import { SignupBasic } from './ui/auth/SignupBasic';
import { SignupKarate } from './ui/auth/SignupKarate';
import { SignupDojo } from './ui/auth/SignupDojo';
import { SignupGoals } from './ui/auth/SignupGoals';

// App Screens
import { Home } from './ui/app/Home';
import { Training } from './ui/app/Training';
import { Profile } from './ui/app/Profile';
import { BeltTracker } from './ui/app/BeltTracker';
import { Messages } from './ui/app/Messages';
import { FightIQ } from './ui/app/FightIQ';
import { Challenges } from './ui/app/Challenges';
import { SenseiDashboard } from './ui/app/SenseiDashboard';
import { DojoMap } from './ui/app/DojoMap';
import { Mind } from './ui/app/Mind';
import { Notifications } from './ui/app/Notifications';
import { Settings } from './ui/app/Settings';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/auth/welcome" replace />} />

          {/* Auth Routes */}
          <Route path="/auth" element={<PublicOnlyRoute><AuthLayout /></PublicOnlyRoute>}>
            <Route path="welcome" element={<Welcome />} />
            <Route path="signin" element={<Signin />} />
            <Route path="signup" element={<SignupProvider><Outlet /></SignupProvider>}>
              <Route path="basic" element={<SignupBasic />} />
              <Route path="karate" element={<SignupKarate />} />
              <Route path="dojo" element={<SignupDojo />} />
              <Route path="goals" element={<SignupGoals />} />
            </Route>
          </Route>

          {/* App Routes */}
          <Route path="/app" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route path="home" element={<Home />} />
            <Route path="train" element={<Training />} />
            <Route path="fight-iq" element={<FightIQ />} />
            <Route path="challenges" element={<Challenges />} />
            <Route path="sensei" element={<SenseiDashboard />} />
            <Route path="map" element={<DojoMap />} />
            <Route path="mind" element={<Mind />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="settings" element={<Settings />} />
            <Route path="belt-tracker" element={<BeltTracker />} />
            <Route path="messages" element={<Messages />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
