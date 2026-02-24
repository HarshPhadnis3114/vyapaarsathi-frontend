
import { Suspense, lazy, useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import useAuthStore from "./store/authStore";
import API from "./services/api";

// Lazy load pages for performance optimization
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Upload = lazy(() => import("./pages/Upload"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Forecast = lazy(() => import("./pages/Forecast"));
const Simulation = lazy(() => import("./pages/Simulation"));
const RiskAnalysis = lazy(() => import("./pages/RiskAnalysis"));

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

const PageLoader = () => (
  <div className="flex flex-col justify-center items-center h-[80vh]">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
  </div>
);

function App() {
  const { isAuthenticated, businessId, setBusinessId, logout } = useAuthStore();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initApp = async () => {
      if (isAuthenticated) {
        try {
          // Verify current user/business on app start
          const res = await API.get("/business/me");
          if (res.data.business_id) {
            setBusinessId(res.data.business_id);
          }
        } catch (err) {
          console.error("Session verification failed:", err);
          // If 401, the interceptor will handle it, but for other errors we stay safe
          if (err.response?.status === 401) logout();
        }
      }
      setIsInitializing(false);
    };
    initApp();
  }, [isAuthenticated, setBusinessId, logout]);

  if (isInitializing) return <PageLoader />;

  return (
    <Router>
      <div className="min-h-screen bg-gray-900 text-gray-100 font-sans selection:bg-blue-500/30">
        {isAuthenticated && <Navbar />}
        <main className={`${isAuthenticated ? "pt-20 pb-12 px-4 sm:px-6 lg:px-8" : ""}`}>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />
              <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/" />} />

              {/* Protected Routes */}
              <Route path="/" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/upload" element={
                <ProtectedRoute>
                  <Upload />
                </ProtectedRoute>
              } />
              <Route path="/forecast" element={
                <ProtectedRoute>
                  <Forecast />
                </ProtectedRoute>
              } />
              <Route path="/simulation" element={
                <ProtectedRoute>
                  <Simulation />
                </ProtectedRoute>
              } />
              <Route path="/risk" element={
                <ProtectedRoute>
                  <RiskAnalysis />
                </ProtectedRoute>
              } />

              {/* Catch all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </Router>
  );
}

export default App;
