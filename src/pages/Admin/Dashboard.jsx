import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../services/supabaseReal';

const Dashboard = () => {
  const [userCount, setUserCount] = useState(0);
  const [questionCount, setQuestionCount] = useState(0);

  useEffect(() => {
    const fetchCounts = async () => {
      // Get users count
      const { count: usersCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });
      if (usersCount) setUserCount(usersCount);

      // Get questions count
      const { count: questionsCount } = await supabase
        .from('questions')
        .select('*', { count: 'exact', head: true });
      if (questionsCount) setQuestionCount(questionsCount);
    };

    fetchCounts();
  }, []);

  return (
    <div style={{ padding: '2rem' }}>
      <div className="flex justify-between items-center mb-6">
        <h1>Admin Dashboard</h1>
        <Link to="/admin/add-question" className="btn btn-primary">+ Yangi Savol</Link>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="card">
          <h3 className="text-muted" style={{ fontSize: '0.875rem' }}>Umumiy foydalanuvchilar</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0 }}>{userCount}</p>
        </div>
        <div className="card">
          <h3 className="text-muted" style={{ fontSize: '0.875rem' }}>Bazada savollar</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0 }}>{questionCount}</p>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '1.5rem' }}>Boshqaruv bo'limlari</h2>
        <div className="flex flex-col gap-2">
          <Link to="/admin/questions" style={{ textDecoration: 'none' }}>
            <div style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', color: 'var(--text-main)' }}>
              <span>Savollar bazasi (Ko'rish/Qo'shish/Tahrirlash)</span>
              <span>&gt;</span>
            </div>
          </Link>
          <Link to="/admin/create-mock" style={{ textDecoration: 'none' }}>
            <div style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', color: 'var(--text-main)', cursor: 'pointer' }}>
              <span>Yirik Mock Test (Imtihon) e'lon qilish</span>
              <span>&gt;</span>
            </div>
          </Link>
          <Link to="/admin/mock-registrations" style={{ textDecoration: 'none' }}>
            <div style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', color: 'var(--text-main)', cursor: 'pointer' }}>
              <span>To'lov tushgan Cheklarni Qabul qilish (Registratsiya)</span>
              <span>&gt;</span>
            </div>
          </Link>
          <Link to="/admin/users" style={{ textDecoration: 'none' }}>
            <div style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', color: 'var(--text-main)', cursor: 'pointer' }}>
              <span>Foydalanuvchilar (O'quvchilar) bazasi</span>
              <span>&gt;</span>
            </div>
          </Link>
          <Link to="/admin/smart-ads" style={{ textDecoration: 'none' }}>
            <div style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', color: 'var(--text-main)', cursor: 'pointer' }}>
              <span>Smart Ads reklamalar tizimi</span>
              <span>&gt;</span>
            </div>
          </Link>
          <Link to="/admin/broadcast" style={{ textDecoration: 'none' }}>
            <div style={{ padding: '1rem', border: '1px solid var(--primary)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', color: 'var(--primary)', cursor: 'pointer', backgroundColor: 'rgba(37, 99, 235, 0.05)' }}>
              <span>In-App Broadcast Xabarnomalar (Push + Bell)</span>
              <span>&gt;</span>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
