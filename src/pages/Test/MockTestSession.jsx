import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../services/supabaseReal';
import { Clock, CheckCircle } from 'lucide-react';

const MockTestSession = () => {
  const { mockId } = useParams();
  const navigate = useNavigate();

  const [mockInfo, setMockInfo] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { questionId: selectedOptionIdx }

  const [timeLeft, setTimeLeft] = useState(null);
  const [testStarted, setTestStarted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [loading, setLoading] = useState(true);

  // Bu erda tasdiqlanganini avval tekshiramiz
  useEffect(() => {
    checkAccessAndFetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mockId]);

  const checkAccessAndFetchData = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();

    // 1. Check Mock Info
    const { data: mockData } = await supabase.from('mock_tests').select('*').eq('id', mockId).single();
    if (!mockData) {
      alert("Test topilmadi");
      return navigate('/');
    }
    setMockInfo(mockData);

    // 2. Check if user is registered and approved
    const { data: regData } = await supabase
      .from('mock_registrations')
      .select('*')
      .eq('mock_test_id', mockId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (!regData || regData.status !== 'approved') {
      alert("Sizda ushbu testga kirish huquqi yo'q yoki to'lov tasdiqlanmagan!");
      return navigate(`/mock/${mockId}`);
    }

    if (regData.completed_at) {
      alert("Siz bu testni yakunlab bo'lgansiz. Natijalar kutilyapti.");
      return navigate(`/mock/${mockId}`);
    }

    // 3. To'g'ri bo'lsa, Test Boshlanish Vaqtini (API orqali) tekshiramiz
    const { data: serverTime } = await supabase.rpc('get_server_time');
    const now = serverTime ? new Date(serverTime) : new Date();
    const startTime = new Date(mockData.start_time);

    if (now < startTime) {
      // Countdown kerak
      setTimeLeft(Math.floor((startTime - now) / 1000));
    } else {
      // Boshlash mumkin
      startRealTest(mockData);
    }

    setLoading(false);
  };

  const startRealTest = async (mockData) => {
    setTestStarted(true);
    // Masalan, Matematika qidiramiz
    // Lekin Real hayotda mockData id ga bog'langan maxsus savollar olinadi. 
    // Hozir subject nomi mockData.subject_type ga teng savollarni olamiz.

    const { data: subjects } = await supabase.from('subjects').select('id').eq('name', mockData.subject_type);

    let subjectIds = [];
    if (subjects && subjects.length > 0) {
      subjectIds = subjects.map(s => s.id);
    }

    // Faqat kerakli maydonlarni tortamiz (correct_option_idx va explanation larni frontendga bermaymiz)
    let qQuery = supabase.from('questions').select('id, text, options, subject_id, image_url');
    if (subjectIds.length > 0) {
      qQuery = qQuery.in('subject_id', subjectIds);
    }

    qQuery = qQuery.limit(mockData.question_count);

    const { data: qData } = await qQuery;

    if (qData) {
      // shuffle
      const shuffled = qData.sort(() => 0.5 - Math.random());
      setQuestions(shuffled);
    }

    // Set duration timer
    setTimeLeft(mockData.duration_minutes * 60);
  };

  // Timer Effect
  useEffect(() => {
    if (timeLeft === null || isFinished) return;

    if (timeLeft <= 0) {
      if (!testStarted) {
        // Kutish vaqti tugadi, test shartta boshlanadi
        startRealTest(mockInfo);
      } else {
        // Test vaqti tugadi
        handleFinishTest();
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, testStarted, isFinished, mockInfo]);


  const handleOptionSelect = (questionId, optionIdx) => {
    setAnswers({
      ...answers,
      [questionId]: optionIdx
    });
  };

  const handleFinishTest = async () => {
    setIsFinished(true);
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();

    // Backend dagi RPC orqali baholash va saqlash
    const { data: regData } = await supabase
      .from('mock_registrations')
      .select('id')
      .eq('mock_test_id', mockId)
      .eq('user_id', user.id)
      .single();

    if (regData) {
      await supabase.rpc('submit_mock_test', {
        p_registration_id: regData.id,
        p_answers: answers
      });
    }

    setLoading(false);
  };

  const formatTime = (seconds) => {
    if (seconds < 0) return "00:00:00";
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Anti-Copy Logic
  useEffect(() => {
    const handleCopy = (e) => {
      e.preventDefault();
      e.clipboardData.setData('text/plain', 'Ushbu material MilliyTest.uz mualliflik huquqi ostidadir. Savollarni nusxalash mumkin emas. (Maxsus himoyalangan kod: MT-SEC-892)');
    };
    document.addEventListener('copy', handleCopy);
    return () => document.removeEventListener('copy', handleCopy);
  }, []);

  if (loading) return (
    <div style={{ padding: '2rem' }}>
      <div className="skeleton skeleton-title"></div>
      <div className="skeleton skeleton-box" style={{ height: '150px' }}></div>
      <div className="skeleton skeleton-text"></div>
      <div className="skeleton skeleton-text"></div>
    </div>
  );

  // 1-Hofat: Hali vaqt kelmadi (Kutish zali)
  if (!testStarted && !isFinished) {
    return (
      <div className="card" style={{ textAlign: 'center', margin: '2rem 0', borderTop: '4px solid var(--primary)' }}>
        <h2 style={{ marginBottom: '1rem' }}>Test boshlanishini kuting...</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Imtihon qat'iy vaqtda boshlanadi. Sahifani yopmang.</p>

        <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--primary)', fontFamily: 'monospace' }}>
          {formatTime(timeLeft)}
        </div>
        <p style={{ marginTop: '1rem' }}>qoldi</p>
      </div>
    );
  }

  // 3-Holat: Test tugadi
  if (isFinished) {
    return (
      <div className="card" style={{ textAlign: 'center', margin: '2rem 0', borderTop: '4px solid var(--success)' }}>
        <div style={{ display: 'inline-flex', padding: '1rem', backgroundColor: '#dcfce7', borderRadius: '50%', marginBottom: '1rem' }}>
          <CheckCircle size={40} color="var(--success)" />
        </div>
        <h2 style={{ color: 'var(--success)', marginBottom: '1rem' }}>Imtihon muvaffaqiyatli topshirildi!</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: '500px', margin: '0 auto 2rem auto', lineHeight: 1.6 }}>
          Sizning natijalaringiz tizimda saqlab qolindi. To'liq va tahliliy javoblar (sertifikat) yagona platforma doirasida <strong>qoida bo'yicha imtihondan kamida 8 soat o'tib</strong> e'lon qilinadi.
        </p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          Bosh Sahifaga Qaytish
        </button>
      </div>
    );
  }

  // 2-Holat: Test jarayoni (TestStarted === true)
  const currentQ = questions[currentQuestionIndex];

  return (
    <div className="test-session" style={{ userSelect: 'none', WebkitUserSelect: 'none', msUserSelect: 'none' }}>
      {/* Header bar */}
      <div className="flex justify-between items-center mb-6 p-4 card" style={{ position: 'sticky', top: 0, zIndex: 10 }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{mockInfo?.title}</h2>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Savol: {currentQuestionIndex + 1} / {questions.length}</p>
        </div>
        <div className="flex items-center gap-2" style={{ color: timeLeft < 300 ? 'var(--danger)' : 'var(--text-main)', fontWeight: 'bold' }}>
          <Clock size={20} />
          <span style={{ fontSize: '1.25rem', fontFamily: 'monospace' }}>{formatTime(timeLeft)}</span>
        </div>
      </div>

      <div className="card mb-6 test-question-card">
        <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', lineHeight: '1.6' }}>
          {currentQuestionIndex + 1}. {currentQ?.text}
        </h3>

        {currentQ?.image_url && (
          <img src={currentQ.image_url} alt="Question" style={{ maxWidth: '100%', marginBottom: '1.5rem', borderRadius: 'var(--radius-md)' }} />
        )}

        <div className="flex flex-col gap-3">
          {currentQ?.options.map((opt, idx) => (
            <button
              key={idx}
              className={`option-btn ${answers[currentQ.id] === idx ? 'selected' : ''}`}
              onClick={() => handleOptionSelect(currentQ.id, idx)}
            >
              <div className="option-letter">{['A', 'B', 'C', 'D'][idx]}</div>
              <div className="option-text">{opt}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-between mt-6">
        <button
          className="btn btn-outline"
          onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
          disabled={currentQuestionIndex === 0}
        >
          Oldingi
        </button>

        {currentQuestionIndex === questions.length - 1 ? (
          <button className="btn btn-success" onClick={handleFinishTest}>Imtihonni Yakunlash</button>
        ) : (
          <button
            className="btn btn-primary"
            onClick={() => setCurrentQuestionIndex(prev => Math.min(questions.length - 1, prev + 1))}
          >
            Keyingi
          </button>
        )}
      </div>
    </div>
  );
};

export default MockTestSession;
