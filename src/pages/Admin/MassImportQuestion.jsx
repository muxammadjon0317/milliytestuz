import { useState, useRef, useEffect } from 'react';
import { supabase } from '../../services/supabaseReal';
import { UploadCloud, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MassImportQuestion = () => {
  const [file, setFile] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const fileInputRef = useRef();
  const navigate = useNavigate();

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    const { data } = await supabase.from('subjects').select('*');
    if (data) setSubjects(data);
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && selected.name.endsWith('.csv')) {
      setFile(selected);
      setMessage('');
    } else {
      setFile(null);
      setMessage('Faqat .csv formatdagi fayllar qabul qilinadi.');
    }
  };

  const parseCSV = (text) => {
    // Eng oddiy CSV parser
    const lines = text.split('\n').filter(line => line.trim() !== '');
    // Faraz qilamizki strukturasi: Savol_matni, Option_A, Option_B, Option_C, Option_D, Togri_javob_indeksi(0-3), Izoh
    const parsedData = [];

    // Header ni tashlab o'tish (agar birinchi qator gibrid emas deb hisoblasak)
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map(c => c.trim().replace(/^"|"$/g, ''));
      if (cols.length >= 6) {
        parsedData.push({
          text: cols[0],
          options: [cols[1], cols[2], cols[3], cols[4]],
          correct_option_idx: parseInt(cols[5]),
          explanation: cols[6] || null
        });
      }
    }
    return parsedData;
  };

  const processImport = async () => {
    if (!file || !selectedSubject) {
      setMessage('Iltimos fanni va .csv faylni tanlang!');
      return;
    }

    setLoading(true);
    setMessage('');

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = e.target.result;
        const questionsToInsert = parseCSV(text);

        if (questionsToInsert.length === 0) {
          setMessage('Fayl ichidan bironta ham yaroqli savol topilmadi. Format xato bo\'lishi mumkin.');
          setLoading(false);
          return;
        }

        const formattedForDB = questionsToInsert.map(q => ({
          ...q,
          subject_id: parseInt(selectedSubject)
        }));

        // Barchasini birdaniga bazaga uramiz
        const { error } = await supabase.from('questions').insert(formattedForDB);

        if (error) {
          setMessage(`Xatolik: ${error.message}`);
        } else {
          setMessage(`Muvaffaqiyatli! Jami ${questionsToInsert.length} ta savol yuklandi.`);
          setFile(null);
          if (fileInputRef.current) fileInputRef.current.value = '';
        }
      } catch (err) {
        setMessage('Jaranyonda xatolik: ' + err.message);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <div className="flex items-center gap-4 mb-6">
        <button className="btn btn-outline" onClick={() => navigate('/admin/questions')}>
          <ArrowLeft size={20} /> Orqaga
        </button>
        <h1 style={{ margin: 0 }}>Savollarni Excel(CSV) orqali yuklash</h1>
      </div>

      <div className="card mb-6" style={{ borderTop: '4px solid var(--primary)' }}>
        <h3 style={{ marginBottom: '1rem' }}>Eslatma va Format</h3>
        <p style={{ fontSize: '0.9rem' }}>Fayl formati <strong>.csv</strong> (Comma Separated Values) bo'lishi shart. Excel orqali "Save As &gt; CSV" qilib saqlang.</p>
        <p style={{ fontSize: '0.9rem' }}><strong>Ustunlar ketma-ketligi:</strong> Savol matni, A variant, B variant, C variant, D variant, To'g'ri javob indeksi (0,1,2,3), Izoh(shart emas).</p>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>* 0 = A variant, 1 = B variant, va hokazo.</p>
      </div>

      <div className="card">
        <div className="form-group">
          <label className="form-label">Qaysi fanga yuklanadi?</label>
          <select
            className="form-input"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            <option value="">-- Fanni tanlang --</option>
            {subjects.map(sub => (
              <option key={sub.id} value={sub.id}>{sub.name}</option>
            ))}
          </select>
        </div>

        <div
          className="form-group"
          style={{
            border: '2px dashed var(--border)',
            padding: '3rem 1rem',
            textAlign: 'center',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            backgroundColor: file ? '#f0fdf4' : 'var(--background)'
          }}
          onClick={() => fileInputRef.current?.click()}
        >
          {file ? (
            <div style={{ color: 'var(--success)' }}>
              <CheckCircle size={40} style={{ margin: '0 auto 1rem auto' }} />
              <p style={{ margin: 0, fontWeight: 'bold' }}>Tanlandi: {file.name}</p>
            </div>
          ) : (
            <div>
              <UploadCloud size={40} color="var(--primary)" style={{ margin: '0 auto 1rem auto' }} />
              <p style={{ margin: 0 }}>Jadval(CSV) faylni bu yerga yuklang yoki bosing</p>
            </div>
          )}
          <input
            type="file"
            accept=".csv"
            ref={fileInputRef}
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </div>

        {message && (
          <div style={{
            padding: '1rem',
            marginBottom: '1rem',
            borderRadius: 'var(--radius-md)',
            backgroundColor: message.includes('Xato') ? '#fee2e2' : '#dcfce7',
            color: message.includes('Xato') ? 'var(--danger)' : 'var(--success)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            {message.includes('Xato') ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
            {message}
          </div>
        )}

        <button
          className="btn btn-primary btn-full"
          style={{ padding: '1rem', fontSize: '1rem' }}
          onClick={processImport}
          disabled={loading || !file || !selectedSubject}
        >
          {loading ? 'Yuklanmoqda...' : 'Barcha savollarni bazaga kiritish'}
        </button>
      </div>
    </div>
  );
};

export default MassImportQuestion;
