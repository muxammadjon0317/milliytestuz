import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../services/supabaseReal';
import { Clock, Calendar, CreditCard, UploadCloud, AlertCircle, CheckCircle, X, Image } from 'lucide-react';

const MockDetails = () => {
  const { mockId } = useParams();
  const navigate = useNavigate();
  const [mockInfo, setMockInfo] = useState(null);
  const [userStatus, setUserStatus] = useState(null); // 'none', 'pending', 'approved', 'rejected'
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  const [regInfo, setRegInfo] = useState(null);
  const [serverTime, setServerTime] = useState(null);

  useEffect(() => {
    fetchMockData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mockId]);

  const fetchMockData = async () => {
    setLoading(true);
    // Get mock info
    const { data: mockData } = await supabase.from('mock_tests').select('*').eq('id', mockId).single();
    if (mockData) setMockInfo(mockData);

    // Get user registration status
    const { data: { user } } = await supabase.auth.getUser();
    if (user && mockData) {
      const { data: regData } = await supabase
        .from('mock_registrations')
        .select('*')
        .eq('mock_test_id', mockData.id)
        .eq('user_id', user.id)
        .maybeSingle(); // maybeSingle returns null if 0 rows, single throws error

      if (regData) {
        setRegInfo(regData);
        if (regData.completed_at) {
          setUserStatus('completed');
        } else {
          setUserStatus(regData.status);
        }
      } else {
        setUserStatus('none');
      }
    }

    // Get server time to prevent local clock manipulation
    const { data: stData } = await supabase.rpc('get_server_time');
    setServerTime(stData ? new Date(stData) : new Date());

    setLoading(false);
  };


  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Yuklanmoqda...</div>;
  if (!mockInfo) return <div style={{ padding: '2rem', textAlign: 'center' }}>Bunday test topilmadi.</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1>{mockInfo.title}</h1>
        <button className="btn btn-outline" onClick={() => navigate('/')}>Orqaga</button>
      </div>

      <div className="card mb-6" style={{ borderTop: '4px solid #eab308' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Test Haqida Ma'lumot</h2>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div style={{ padding: '10px', backgroundColor: 'var(--background)', borderRadius: '50%' }}>
              <Calendar size={20} color="var(--primary)" />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>Boshlanish vaqti</p>
              <p style={{ margin: 0, fontWeight: '600' }}>{new Date(mockInfo.start_time).toLocaleString('uz-UZ')}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div style={{ padding: '10px', backgroundColor: 'var(--background)', borderRadius: '50%' }}>
              <Clock size={20} color="var(--primary)" />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>Davomiyligi</p>
              <p style={{ margin: 0, fontWeight: '600' }}>{mockInfo.duration_minutes} daqiqa</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div style={{ padding: '10px', backgroundColor: 'var(--background)', borderRadius: '50%' }}>
              <CreditCard size={20} color="var(--primary)" />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>Narxi</p>
              <p style={{ margin: 0, fontWeight: '600' }}>{mockInfo.price} so'm</p>
            </div>
          </div>
        </div>

        <div style={{ padding: '1rem', backgroundColor: '#fdfbeb', border: '1px solid #fef08a', borderRadius: 'var(--radius-md)', marginTop: '1rem' }}>
          <p style={{ margin: 0, color: '#ca8a04', fontSize: '0.9rem' }}>
            <strong>Diqqat:</strong> Ushbu test real imtihon standartlariga qat'iy javob beradi. Tol'ov qilingandan so'ng qaytarilmaydi. Fan turi: {mockInfo.subject_type}. Tushadigan savollar: {mockInfo.question_count} ta.
          </p>
        </div>
      </div>

      {message && (
        <div style={{ padding: '1rem', marginBottom: '1.5rem', borderRadius: 'var(--radius-md)', backgroundColor: message.includes('Xatolik') || message.includes('Iltimos') ? '#fee2e2' : '#dcfce7', color: message.includes('Xatolik') || message.includes('Iltimos') ? 'var(--danger)' : 'var(--success)' }}>
          {message}
        </div>
      )}

      {/* REGISTRATION LOGIC / STATUS */}
      {userStatus === 'none' && (
        <div className="card">
          <h2 style={{ marginBottom: '1rem' }}>To'lov Qilish</h2>
          {serverTime > new Date(mockInfo.start_time) ? (
            <div style={{ padding: '1.5rem', backgroundColor: '#fee2e2', color: 'var(--danger)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
              <AlertCircle size={32} style={{ margin: '0 auto 0.5rem auto' }} />
              <h3 style={{ margin: '0 0 0.5rem 0' }}>Qabul yopilgan</h3>
              <p style={{ margin: 0 }}>Ushbu imtihon boshlanganligi sababli to'lov qabul qilinmaydi va ro'yxatdan o'tish to'xtatilgan.</p>
            </div>
          ) : (
            <>
              {/* Karta rekvizitlari */}
              <div style={{ padding: '1rem', backgroundColor: '#eff6ff', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', borderLeft: '4px solid var(--primary)' }}>
                <p style={{ margin: '0 0 4px 0', fontWeight: '600', color: 'var(--primary)', fontSize: '0.9rem' }}>💳 To'lov rekvizitlari:</p>
                <p style={{ margin: 0, fontSize: '1.15rem', fontWeight: 'bold', letterSpacing: '1px', fontFamily: 'monospace' }}>9860 2466 0241 0630</p>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Muxammadjon Raximjonov</p>
                <p style={{ margin: '8px 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  To'lovdan so'ng chek rasmini quyida yuklang
                </p>
              </div>

              {/* Rasm tanlash / preview */}
              {!imagePreview ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    border: '2px dashed var(--primary)', borderRadius: 'var(--radius-md)',
                    padding: '2.5rem 1rem', textAlign: 'center', cursor: 'pointer',
                    backgroundColor: 'rgba(37,99,235,0.03)', marginBottom: '1rem', transition: 'background 0.2s'
                  }}
                >
                  <Image size={40} color="var(--primary)" style={{ margin: '0 auto 0.75rem' }} />
                  <p style={{ margin: 0, fontWeight: '600', color: 'var(--primary)', fontSize: '1rem' }}>
                    Chek rasmini tanlang
                  </p>
                  <p style={{ margin: '0.4rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    📱 Galereya yoki kameradan tanlang · JPG, PNG · maks 10MB
                  </p>
                </div>
              ) : (
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '2px solid var(--success)' }}>
                    <img
                      src={imagePreview}
                      alt="Chek"
                      style={{ width: '100%', maxHeight: '300px', objectFit: 'contain', backgroundColor: '#f8fafc' }}
                    />
                    <button
                      onClick={() => { setImagePreview(null); setSelectedFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                      style={{
                        position: 'absolute', top: '8px', right: '8px',
                        background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%',
                        width: '32px', height: '32px', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}
                    >
                      <X size={16} color="white" />
                    </button>
                  </div>
                  <p style={{ margin: '0.4rem 0 0 0', fontSize: '0.8rem', color: 'var(--success)' }}>
                    ✅ {selectedFile?.name} ({(selectedFile?.size / 1024 / 1024).toFixed(1)} MB)
                  </p>
                </div>
              )}

              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (!file) return;
                  if (!file.type.startsWith('image/')) { setMessage('❌ Faqat rasm fayllari qabul qilinadi.'); return; }
                  if (file.size > 10 * 1024 * 1024) { setMessage('❌ Rasm hajmi 10MB dan oshmasligi kerak.'); return; }
                  setSelectedFile(file);
                  setImagePreview(URL.createObjectURL(file));
                  setMessage('');
                }}
              />

              {/* Yuborish tugmasi */}
              <button
                className="btn btn-primary btn-full"
                style={{ padding: '1rem', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                onClick={async () => {
                  if (!selectedFile) { fileInputRef.current?.click(); return; }
                  setUploading(true); setMessage('');
                  try {
                    const { data: { user } } = await supabase.auth.getUser();
                    const fileExt = selectedFile.name.split('.').pop();
                    const fileName = `receipt_${user.id}_${Date.now()}.${fileExt}`;
                    const { error: uploadError } = await supabase.storage.from('receipts').upload(fileName, selectedFile);
                    if (uploadError) throw new Error(uploadError.message);
                    const { data: urlData } = supabase.storage.from('receipts').getPublicUrl(fileName);
                    const { error } = await supabase.from('mock_registrations').insert([{ mock_test_id: mockId, user_id: user.id, receipt_url: urlData.publicUrl, status: 'pending' }]);
                    if (error) throw error;
                    setUserStatus('pending'); setImagePreview(null); setSelectedFile(null);
                  } catch (err) { setMessage('❌ ' + err.message); }
                  finally { setUploading(false); }
                }}
                disabled={uploading}
              >
                {uploading ? '⏳ Yuklanmoqda...' : !imagePreview ? <><Image size={18} /> Chek rasmini tanlang</> : <><UploadCloud size={18} /> Chekni Yuborish</>}
              </button>
            </>
          )}
        </div>
      )}

      {userStatus === 'pending' && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <div style={{ display: 'inline-flex', padding: '1rem', backgroundColor: '#fef3c7', borderRadius: '50%', marginBottom: '1rem' }}>
            <Clock size={40} color="#d97706" />
          </div>
          <h2 style={{ color: '#92400e', marginBottom: '0.5rem' }}>Tasdiqlashni Kuting</h2>
          <p style={{ color: '#b45309', maxWidth: '400px', margin: '0 auto 1.5rem auto' }}>
            Sizning to'lovingiz admin tekshiruvida. Agar to'lov 8 soat ichida tasdiqlanmasa, administrator bilan yozishishingiz mumkin: <strong>@Milliytestadmin</strong>
          </p>

          <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#eff6ff', borderRadius: 'var(--radius-md)', color: '#1d4ed8', border: '1px solid #bfdbfe', fontSize: '0.9rem' }}>
            <p style={{ margin: 0 }}>
              <strong>Eslatma:</strong> Saytimiz orqali test haqida xabar olish uchun brauzeringizdan <strong>Bildirishnoma (Notification)</strong> ga ruxsat bering.
            </p>
          </div>
        </div>
      )}

      {userStatus === 'rejected' && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 1rem', borderTop: '4px solid var(--danger)' }}>
          <div style={{ display: 'inline-flex', padding: '1rem', backgroundColor: '#fee2e2', borderRadius: '50%', marginBottom: '1rem' }}>
            <AlertCircle size={40} color="var(--danger)" />
          </div>
          <h2 style={{ color: 'var(--danger)', marginBottom: '0.5rem' }}>To'lov Rad Etildi!</h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto 1.5rem auto' }}>
            Siz yuklagan chek xato yoki to'lov bizga yetib kelmagan deb topildi. Muammo bo'lsa adminga yozing: <strong>@Milliytestadmin</strong>
          </p>
          <button className="btn btn-outline" onClick={() => setUserStatus('none')}>Boshqa chek yuklash</button>
        </div>
      )}

      {userStatus === 'approved' && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 1rem', borderTop: '4px solid var(--success)', background: 'linear-gradient(to bottom, #f0fdf4, white)' }}>
          <h2 style={{ color: 'var(--success)', marginBottom: '0.5rem' }}>Siz ro'yxatdan o'tgansiz! 🎉</h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto 1.5rem auto' }}>
            Siz imtihonda ishtirok etishga ruxsat oldingiz. Test boshlanishigacha saytdagi "Qo'ng'iroqcha" orqali bildirishnomalar olishingiz mumkin.
          </p>

          <div className="flex flex-col items-center gap-3">
            <button className="btn btn-primary" onClick={() => navigate(`/mock/session/${mockId}`)}>
              Test Sahifasiga O'tish (Kutish zaliga)
            </button>
            <p style={{ margin: '1rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              *Test boshlanishidan avval bildirishnoma sizga brauzer orqali yuboriladi. Xabarnomalarni yoqishni unutmang.
            </p>
          </div>
        </div>
      )}

      {userStatus === 'completed' && regInfo && (
        <div className="card" style={{ textAlign: 'center', padding: '2rem 1rem', borderTop: '4px solid var(--primary)' }}>
          {(() => {
            const completed = new Date(regInfo.completed_at);
            const now = serverTime || new Date();
            // 8 soatlik kutish talabi: 8 * 60 * 60 * 1000 millisekund
            const hoursDiff = (now - completed) / (1000 * 60 * 60);

            if (hoursDiff < 8) {
              return (
                <div>
                  <div style={{ display: 'inline-flex', padding: '1rem', backgroundColor: '#eff6ff', borderRadius: '50%', marginBottom: '1rem' }}>
                    <Clock size={40} color="var(--primary)" />
                  </div>
                  <h2 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>Natijalar hisoblanmoqda...</h2>
                  <p style={{ color: 'var(--text-muted)', maxWidth: '450px', margin: '0 auto' }}>
                    Siz testni muvaffaqiyatli yakunlagansiz. Qoidalarga muvofiq, test analizlari va milliy sertifikat darajangiz (ballingiz) imtihon tugaganidan <strong>8 soat</strong> o'tib sahifada e'lon qilinadi.
                  </p>
                </div>
              );
            } else {
              // 8 soatdan o'tdi, Sertifikat ko'rsatamiz
              const correctAnswers = regInfo.score;
              const totalQuestions = mockInfo.question_count;
              const percentage = (correctAnswers / totalQuestions) * 100;

              // Simulated Rasch Ability Score (100-200 diapazon uchun bazaviy hisob-kitob, hozircha foizga asoslanadi)
              let abilityScore = Math.round(100 + percentage);
              if (correctAnswers === 0) abilityScore = 0; // Umuman ishlamasa 0

              let grade = 'C';
              let gradeColor = 'var(--text-muted)';

              if (abilityScore >= 185) { grade = 'A+'; gradeColor = 'var(--success)'; }
              else if (abilityScore >= 170) { grade = 'A'; gradeColor = '#0284c7'; } // blue
              else if (abilityScore >= 150) { grade = 'B'; gradeColor = '#ca8a04'; } // yellow
              else if (abilityScore >= 130) { grade = 'C'; gradeColor = '#f97316'; } // orange
              else { grade = 'Past'; gradeColor = 'var(--danger)'; }

              return (
                <div style={{ border: '2px solid #e5e7eb', borderRadius: 'var(--radius-md)', padding: '2rem', background: 'linear-gradient(to right, #ffffff, #f9fafb)' }}>
                  <div style={{ display: 'inline-block', padding: '4px 12px', backgroundColor: 'var(--primary)', color: 'white', borderRadius: '16px', fontSize: '0.8rem', marginBottom: '1rem' }}>
                    RASCH HISOBI
                  </div>
                  <h2 style={{ fontSize: '1.5rem', textTransform: 'uppercase', letterSpacing: '2px', color: 'var(--text-main)', marginBottom: '1.5rem' }}>Milliy Sertifikat Natijasi</h2>
                  <div style={{ width: '100px', height: '100px', borderRadius: '50%', border: `4px solid ${gradeColor}`, color: gradeColor, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto', fontSize: '2.5rem', fontWeight: 'bold', backgroundColor: 'white' }}>
                    {grade}
                  </div>

                  <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem', color: 'var(--text-muted)' }}>Umumiy ball: <span style={{ color: "var(--text-main)", fontWeight: 'bold', fontSize: '1.8rem' }}>{abilityScore}</span></h3>

                  <div className="flex justify-center gap-4 mb-6 mt-4" style={{ flexWrap: 'wrap' }}>
                    <div style={{ padding: '0.5rem 1rem', backgroundColor: '#dcfce7', borderRadius: 'var(--radius-md)', color: 'var(--success)', border: '1px solid #bbf7d0' }}>
                      To'g'ri javoblar: <strong>{correctAnswers}</strong>
                    </div>
                    <div style={{ padding: '0.5rem 1rem', backgroundColor: '#fee2e2', borderRadius: 'var(--radius-md)', color: 'var(--danger)', border: '1px solid #fecaca' }}>
                      Noto'g'ri javoblar: <strong>{totalQuestions - correctAnswers}</strong>
                    </div>
                  </div>

                  <button className="btn btn-outline" style={{ display: 'block', width: '100%' }} onClick={() => navigate(`/test/analysis/${regInfo.id}?type=mock`)}>
                    Xatolarni tahlil qilish (Analiz)
                  </button>
                </div>
              );
            }
          })()}
        </div>
      )}
    </div>
  );
};

export default MockDetails;
