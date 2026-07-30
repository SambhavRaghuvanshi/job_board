import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Providers
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';

// Common Components
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Public Pages
import { Home } from './pages/Home';
import { JobListings } from './pages/JobListings';
import { JobDetails } from './pages/JobDetails';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { VerifyEmail } from './pages/VerifyEmail';

// Candidate Pages
import { Dashboard as CandidateDashboard } from './pages/candidate/Dashboard';
import { Profile as CandidateProfile } from './pages/candidate/Profile';
import { AppliedJobs as CandidateAppliedJobs } from './pages/candidate/AppliedJobs';
import { SavedJobs as CandidateSavedJobs } from './pages/candidate/SavedJobs';
import { ApplyJob } from './pages/ApplyJob';

// Employer Pages
import { Dashboard as EmployerDashboard } from './pages/employer/Dashboard';
import { PostJob as EmployerPostJob } from './pages/employer/PostJob';
import { Applicants as EmployerApplicants } from './pages/employer/Applicants';

// Admin Pages
import { Dashboard as AdminDashboard } from './pages/admin/Dashboard';

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <Router>
            <div className="flex flex-col min-h-screen text-slate-800 dark:text-slate-100 bg-slate-50 dark:bg-navy-900 transition-colors duration-300">
              {/* Responsive Header Navigation */}
              <Navbar />

              {/* Main Content Area */}
              <main className="flex-grow">
                <Routes>
                  {/* Public routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/jobs" element={<JobListings />} />
                  <Route path="/jobs/:id" element={<JobDetails />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/api/auth/verify/:token" element={<VerifyEmail />} />

                  {/* Candidate Only Protected routes */}
                  <Route
                    path="/apply-job/:jobId"
                    element={
                      <ProtectedRoute allowedRoles={['candidate']}>
                        <ApplyJob />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/candidate/dashboard"
                    element={
                      <ProtectedRoute allowedRoles={['candidate']}>
                        <CandidateDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/candidate/profile"
                    element={
                      <ProtectedRoute allowedRoles={['candidate']}>
                        <CandidateProfile />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/candidate/applied-jobs"
                    element={
                      <ProtectedRoute allowedRoles={['candidate']}>
                        <CandidateAppliedJobs />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/candidate/saved-jobs"
                    element={
                      <ProtectedRoute allowedRoles={['candidate']}>
                        <CandidateSavedJobs />
                      </ProtectedRoute>
                    }
                  />

                  {/* Employer Only Protected routes */}
                  <Route
                    path="/employer/dashboard"
                    element={
                      <ProtectedRoute allowedRoles={['employer']}>
                        <EmployerDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/employer/post-job"
                    element={
                      <ProtectedRoute allowedRoles={['employer']}>
                        <EmployerPostJob />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/employer/edit-job/:id"
                    element={
                      <ProtectedRoute allowedRoles={['employer']}>
                        <EmployerPostJob />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/employer/applicants"
                    element={
                      <ProtectedRoute allowedRoles={['employer']}>
                        <EmployerApplicants />
                      </ProtectedRoute>
                    }
                  />

                  {/* Admin Only Protected routes */}
                  <Route
                    path="/admin/dashboard"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <AdminDashboard />
                      </ProtectedRoute>
                    }
                  />

                  {/* Fallback route */}
                  <Route path="*" element={<Home />} />
                </Routes>
              </main>

              {/* Platform Footer */}
              <Footer />
            </div>
          </Router>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
