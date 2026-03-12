import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useUser } from './context/UserContext';

// Components & Pages
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import History from './pages/History';
import Profile from './pages/Profile';
import SubjectSelect from './pages/Test/SubjectSelect';
import TestSession from './pages/Test/TestSession';
import Result from './pages/Test/Result';
import TestAnalysis from './pages/Test/TestAnalysis';
import MockDetails from './pages/Test/MockDetails';
import MockTestSession from './pages/Test/MockTestSession';

import Leaderboard from './pages/Leaderboard';

// Admin Pages
import AdminDashboard from './pages/Admin/Dashboard';
import AddQuestion from './pages/Admin/AddQuestion';
import QuestionsList from './pages/Admin/QuestionsList';
import EditQuestion from './pages/Admin/EditQuestion';
import AdminMockCreate from './pages/Admin/AdminMockCreate';
import AdminMockRegistrations from './pages/Admin/AdminMockRegistrations';
import AdminUsers from './pages/Admin/AdminUsers';
import SmartAds from './pages/Admin/SmartAds';
import AdminLogin from './pages/Admin/Auth/AdminLogin';
import MassImportQuestion from './pages/Admin/MassImportQuestion';
import Broadcast from './pages/Admin/Broadcast';

function App() {
  const { session, isAdmin, loading } = useUser();

  if (loading) {
    return <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', gap: '1rem', backgroundColor: 'var(--background)' }}>
      <div style={{ width: '40px', height: '40px', border: '4px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
      <span style={{ fontFamily: 'Inter, sans-serif', color: 'var(--text-muted)', fontWeight: '500' }}>MilliyTest yuklanmoqda...</span>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>;
  }
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={!session ? <Login /> : <Navigate to="/" />} />
        <Route path="/register" element={!session ? <Register /> : <Navigate to="/" />} />

        {/* Protected Routes */}
        <Route path="/" element={session ? <Layout /> : <Navigate to="/login" />}>
          <Route index element={<Home />} />
          <Route path="history" element={<History />} />
          <Route path="profile" element={<Profile />} />
          <Route path="leaderboard" element={<Leaderboard />} />
          <Route path="test" element={<SubjectSelect />} />
          <Route path="test/session/:subjectId" element={<TestSession />} />
          <Route path="test/result/:resultId" element={<Result />} />
          <Route path="test/analysis/:resultId" element={<TestAnalysis />} />
          <Route path="mock/:mockId" element={<MockDetails />} />
          <Route path="mock/session/:mockId" element={<MockTestSession />} />
        </Route>

        <Route path="/admin/login" element={!isAdmin ? <AdminLogin /> : <Navigate to="/admin" />} />

        {/* Protected Admin Routes */}
        <Route path="/admin" element={isAdmin ? <Layout /> : <Navigate to="/admin/login" />}>
          <Route index element={<AdminDashboard />} />
          <Route path="questions" element={<QuestionsList />} />
          <Route path="add-question" element={<AddQuestion />} />
          <Route path="edit-question/:id" element={<EditQuestion />} />
          <Route path="mass-import" element={<MassImportQuestion />} />
          <Route path="create-mock" element={<AdminMockCreate />} />
          <Route path="mock-registrations" element={<AdminMockRegistrations />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="smart-ads" element={<SmartAds />} />
          <Route path="broadcast" element={<Broadcast />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
