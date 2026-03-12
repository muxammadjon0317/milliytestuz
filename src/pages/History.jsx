import { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseReal';

const History = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data, error } = await supabase
            .from('results')
            .select(`
              id,
              score,
              total,
              created_at,
              subjects(name, type)
            `)
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

          if (error) throw error;
          setResults(data || []);
        }
      } catch (err) {
        console.error("Xatolik:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Yuklanmoqda...</div>;

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>Testlar tarixi</h1>
      
      {results.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Hozircha ishlangan testlar yo'q.</div>
      ) : (
        results.map(res => (
          <div className="card mb-4" key={res.id}>
            <div className="flex justify-between items-center" style={{ marginBottom: '0.5rem' }}>
              <h3 style={{ margin: 0 }}>{res.subjects?.name} ({res.subjects?.type})</h3>
              <span style={{ 
                color: (res.score / res.total * 100) >= 60 ? 'var(--success)' : 'var(--danger)', 
                fontWeight: 'bold' 
              }}>
                {res.score}/{res.total}
              </span>
            </div>
            <p style={{ margin: 0, fontSize: '0.875rem' }}>Sana: {new Date(res.created_at).toLocaleDateString()}</p>
            
            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
              <button className="btn btn-outline" style={{ width: '100%' }} onClick={() => window.location.href = '/test/analysis/' + res.id}>Xatolarni ko'rish (Tahlil)</button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default History;
