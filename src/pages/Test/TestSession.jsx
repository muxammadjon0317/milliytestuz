import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../../services/supabaseReal';

const TestSession = () => {
  const navigate = useNavigate();
  const { subjectId } = useParams();

  const [questions, setQuestions] = useState([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { questionId: selectedIdx }
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 daqiqa = 900 sekund

  // Ad related states
  const [ad, setAd] = useState(null);
  const [showAdModal, setShowAdModal] = useState(false);
  const [adTimer, setAdTimer] = useState(5);
  const [finalResultPath, setFinalResultPath] = useState(null);
  const [finalResultState, setFinalResultState] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isFinishedSaving, setIsFinishedSaving] = useState(false);

  useEffect(() => {
    const fetchQuestionsAndAd = async () => {
      setLoading(true);
      try {
        // Faqat kerakli maydonlarni olamiz (correct_option_idx frontendga berilmaydi)
        const { data: qData, error: qError } = await supabase
          .from('questions')
          .select('id, text, options, subject_id, image_url')
          .eq('subject_id', subjectId)
          .limit(30);

        if (qError) throw qError;
        // Tasodifiy 10 ta savol tanlaymiz
        const shuffled = (qData || []).sort(() => 0.5 - Math.random()).slice(0, 10);
        setQuestions(shuffled);

        // Random faol reklama
        const { data: adData } = await supabase
          .from('smart_ads')
          .select('*')
          .eq('is_active', true);

        if (adData && adData.length > 0) {
          const randomAd = adData[Math.floor(Math.random() * adData.length)];
          setAd(randomAd);
        }
      } catch (err) {
        console.error("Malumotlarni yuklashda xato:", err);
      } finally {
        setLoading(false);
      }
    };
    if (subjectId) fetchQuestionsAndAd();
  }, [subjectId]);

  // Countdown soat
  useEffect(() => {
    if (loading || isFinishedSaving || showAdModal) return;
    if (timeLeft <= 0) {
      // Vaqt tugadi — test avtomatik yakunlanadi
      handleFinish();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, loading, isFinishedSaving, showAdModal]);

  // Ad countdown
  useEffect(() => {
    let timer;
    if (showAdModal && adTimer > 0) {
      timer = setInterval(() => {
        setAdTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [showAdModal, adTimer]);

  // Anti-Copy Logic
  useEffect(() => {
    const handleCopy = (e) => {
      e.preventDefault();
      e.clipboardData.setData('text/plain', 'Ushbu material MilliyTest.uz mualliflik huquqi ostidadir. Savollarni nusxalash mumkin emas. (Maxsus himoyalangan kod: MT-SEC-892)');
    };
    document.addEventListener('copy', handleCopy);
    return () => document.removeEventListener('copy', handleCopy);
  }, []);

  const formatTime = (seconds) => {
    if (seconds < 0) return "00:00";
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleOptionSelect = (idx) => {
    const currentQ = questions[currentQuestionIdx];
    setAnswers({ ...answers, [currentQ.id]: idx });
  };

  const handleFinish = async () => {
    if (isFinishedSaving) return;
    setIsFinishedSaving(true);
    setIsSaving(true);

    let nextPath = `/test/result/${subjectId}`;
    let nextState = null;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: rpcData, error } = await supabase.rpc('submit_test', {
          p_user_id: user.id,
          p_subject_id: parseInt(subjectId),
          p_answers: answers
        });

        if (!error && rpcData) {
          nextPath = `/test/result/${rpcData.result_id}`;
          nextState = { score: rpcData.score, total: rpcData.total };
        }
      }
    } catch (e) {
      console.error("Natijani saqlashda xato", e);
    }

    setFinalResultPath(nextPath);
    setFinalResultState(nextState);
    setIsSaving(false);

    if (ad) {
      setShowAdModal(true);
    } else {
      navigate(nextPath, { state: nextState });
    }
  };

  const handleSkipAd = () => {
    if (finalResultPath) {
      navigate(finalResultPath, { state: finalResultState });
    }
  };

  if (loading) return (
    <div style={{ padding: '2rem' }}>
      <div className="skeleton skeleton-title"></div>
      <div className="skeleton skeleton-box" style={{ height: '100px' }}></div>
      <div className="skeleton skeleton-box"></div>
      <div className="skeleton skeleton-box"></div>
    </div>
  );
  if (!questions || questions.length === 0) return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <p>Bu fandan hozircha savollar yo'q.</p>
      <button className="btn btn-outline" onClick={() => navigate('/test')}>← Orqaga</button>
    </div>
  );

  const currentQ = questions[currentQuestionIdx];
  const isTimeWarning = timeLeft <= 120; // 2 daqiqadan kam qolganda qizil

  return (
    <div style={{ userSelect: 'none', WebkitUserSelect: 'none', msUserSelect: 'none' }}>
      {/* Smart Ad Modal */}
      {showAdModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 9999,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          padding: '1rem', color: 'white'
        }}>
          <div style={{ maxWidth: '400px', width: '100%', backgroundColor: 'white', borderRadius: '12px', overflow: 'hidden', color: 'black', position: 'relative' }}>
            <div style={{ position: 'absolute', top: '10px', right: '10px', backgroundColor: 'rgba(0,0,0,0.5)', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', zIndex: 10 }}>
              Reklama
            </div>
            {ad.redirect_url ? (
              <a href={ad.redirect_url} target="_blank" rel="noopener noreferrer">
                <img src={ad.image_url} alt={ad.title} style={{ width: '100%', height: '300px', objectFit: 'cover' }} />
              </a>
            ) : (
              <img src={ad.image_url} alt={ad.title} style={{ width: '100%', height: '300px', objectFit: 'cover' }} />
            )}
            <div style={{ padding: '1rem', textAlign: 'center' }}>
              <h3 style={{ margin: '0 0 1rem 0' }}>{ad.title}</h3>
              <button
                className="btn"
                style={{
                  width: '100%',
                  backgroundColor: adTimer > 0 ? '#e5e7eb' : 'var(--primary)',
                  color: adTimer > 0 ? '#6b7280' : 'white',
                  cursor: adTimer > 0 ? 'not-allowed' : 'pointer'
                }}
                disabled={adTimer > 0}
                onClick={handleSkipAd}
              >
                {adTimer > 0 ? `Natijani ko'rish (${adTimer}s)` : "Natijani ko'rish →"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
        <button className="btn btn-outline" style={{ padding: '0.25rem 0.5rem' }} onClick={() => navigate('/test')}>← Chiqish</button>
        <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{currentQuestionIdx + 1}/{questions.length}</span>
        <span style={{
          fontWeight: 'bold',
          fontFamily: 'monospace',
          fontSize: '1.1rem',
          color: isTimeWarning ? 'var(--danger)' : 'var(--text-main)',
          backgroundColor: isTimeWarning ? 'rgba(239,68,68,0.1)' : 'var(--background)',
          padding: '4px 10px',
          borderRadius: 'var(--radius-md)',
          border: isTimeWarning ? '1px solid var(--danger)' : '1px solid var(--border)',
          animation: isTimeWarning ? 'pulse 1s infinite' : 'none'
        }}>
          ⏱ {formatTime(timeLeft)}
        </span>
      </div>

      {/* Question */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ marginBottom: '1rem', fontSize: '1.125rem', lineHeight: 1.5 }}>
          {currentQuestionIdx + 1}. {currentQ.text}
        </h2>

        {currentQ.image_url && (
          <img src={currentQ.image_url} alt="Question" style={{ maxWidth: '100%', marginBottom: '1.5rem', borderRadius: 'var(--radius-md)' }} />
        )}

        <div className="flex flex-col gap-2">
          {currentQ.options.map((option, idx) => {
            const isSelected = answers[currentQ.id] === idx;
            return (
              <div
                key={idx}
                onClick={() => handleOptionSelect(idx)}
                style={{
                  padding: '1rem',
                  border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: isSelected ? 'rgba(37, 99, 235, 0.05)' : 'transparent',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <div className="flex items-center gap-3">
                  <div style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    fontWeight: 'bold',
                    fontSize: '0.8rem',
                    color: isSelected ? 'white' : 'var(--text-muted)',
                    backgroundColor: isSelected ? 'var(--primary)' : 'transparent'
                  }}>
                    {['A', 'B', 'C', 'D'][idx]}
                  </div>
                  <span>{option}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex gap-3">
        <button
          className="btn btn-outline"
          style={{ flex: 1 }}
          onClick={() => setCurrentQuestionIdx(prev => Math.max(0, prev - 1))}
          disabled={currentQuestionIdx === 0}
        >
          ← Oldingi
        </button>
        <button
          className="btn btn-primary"
          style={{ flex: 2, padding: '1rem', fontSize: '1rem' }}
          onClick={() => {
            if (currentQuestionIdx < questions.length - 1) {
              setCurrentQuestionIdx(prev => prev + 1);
            } else {
              handleFinish();
            }
          }}
          disabled={isSaving}
        >
          {isSaving ? 'Saqlanmoqda...' : (currentQuestionIdx === questions.length - 1 ? '✅ Yakunlash' : 'Keyingisi →')}
        </button>
      </div>

      {/* Questions navigator */}
      <div style={{ marginTop: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {questions.map((q, idx) => (
          <button
            key={q.id}
            onClick={() => setCurrentQuestionIdx(idx)}
            style={{
              width: '36px', height: '36px', borderRadius: '6px',
              border: `2px solid ${idx === currentQuestionIdx ? 'var(--primary)' : answers[q.id] !== undefined ? 'var(--success)' : 'var(--border)'}`,
              backgroundColor: idx === currentQuestionIdx ? 'var(--primary)' : answers[q.id] !== undefined ? 'rgba(34,197,94,0.12)' : 'transparent',
              color: idx === currentQuestionIdx ? 'white' : 'var(--text-main)',
              fontWeight: 'bold', cursor: 'pointer', fontSize: '0.85rem'
            }}
          >
            {idx + 1}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TestSession;
