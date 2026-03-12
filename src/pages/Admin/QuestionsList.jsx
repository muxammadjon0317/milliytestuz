import { useState, useEffect } from 'react';
import { supabase } from '../../services/supabaseReal';
import { Link } from 'react-router-dom';
import { Edit2, Trash2, Plus, Search } from 'lucide-react';

const QuestionsList = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  async function fetchQuestions() {
    // Join with subjects to get subject name
    const { data, error } = await supabase
      .from('questions')
      .select(`
        *,
        subjects (
          name,
          type
        )
      `)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setQuestions(data);
    }
    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchQuestions();
  }, []);



  const handleDelete = async (id) => {
    if (window.confirm("Rostdan ham bu savolni o'chirmoqchimisiz?")) {
      await supabase.from('questions').delete().eq('id', id);
      fetchQuestions(); // refresh
    }
  };

  const filteredQuestions = questions.filter(q =>
    q.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (q.subjects?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ padding: '2rem' }}>
      <div className="flex justify-between items-center mb-6">
        <h1>Savollar Bazasi</h1>
        <div className="flex gap-2">
          <Link to="/admin/mass-import" className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#e0f2fe', color: '#0369a1', borderColor: '#bae6fd' }}>
            <Edit2 size={18} /> Excel (CSV)
          </Link>
          <Link to="/admin/add-question" className="btn btn-primary">
            <Plus size={18} /> Yangi Savol
          </Link>
        </div>
      </div>

      <div className="card mb-6">
        <div className="form-group" style={{ margin: 0, position: 'relative' }}>
          <Search size={20} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
          <input
            type="text"
            className="form-input"
            placeholder="Savol matni yoki fan nomi orqali qidiring..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '40px' }}
          />
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
        {loading ? (
          <p style={{ padding: '2rem', textAlign: 'center' }}>Yuklanmoqda...</p>
        ) : filteredQuestions.length === 0 ? (
          <p style={{ padding: '2rem', textAlign: 'center' }}>Hech qanday savol topilmadi.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--background)' }}>
                <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)', fontSize: '0.875rem' }}>ID</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Fan</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Savol</th>
                <th style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'right' }}>Amallar</th>
              </tr>
            </thead>
            <tbody>
              {filteredQuestions.map(q => (
                <tr key={q.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>#{q.id}</td>
                  <td style={{ padding: '1rem', fontWeight: '500' }}>{q.subjects?.name || 'Noma\'lum fan'}</td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ maxWidth: '400px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {q.text}
                    </div>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <div className="flex gap-2 justify-end">
                      <Link to={`/admin/edit-question/${q.id}`} className="btn btn-outline" style={{ padding: '0.4rem 0.6rem' }}>
                        <Edit2 size={16} color="var(--primary)" />
                      </Link>
                      <button className="btn btn-outline" style={{ padding: '0.4rem 0.6rem' }} onClick={() => handleDelete(q.id)}>
                        <Trash2 size={16} color="var(--danger)" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default QuestionsList;
