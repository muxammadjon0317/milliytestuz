import { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseReal';
import { Trophy, Medal, Award, User } from 'lucide-react';

const Leaderboard = () => {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      // Hamma ma'lumotni emas, maxsus tayyorlangan View'dan to'g'ridan to'g'ri o'qib olamiz
      const { data: leadersData, error } = await supabase
        .from('leaderboard_view')
        .select('*');
        
      if (error) {
         console.error("Leaderboard error fetch:", error);
         return;
      }
      
      if (leadersData) {
          // View allaqachon tartiblab va limit qilib beradi, biz shunchaki State ga saqlaymiz
          const mappedLeaders = leadersData.map(l => ({
              id: l.user_id,
              name: l.user_name || "Noma'lum",
              totalScore: l.total_score,
              testsCount: l.tests_count,
              totalQuestionsWorked: l.total_questions
          }));
          
          setLeaders(mappedLeaders);
      }
    } catch (error) {
       console.error("Leaderboard error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getRankBadge = (index) => {
    if (index === 0) return <Trophy size={28} color="#eab308" />; // Oltin
    if (index === 1) return <Medal size={28} color="#94a3b8" />; // Kumush 
    if (index === 2) return <Award size={28} color="#b45309" />; // Bronza
    return <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--text-muted)' }}>{index + 1}</span>;
  };

  const getRowStyle = (index) => {
    if (index === 0) return { backgroundColor: '#fefce8', border: '1px solid #fef08a' };
    if (index === 1) return { backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' };
    if (index === 2) return { backgroundColor: '#fffbeb', border: '1px solid #fed7aa' };
    return { borderBottom: '1px solid var(--border)' };
  };

  return (
    <div className="leaderboard-page" style={{ padding: '1rem', paddingBottom: '80px' }}>
      <div className="flex justify-center items-center gap-3 mb-6" style={{ background: 'linear-gradient(135deg, var(--primary), #3b82f6)', color: 'white', padding: '2rem 1rem', borderRadius: 'var(--radius-lg)', boxShadow: '0 4px 15px rgba(37,99,235,0.2)' }}>
         <Trophy size={40} color="#fef08a" />
         <div>
           <h1 style={{ margin: 0, fontSize: '1.8rem', color: 'white' }}>Reyting Doskasi</h1>
           <p style={{ margin: 0, opacity: 0.9 }}>Respublika bo'ylab eng kuchli bilimdonlar</p>
         </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '2rem' }}>
            {[1, 2, 3, 4, 5].map((i) => (
               <div key={i} className="flex gap-4 items-center mb-4">
                 <div className="skeleton" style={{ width: '40px', height: '40px', borderRadius: '50%' }}></div>
                 <div className="skeleton skeleton-title" style={{ margin: 0, width: '40%' }}></div>
                 <div className="skeleton skeleton-text" style={{ margin: 0, width: '20%', marginLeft: 'auto' }}></div>
               </div>
            ))}
          </div>
        ) : leaders.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Hozircha natijalar yo'q.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--background)', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '1rem', textAlign: 'center', width: '60px' }}>O'rin</th>
                <th style={{ padding: '1rem' }}>Foydalanuvchi</th>
                <th style={{ padding: '1rem', textAlign: 'center' }}>Testlar</th>
                <th style={{ padding: '1rem', textAlign: 'right' }}>Umumiy Ball</th>
              </tr>
            </thead>
            <tbody>
              {leaders.map((user, idx) => (
                <tr key={user.id} style={{ ...getRowStyle(idx), transition: 'background 0.2s', cursor: 'default' }} className="hover:bg-gray-50">
                  <td style={{ padding: '1rem', textAlign: 'center', fontWeight: 'bold' }}>
                    {getRankBadge(idx)}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div className="flex items-center gap-3">
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: idx < 3 ? 'white' : 'var(--background)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: idx < 3 ? '1px solid #e5e7eb' : 'none', color: 'var(--primary)', fontWeight: 'bold' }}>
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: idx < 3 ? '600' : '500', fontSize: '1rem' }}>{user.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    {user.testsCount} ta
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold', fontSize: '1.2rem', color: idx === 0 ? '#ca8a04' : 'var(--primary)' }}>
                    {user.totalScore}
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

export default Leaderboard;
