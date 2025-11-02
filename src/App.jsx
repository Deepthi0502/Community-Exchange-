import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { seedMockData } from './lib/mockData';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ToastContainer } from './components/Toast';
import { ToastProvider, useToast } from './contexts/ToastContext';
import { RequestsProvider } from './contexts/RequestsContext';
import { EmergencyAlert } from './components/EmergencyAlert';
import { ChatbotIcon } from './components/ChatbotIcon';

// Pages
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Dashboard } from './pages/Dashboard';
import { HelpRequests } from './pages/HelpRequests';
import { OfferHelp } from './pages/OfferHelp';
import { Profile } from './pages/Profile';
import { Messages } from './pages/Messages';
import { CommunityGroups } from './pages/CommunityGroups';
import { Settings } from './pages/Settings';

function AppContent() {
  const { toasts, removeToast } = useToast();

  return (
    <>
      <BrowserRouter>
        <Routes>
        {/* Public routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Protected routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
        </Route>

        <Route
          path="/requests"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<HelpRequests />} />
        </Route>

        <Route
          path="/offers"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<OfferHelp />} />
        </Route>

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Profile />} />
        </Route>

        <Route
          path="/messages"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Messages />} />
        </Route>

        <Route
          path="/groups"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<CommunityGroups />} />
        </Route>

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Settings />} />
        </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>

      {/* Global UI Components */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <EmergencyAlert />
      <ChatbotIcon />
    </>
  );
}

function App() {
  useEffect(() => {
    // Seed mock data on first run
    seedMockData();
  }, []);

  return (
    <ToastProvider>
      <RequestsProvider>
        <AppContent />
      </RequestsProvider>
    </ToastProvider>
  );
}

export default App;
