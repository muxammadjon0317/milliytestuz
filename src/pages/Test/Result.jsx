import { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { supabase } from '../../services/supabaseReal';

const Result = () => {
  const navigate = useNavigate();
  const { resultId } = useParams();
  const location = useLocation();
  const [subject, setSubject] = useState(null);
  const [ad, setAd] = useState(null);
  const [resultData, setResultData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Location state dan score va total olish (TestSession yuborganda)
  const scoreFromState = location.state?.score;
  const totalFromState = location.state?.total;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      // Natijani DBdan olamiz — resultId haqiqiy result.id bo'lishi kerak
      if (resultId) {
        const { data: res } = await supabase
          .from('results')
          .select('*, subjects(name, type)')
          .eq('id', resultId)
          .maybeSingle();

        if (res) {
          setResultData(res);
          setSubject(res.subjects);
        } else if (scoreFromState !== undefined) {
          // DB dan topilmasa, state dan ishlatilamiz (ya'ni subjectId bo'lishi mumkin)
          const { data: subj } = await supabase
            .from('subjects')
            .select('*')
            .eq('id', resultId)
            .maybeSingle();
          if (subj) setSubject(subj);
        }
      }

      // Random reklama olish
      const { data: adData } = await supabase
        .from('smart_ads')
        .select('*')
        .eq('is_active', true);

      if (adData && adData.length > 0) {
        const randomAd = adData[Math.floor(Math.random() * adData.length)];
        setAd(randomAd);
      }

      setLoading(false);
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resultId]);

  const score = resultData?.score ?? scoreFromState ?? 0;
  const total = resultData?.total ?? totalFromState ?? 10;
  const incorrect = total - score;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  if (loading) return (
    <div style={{ padding: '2rem' }}>
      <div className="skeleton skeleton-title"></div>
      <div className="skeleton skeleton-box" style={{ height: '150px' }}></div>
    </div>
  );

  return (
    <div>
      <div className="card" style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>Test yakunlandi! 🎉</h1>
        <p style={{ marginBottom: '2rem', color: 'var(--text-muted)' }}>
          {subject ? `${subject.name} (${subject.type})` : 'Test natijasi'}
        </p>

        {/* Score Circle */}
        <div style={{
          width: '140px',
          height: '140px',
          borderRadius: '50%',
          border: `8px solid ${percentage >= 60 ? 'var(--success)' : 'var(--danger)'}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 2rem auto',
          background: percentage >= 60 ? 'rgba(34,197,94,0.07)' : 'rgba(239,68,68,0.07)'
        }}>
          <span style={{ fontSize: '2.2rem', fontWeight: 'bold', color: percentage >= 60 ? 'var(--success)' : 'var(--danger)' }}>
            {score}/{total}
          </span>
          <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>{percentage}%</span>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
            <div style={{ color: 'var(--success)', fontWeight: 'bold', fontSize: '1.5rem' }}>{score}</div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>✅ To'g'ri</div>
          </div>
          <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
            <div style={{ color: 'var(--danger)', fontWeight: 'bold', fontSize: '1.5rem' }}>{incorrect}</div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>❌ Xato</div>
          </div>
        </div>

        <button
          className="btn btn-outline btn-full mb-4"
          onClick={() => navigate('/test/analysis/' + resultId)}
        >
          Xatolarni ko'rish (Tahlil)
        </button>
        <button
          className="btn btn-primary btn-full"
          onClick={() => navigate('/')}
        >
          Asosiy sahifaga qaytish
        </button>
      </div>

      {ad && (
        <a
          href={ad.redirect_url || '#'}
          target="_blank"
          rel="noopener noreferrer"
          style={{ textDecoration: 'none', color: 'inherit' }}
        >
          <div className="card">
            <h3 style={{ marginBottom: '1rem', fontSize: '1rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Tavsiya etamiz
            </h3>
            <div className="flex gap-4 items-center">
              <img src={ad.image_url} alt={ad.title} style={{ width: '80px', height: '80px', backgroundColor: 'var(--border)', borderRadius: 'var(--radius-md)', objectFit: 'cover' }} />
              <div>
                <h4 style={{ margin: '0 0 0.25rem 0' }}>{ad.title}</h4>
                <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>{ad.redirect_url ? "Saytga o'tish uchun bosing" : ""}</p>
                <button className="btn btn-outline" style={{ marginTop: '0.5rem', padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Batafsil</button>
              </div>
            </div>
            <p style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
              -- Maqsadli Reklama (Smart Ads) --
            </p>
          </div>
        </a>
      )}
    </div>
  );
};

export default Result;
