import { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseReal';
import { useNavigate } from 'react-router-dom';

import { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseReal';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { Sparkles, Trophy, Target, TrendingUp, ArrowRight } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const { profile } = useUser();
  const [stats, setStats] = useState({ avgScore: 0, testsCount: 0 });
  const [activeMocks, setActiveMocks] = useState([]);
  const [dailyQuestion, setDailyQuestion] = useState(null);
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // Get stats
        const { data: results } = await supabase
          .from('results')
          .select('score, total')
          .eq('user_id', user.id);

        if (results && results.length > 0) {
          const totalScore = results.reduce((acc, curr) => acc + (curr.score / curr.total), 0);
          setStats({
            avgScore: Math.round((totalScore / results.length) * 100),
            testsCount: results.length
          });
        }
      }

      const now = new Date().toISOString();
      const { data: mockData } = await supabase
        .from('mock_tests')
        .select('*')
        .gt('start_time', now)
        .order('start_time', { ascending: true })
        .limit(3);
      if (mockData) setActiveMocks(mockData);

      const { data: qData } = await supabase
        .from('questions')
        .select('*, subjects(name)')
        .limit(100);

      if (qData && qData.length > 0) {
        const today = new Date();
        const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
        setDailyQuestion(qData[dayOfYear % qData.length]);
      }

      const { data: adsData } = await supabase
        .from('smart_ads')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      if (adsData) setAds(adsData);

      setLoading(false);
    };

    fetchData();
  }, []);

  if (loading) return (
    <div className="flex flex-col gap-6">
      <div className="skeleton" style={{ height: '180px', borderRadius: 'var(--radius-xl)' }}></div>
      <div className="grid grid-cols-2 gap-4">
        <div className="skeleton" style={{ height: '100px' }}></div>
        <div className="skeleton" style={{ height: '100px' }}></div>
      </div>
      <div className="skeleton" style={{ height: '300px' }}></div>
    </div>
  );

  return (
    <div className="home-page" style={{ paddingBottom: '2rem' }}>
      {/* Premium Hero Section */}
      <section className="hero mb-8" style={{
        background: 'linear-gradient(135deg, var(--primary), #818cf8, #c084fc)',
        borderRadius: 'var(--radius-xl)',
        padding: '2.5rem 2rem',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 20px 40px -15px rgba(99, 102, 241, 0.4)'
      }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-flex', padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.2)', borderRadius: '100px', fontSize: '0.8rem', fontWeight: 'bold', backdropFilter: 'blur(5px)', marginBottom: '1.5rem', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={14} /> Bilim - eng katta boylik!
          </div>
          <h1 style={{ color: 'white', fontSize: '2.5rem', marginBottom: '0.5rem', fontWeight: '800', lineHeight: 1.2 }}>
            Xush kelibsiz, <br />
            <span style={{ color: '#fef08a' }}>{profile?.name?.split(' ')[0] || "O'quvchi"}!</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1.1rem', maxWidth: '500px', marginBottom: '2rem' }}>
            MilliyTest platformasi bilan milliy sertifikat va kirish imtihonlariga eng yuqori darajada tayyorlaning.
          </p>
          <div className="flex gap-4">
            <button className="btn" style={{ background: 'white', color: 'var(--primary)', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} onClick={() => navigate('/test')}>
              Mashg'ulotni boshlash <ArrowRight size={18} />
            </button>
          </div>
        </div>
        {/* Decorative elements */}
        <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '300px', height: '300px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%', backdropFilter: 'blur(20px)' }}></div>
        <div style={{ position: 'absolute', bottom: '-50px', right: '50px', width: '200px', height: '200px', background: 'rgba(255,255,255,0.05)', borderRadius: '50%' }}></div>
      </section>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="card glass flex items-center gap-4">
          <div style={{ padding: '0.75rem', background: 'var(--primary-light)', borderRadius: 'var(--radius-md)', color: 'var(--primary)' }}>
            <Target size={24} />
          </div>
          <div>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>O'rtacha ball</p>
            <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '800' }}>{stats.avgScore}%</h3>
          </div>
        </div>
        <div className="card glass flex items-center gap-4">
          <div style={{ padding: '0.75rem', background: '#dcfce7', borderRadius: 'var(--radius-md)', color: 'var(--success)' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>Ishlangan testlar</p>
            <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '800' }}>{stats.testsCount}</h3>
          </div>
        </div>
      </div>

      {/* Daily Question Section */}
      {dailyQuestion && (
        <div className="card glass mb-8" style={{ borderLeft: '6px solid var(--primary)', overflow: 'hidden' }}>
          <div className="flex justify-between items-center mb-4">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={18} color="var(--primary)" />
              <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Kun Savoli: <span style={{ color: 'var(--primary)' }}>{dailyQuestion.subjects?.name}</span></h2>
            </div>
          </div>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-main)', marginBottom: '2rem', lineHeight: 1.6 }}>{dailyQuestion.text}</p>
          <button
            className="btn btn-primary"
            style={{ padding: '1rem 2rem' }}
            onClick={() => navigate(`/test/session/${dailyQuestion.subject_id}`)}
          >
            Javob berish va Ball to'plash
          </button>
        </div>
      )}

      {/* Mock Tests Section */}
      {activeMocks.length > 0 && (
        <section className="mb-8">
          <div className="flex justify-between items-end mb-6">
            <h2 style={{ fontSize: '1.5rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Trophy color="var(--warning)" size={28} /> Katta Imtihonlar
            </h2>
          </div>
          <div className="flex flex-col gap-4">
            {activeMocks.map(mock => (
              <div
                key={mock.id}
                className="card glass"
                style={{
                  cursor: 'pointer',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem'
                }}
                onClick={() => navigate(`/mock/${mock.id}`)}
              >
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.5rem' }}>
                    <span className="glass" style={{ padding: '2px 10px', fontSize: '0.7rem', fontWeight: 'bold', color: 'var(--warning)', borderRadius: '100px', background: 'rgba(245, 158, 11, 0.1)' }}>TEZ KUNDA</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{mock.subject_type}</span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700' }}>{mock.title}</h3>
                  <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {new Date(mock.start_time).toLocaleString('uz-UZ', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <div className="flex items-center gap-6">
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>Narxi</p>
                    <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: 'var(--primary)' }}>{mock.price.toLocaleString()} so'm</p>
                  </div>
                  <button className="btn btn-outline" style={{ borderRadius: '50%', width: '48px', height: '48px', padding: 0 }}>
                    <ArrowRight size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Ads Carousel / Section */}
      {ads.length > 0 && (
        <section className="mb-4">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-muted)' }}>Tavsiya etamiz</h2>
          <div className="flex gap-4 overflow-x-auto" style={{ paddingBottom: '1rem', scrollbarWidth: 'none' }}>
            {ads.map(ad => (
              <a
                key={ad.id}
                href={ad.redirect_url || '#'}
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'none', color: 'inherit', minWidth: '280px', flexShrink: 0 }}
              >
                <div className="card glass" style={{ padding: 0, overflow: 'hidden' }}>
                  <img src={ad.image_url} alt={ad.title} style={{ width: '100%', height: '140px', objectFit: 'cover' }} />
                  <div style={{ padding: '1rem' }}>
                    <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '600' }}>{ad.title}</h3>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
