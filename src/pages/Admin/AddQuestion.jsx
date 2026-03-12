import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../services/supabaseReal';
import { Image, X, CheckCircle, BookOpen, Loader } from 'lucide-react';

const AddQuestion = () => {

  const imageInputRef = useRef(null);


  const [examType, setExamType] = useState('Milliy Sertifikat');
  const [subjectName, setSubjectName] = useState('Matematika');
  const [questionText, setQuestionText] = useState('');
  const [options, setOptions] = useState({ A: '', B: '', C: '', D: '' });
  const [correctOption, setCorrectOption] = useState('A');
  const [explanation, setExplanation] = useState('');

  // Rasm yuklash holati
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageUploading, setImageUploading] = useState(false);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);



  const insertSymbol = (sym) => setQuestionText(prev => prev + sym);

  // Rasm tanlash
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert("Faqat rasm fayllari (.jpg, .png, .webp) qabul qilinadi!");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Rasm hajmi 5MB dan oshmasligi kerak!");
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // Rasmni ko'rsatish uchun drag-drop
  const handleDragOver = (e) => { e.preventDefault(); };
  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  const handleSave = async () => {
    if (!questionText.trim() || !options.A || !options.B || !options.C || !options.D) {
      alert("Iltimos, savol matni va barcha 4 ta variantni to'ldiring!");
      return;
    }

    setLoading(true);
    setSuccess(false);

    try {
      // 1. Fan topish yoki yaratish
      let currentSubjectId = null;
      const { data: existingSubjects } = await supabase
        .from('subjects')
        .select('id')
        .eq('name', subjectName)
        .eq('type', examType)
        .limit(1);

      if (existingSubjects && existingSubjects.length > 0) {
        currentSubjectId = existingSubjects[0].id;
      } else {
        const { data: newSubject, error: subjectError } = await supabase
          .from('subjects')
          .insert([{ name: subjectName, type: examType, icon: 'BookOpen' }])
          .select()
          .single();
        if (subjectError) throw subjectError;
        currentSubjectId = newSubject.id;
      }

      // 2. Rasm yuklash (agar tanlangan bo'lsa)
      let imageUrl = null;
      if (imageFile) {
        setImageUploading(true);
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `q_${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('question-images')
          .upload(fileName, imageFile, { cacheControl: '3600', upsert: false });

        if (uploadError) throw new Error('Rasm yuklashda xatolik: ' + uploadError.message);

        const { data: urlData } = supabase.storage.from('question-images').getPublicUrl(fileName);
        imageUrl = urlData.publicUrl;
        setImageUploading(false);
      }

      // 3. Savol kiritish
      const optionsArray = [options.A, options.B, options.C, options.D];
      const correctIdx = ['A', 'B', 'C', 'D'].indexOf(correctOption);

      const { error: questionError } = await supabase
        .from('questions')
        .insert([{
          subject_id: currentSubjectId,
          text: questionText,
          options: optionsArray,
          correct_option_idx: correctIdx,
          explanation: explanation.trim() || null,
          image_url: imageUrl
        }]);

      if (questionError) throw questionError;

      setSuccess(true);
      // Formani tozalash
      setQuestionText('');
      setOptions({ A: '', B: '', C: '', D: '' });
      setCorrectOption('A');
      setExplanation('');
      removeImage();

      setTimeout(() => setSuccess(false), 4000);

    } catch (err) {
      alert(`Xato: ${err.message}`);
    } finally {
      setLoading(false);
      setImageUploading(false);
    }
  };

  const mathSymbols = ['α', 'β', 'γ', 'Δ', 'π', 'θ', '∑', '∫', '√', '∞', '≈', '≠', '≤', '≥', '±', '×', '÷', '°', '²', '³', '½'];

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '1rem 1rem 6rem 1rem' }}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link to="/admin" className="btn btn-outline" style={{ padding: '0.4rem 0.7rem' }}>← Orqa</Link>
        <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Yangi Savol Qo'shish</h1>
      </div>

      {/* Muvaffaqiyat xabari */}
      {success && (
        <div style={{ padding: '1rem', marginBottom: '1.5rem', borderRadius: 'var(--radius-md)', backgroundColor: '#dcfce7', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1rem' }}>
          <CheckCircle size={22} />
          <strong>Savol muvaffaqiyatli saqlandi!</strong> Yangi savol kiritishingiz mumkin.
        </div>
      )}

      <div className="card">
        {/* Fan va imtihon turi */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Imtihon turi</label>
            <select className="form-input" value={examType} onChange={e => setExamType(e.target.value)}>
              <option value="Milliy Sertifikat">Milliy Sertifikat</option>
              <option value="Attestatsiya">Attestatsiya</option>
              <option value="DTM (Majburiy fanlar)">DTM (Majburiy fanlar)</option>
              <option value="DTM (Asosiy fanlar)">DTM (Asosiy fanlar)</option>
            </select>
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Fan nomi</label>
            <select className="form-input" value={subjectName} onChange={e => setSubjectName(e.target.value)}>
              <option>Matematika</option>
              <option>Fizika</option>
              <option>Kimyo</option>
              <option>Biologiya</option>
              <option>Tarix</option>
              <option>Ona tili</option>
              <option>Ingliz tili</option>
              <option>Informatika</option>
              <option>Geografiya</option>
              <option>Adabiyot</option>
            </select>
          </div>
        </div>

        {/* Savol matni */}
        <div className="form-group">
          {/* Ilmiy belgilar klaviaturasi */}
          <label className="form-label">Maxsus belgilar</label>
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '8px' }}>
            {mathSymbols.map(sym => (
              <button
                key={sym}
                type="button"
                onClick={() => insertSymbol(sym)}
                style={{
                  padding: '4px 9px', border: '1px solid var(--border)', borderRadius: '6px',
                  cursor: 'pointer', backgroundColor: 'var(--background)', fontSize: '1rem',
                  fontWeight: '500', transition: 'background 0.15s'
                }}
                title={sym}
              >
                {sym}
              </button>
            ))}
          </div>

          <label className="form-label">Savol matni *</label>
          <textarea
            className="form-input"
            rows="4"
            placeholder="Savol shartini to'liq kiriting..."
            value={questionText}
            onChange={e => setQuestionText(e.target.value)}
            style={{ fontSize: '1rem', lineHeight: '1.6' }}
          />
        </div>

        {/* Rasm yuklash */}
        <div className="form-group">
          <label className="form-label">Savol rasmi / chizmasi (Ixtiyoriy)</label>

          {!imagePreview ? (
            <div
              onClick={() => imageInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              style={{
                border: '2px dashed var(--primary)', borderRadius: 'var(--radius-md)',
                padding: '2rem', textAlign: 'center', cursor: 'pointer',
                backgroundColor: 'rgba(37,99,235,0.04)', transition: 'background 0.2s'
              }}
            >
              <Image size={36} color="var(--primary)" style={{ margin: '0 auto 0.5rem' }} />
              <p style={{ margin: 0, fontWeight: '500', color: 'var(--primary)' }}>
                Rasmni bu yerga tashlang yoki bosing
              </p>
              <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                JPG, PNG, WEBP — maks 5MB | Qurilmadan galereya/fayl menejeri ochiladi
              </p>
            </div>
          ) : (
            <div style={{ position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '2px solid var(--success)' }}>
              <img
                src={imagePreview}
                alt="preview"
                style={{ width: '100%', maxHeight: '250px', objectFit: 'contain', backgroundColor: '#f8fafc' }}
              />
              <button
                onClick={removeImage}
                style={{
                  position: 'absolute', top: '8px', right: '8px',
                  background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%',
                  width: '30px', height: '30px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
              >
                <X size={16} color="white" />
              </button>
              <div style={{ padding: '0.5rem 0.75rem', background: '#dcfce7', fontSize: '0.8rem', color: 'var(--success)' }}>
                ✅ {imageFile?.name} ({(imageFile?.size / 1024).toFixed(0)} KB)
              </div>
            </div>
          )}

          <input
            type="file"
            ref={imageInputRef}
            accept="image/*"
            capture="environment"
            onChange={handleImageChange}
            style={{ display: 'none' }}
          />
        </div>

        {/* Javob variantlari */}
        <div>
          <label className="form-label">Javob variantlari * <span style={{ color: 'var(--text-muted)', fontWeight: '400', fontSize: '0.85rem' }}>(Radio = to'g'ri javob)</span></label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '1.5rem' }}>
            {['A', 'B', 'C', 'D'].map(letter => (
              <div
                key={letter}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '10px 14px', borderRadius: 'var(--radius-md)', transition: 'background 0.15s',
                  border: `2px solid ${correctOption === letter ? 'var(--success)' : 'var(--border)'}`,
                  backgroundColor: correctOption === letter ? 'rgba(34,197,94,0.06)' : 'transparent',
                }}
              >
                {/* Radio button */}
                <input
                  type="radio"
                  name="correctAnswer"
                  id={`opt-${letter}`}
                  checked={correctOption === letter}
                  onChange={() => setCorrectOption(letter)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--success)', flexShrink: 0 }}
                />
                <label
                  htmlFor={`opt-${letter}`}
                  style={{
                    fontWeight: 'bold', fontSize: '1rem', width: '22px', flexShrink: 0, cursor: 'pointer',
                    color: correctOption === letter ? 'var(--success)' : 'var(--text-muted)'
                  }}
                >
                  {letter})
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder={`${letter} varianti...`}
                  value={options[letter]}
                  onChange={e => setOptions(prev => ({ ...prev, [letter]: e.target.value }))}
                  style={{ flex: 1, margin: 0, border: 'none', padding: '0', background: 'transparent', fontSize: '0.95rem' }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Izoh / Yechim */}
        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <BookOpen size={16} color="var(--primary)" />
            Yechim va Izoh (Explanation) — Ixtiyoriy
          </label>
          <textarea
            className="form-input"
            rows="3"
            placeholder="Masalan: (a+b)² = a² + 2ab + b² formulasidan foydalanib, 5+3=8, 8²=64. To'g'ri javob A."
            value={explanation}
            onChange={e => setExplanation(e.target.value)}
            style={{ fontSize: '0.95rem', lineHeight: '1.6', borderColor: explanation ? 'var(--primary)' : undefined }}
          />
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.4rem', marginBottom: 0 }}>
            * O'quvchi xato javob bossa, bu izoh "Xatolar Tahlili" sahifasida ko'rinadi.
          </p>
        </div>

        {/* Saqlash tugmasi */}
        <button
          className="btn btn-primary btn-full"
          style={{ padding: '1rem', fontSize: '1.05rem', marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          onClick={handleSave}
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader size={18} style={{ animation: 'spin 1s linear infinite' }} />
              {imageUploading ? 'Rasm yuklanmoqda...' : 'Saqlanmoqda...'}
            </>
          ) : (
            '✅ Savolni Bazaga Saqlash'
          )}
        </button>
      </div>
    </div>
  );
};

export default AddQuestion;
