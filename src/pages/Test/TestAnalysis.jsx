import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../../services/supabaseReal';
import { X, ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';

const TestAnalysis = () => {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [result, setResult] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal holati — qaysi savol tanlandi
  const [selectedQ, setSelectedQ] = useState(null); // { q, userPick, isCorrect }

  const queryParams = new URLSearchParams(location.search);
  const isMock = queryParams.get('type') === 'mock';

  useEffect(() => {
    fetchAnalysisData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resultId]);

  async function fetchAnalysisData() {
    setLoading(true);
    let resData, resError;

    if (isMock) {
      const { data, error } = await supabase
        .from('mock_registrations')
        .select('*, mock_tests(title, question_count)')
        .eq('id', resultId)
        .single();
      resData = data;
      resError = error;
      if (resData?.mock_tests) {
        resData.subjects = { name: resData.mock_tests.title };
        resData.total = resData.mock_tests.question_count;
      }
    } else {
      const { data, error } = await supabase
        .from('results')
        .select('*, subjects(name)')
        .eq('id', resultId)
        .single();
      resData = data;
      resError = error;
    }

    if (resError || !resData) {
      alert("Natija topilmadi yoki sizga tegishli emas!");
      navigate('/history');
      return;
    }

    setResult(resData);

    if (resData.user_answers && Object.keys(resData.user_answers).length > 0) {
      const qIds = Object.keys(resData.user_answers).map(id => parseInt(id));
      const { data: qData } = await supabase
        .from('questions')
        .select('*')
        .in('id', qIds);
      if (qData) setQuestions(qData);
    }

    setLoading(false);
  }

  const openModal = (q) => {
    const userPick = result?.user_answers?.[q.id];
    const isCorrect = userPick === q.correct_option_idx;
    setSelectedQ({ q, userPick, isCorrect });
  };

  const closeModal = () => setSelectedQ(null);

  // Keyingi / oldingi savol uchun
  const navigateModal = (dir) => {
    if (!selectedQ) return;
    const idx = questions.findIndex(q => q.id === selectedQ.q.id);
    const nextIdx = idx + dir;
    if (nextIdx >= 0 && nextIdx < questions.length) {
      openModal(questions[nextIdx]);
    }
  };

  if (loading) return (
    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
      Tahlil yuklanmoqda...
    </div>
  );

  const correctCount = result?.score ?? 0;
  const totalCount = result?.total ?? questions.length;
  const incorrectCount = totalCount - correctCount;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '1rem 1rem 5rem 1rem' }}>

      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 style={{ margin: 0, fontSize: '1.4rem' }}>Test Tahlili</h1>
        <button className="btn btn-outline" onClick={() => navigate('/history')}>← Orqaga</button>
      </div>

      {/* Statistika */}
      <div className="card mb-4" style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.85rem' }}>Fan</p>
          <p style={{ margin: 0, fontWeight: '600', fontSize: '1rem' }}>{result?.subjects?.name}</p>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ textAlign: 'center' }}>
          <p style={{ margin: 0, color: 'var(--success)', fontWeight: 'bold', fontSize: '1.4rem' }}>{correctCount}</p>
          <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>✅ To'g'ri</p>
        </div>
        <div style={{ textAlign: 'center' }}>
          <p style={{ margin: 0, color: 'var(--danger)', fontWeight: 'bold', fontSize: '1.4rem' }}>{incorrectCount}</p>
          <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>❌ Xato</p>
        </div>
        <div style={{ textAlign: 'center' }}>
          <p style={{ margin: 0, fontWeight: 'bold', fontSize: '1.4rem' }}>{Math.round((correctCount / totalCount) * 100)}%</p>
          <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Ball</p>
        </div>
      </div>

      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
        💡 Har bir savolga bosing — variantlar va yechim ko'rinadi.
      </p>

      {/* Savol kartalari grid */}
      {questions.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>
          Javob ma'lumotlari topilmadi. (Eski natija bo'lishi mumkin)
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {questions.map((q, index) => {
            const userPick = result?.user_answers?.[q.id];
            const isCorrect = userPick === q.correct_option_idx;

            return (
              <div
                key={q.id}
                onClick={() => openModal(q)}
                style={{
                  padding: '1rem 1.25rem',
                  borderRadius: 'var(--radius-md)',
                  border: `2px solid ${isCorrect ? 'var(--success)' : 'var(--danger)'}`,
                  backgroundColor: isCorrect ? 'rgba(34,197,94,0.05)' : 'rgba(239,68,68,0.04)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  transition: 'box-shadow 0.15s, transform 0.1s',
                }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'none'; }}
              >
                {/* Raqam badge */}
                <div style={{
                  width: '36px', height: '36px', flexShrink: 0, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 'bold', fontSize: '0.9rem',
                  backgroundColor: isCorrect ? 'var(--success)' : 'var(--danger)',
                  color: 'white'
                }}>
                  {index + 1}
                </div>

                {/* Savol matni */}
                <p style={{
                  margin: 0, flex: 1, fontSize: '0.95rem', lineHeight: '1.4',
                  overflow: 'hidden', textOverflow: 'ellipsis',
                  display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical'
                }}>
                  {q.text}
                </p>

                {/* Ko'rsatkich */}
                <div style={{ flexShrink: 0, color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'right', lineHeight: 1.3 }}>
                  <div style={{ color: isCorrect ? 'var(--success)' : 'var(--danger)', fontWeight: '600', fontSize: '1rem' }}>
                    {isCorrect ? '✅' : '❌'}
                  </div>
                  <div>Bosing</div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ===== DETAIL MODAL ===== */}
      {selectedQ && (
        <div
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 9999,
            display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
            padding: '0'
          }}
          onClick={closeModal}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              backgroundColor: 'var(--surface)',
              borderRadius: '20px 20px 0 0',
              width: '100%', maxWidth: '600px',
              maxHeight: '92vh', overflowY: 'auto',
              padding: '1.5rem',
              animation: 'slideUp 0.25s ease'
            }}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '32px', height: '32px', borderRadius: '50%',
                  backgroundColor: selectedQ.isCorrect ? 'var(--success)' : 'var(--danger)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '0.85rem'
                }}>
                  {questions.findIndex(q => q.id === selectedQ.q.id) + 1}
                </div>
                <span style={{ fontWeight: '600', color: selectedQ.isCorrect ? 'var(--success)' : 'var(--danger)', fontSize: '0.95rem' }}>
                  {selectedQ.isCorrect ? '✅ To\'g\'ri javob berdingiz' : '❌ Xato javob berdingiz'}
                </span>
              </div>
              <button onClick={closeModal} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}>
                <X size={22} color="var(--text-muted)" />
              </button>
            </div>

            {/* Savol matni */}
            <p style={{ margin: '0 0 1.25rem 0', fontSize: '1.05rem', lineHeight: '1.6', fontWeight: '500' }}>
              {selectedQ.q.text}
            </p>

            {/* Rasm (agar bo'lsa) */}
            {selectedQ.q.image_url && (
              <img
                src={selectedQ.q.image_url}
                alt="Savol rasmi"
                style={{ width: '100%', maxHeight: '200px', objectFit: 'contain', backgroundColor: '#f8fafc', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem' }}
              />
            )}

            {/* Variantlar */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1.25rem' }}>
              {selectedQ.q.options.map((opt, idx) => {
                const isThisCorrect = idx === selectedQ.q.correct_option_idx;
                const isUserPick = idx === selectedQ.userPick;

                let borderColor = 'var(--border)';
                let bgColor = 'transparent';
                let label = ['A', 'B', 'C', 'D'][idx];
                let labelBg = 'var(--background)';
                let labelColor = 'var(--text-muted)';
                let icon = null;

                if (isThisCorrect) {
                  borderColor = 'var(--success)';
                  bgColor = 'rgba(34,197,94,0.08)';
                  labelBg = 'var(--success)';
                  labelColor = 'white';
                  icon = '✅';
                }
                if (isUserPick && !selectedQ.isCorrect) {
                  borderColor = 'var(--danger)';
                  bgColor = 'rgba(239,68,68,0.08)';
                  if (!isThisCorrect) {
                    labelBg = 'var(--danger)';
                    labelColor = 'white';
                    icon = '❌';
                  }
                }

                return (
                  <div
                    key={idx}
                    style={{
                      padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)',
                      border: `2px solid ${borderColor}`, backgroundColor: bgColor,
                      display: 'flex', alignItems: 'center', gap: '10px'
                    }}
                  >
                    <div style={{
                      width: '28px', height: '28px', flexShrink: 0,
                      borderRadius: '50%', backgroundColor: labelBg,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: labelColor, fontWeight: 'bold', fontSize: '0.8rem', border: `2px solid ${borderColor}`
                    }}>
                      {label}
                    </div>
                    <span style={{ flex: 1, fontSize: '0.95rem' }}>{opt}</span>
                    {icon && <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>{icon}</span>}
                  </div>
                );
              })}
            </div>

            {/* Siz tanlagan / To'g'ri javob (agar xato bo'lsa) */}
            {!selectedQ.isCorrect && (
              <div style={{ padding: '0.75rem', backgroundColor: 'rgba(239,68,68,0.07)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: '0.875rem', borderLeft: '3px solid var(--danger)' }}>
                <strong style={{ color: 'var(--danger)' }}>Siz tanladingiz:</strong>{' '}
                {selectedQ.userPick !== undefined ? `${['A', 'B', 'C', 'D'][selectedQ.userPick]}) ${selectedQ.q.options[selectedQ.userPick]}` : 'Javob berilmadi'}
                <br />
                <strong style={{ color: 'var(--success)' }}>To'g'ri javob:</strong>{' '}
                {`${['A', 'B', 'C', 'D'][selectedQ.q.correct_option_idx]}) ${selectedQ.q.options[selectedQ.q.correct_option_idx]}`}
              </div>
            )}

            {/* Yechim / Izoh */}
            {selectedQ.q.explanation ? (
              <div style={{ padding: '1rem', backgroundColor: 'rgba(37,99,235,0.07)', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--primary)', fontSize: '0.9rem', lineHeight: '1.6' }}>
                <p style={{ margin: '0 0 0.4rem 0', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary)' }}>
                  <BookOpen size={16} /> Yechim va Izoh:
                </p>
                <p style={{ margin: 0 }}>{selectedQ.q.explanation}</p>
              </div>
            ) : (
              <div style={{ padding: '0.75rem', backgroundColor: 'var(--background)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', color: 'var(--text-muted)', textAlign: 'center', border: '1px dashed var(--border)' }}>
                Bu savol uchun izoh hali qo'shilmagan.
              </div>
            )}

            {/* Oldingi / Keyingi navigatsiya */}
            <div style={{ display: 'flex', gap: '8px', marginTop: '1.5rem' }}>
              <button
                className="btn btn-outline"
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                onClick={() => navigateModal(-1)}
                disabled={questions.findIndex(q => q.id === selectedQ.q.id) === 0}
              >
                <ChevronLeft size={18} /> Oldingi
              </button>
              <button
                className="btn btn-outline"
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                onClick={() => navigateModal(1)}
                disabled={questions.findIndex(q => q.id === selectedQ.q.id) === questions.length - 1}
              >
                Keyingi <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default TestAnalysis;
