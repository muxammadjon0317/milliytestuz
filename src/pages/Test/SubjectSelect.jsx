import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../services/supabaseReal';

const SubjectSelect = () => {
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    const loadSubjects = async () => {
      const { data } = await supabase.from('subjects').select('*');
      if (data) setSubjects(data);
    };
    loadSubjects();
  }, []);

  return (
    <div>
      <h1 style={{ marginBottom: '0.5rem' }}>Fan tanlang</h1>
      <p style={{ marginBottom: '1.5rem' }}>Qaysi fandan test ishlashni xohlaysiz?</p>
      
      <div className="flex flex-col gap-4">
        {subjects.map((subject) => (
          <Link to={`/test/session/${subject.id}`} key={subject.id} style={{ textDecoration: 'none' }}>
            <div className="card flex justify-between items-center hover:bg-background h-16">
              <div>
                <span style={{ fontSize: '1.125rem', fontWeight: 500, color: 'var(--text-main)', display: 'block' }}>{subject.name}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({subject.type})</span>
              </div>
              <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>&rarr;</span>
            </div>
          </Link>
        ))}
        {subjects.length === 0 && <p className="text-muted text-center" style={{ padding: '2rem' }}>Hozircha fanlar ro'yxati bosh. Admin paneldan fan va savol qo'shing.</p>}
      </div>
    </div>
  );
};

export default SubjectSelect;
