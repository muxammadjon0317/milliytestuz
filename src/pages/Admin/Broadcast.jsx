import { useState } from 'react';
import { supabase } from '../../services/supabaseReal';
import { Send, Image as ImageIcon, AlertCircle } from 'lucide-react';

const Broadcast = () => {
  const [message, setMessage] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', text: '' }

  const handleBroadcast = async () => {
    if (!message.trim()) {
      setStatus({ type: 'error', text: "Xabar matnini kiriting!" });
      return;
    }

    setLoading(true);
    setStatus(null);

    try {
      // 1. Get all users
      const { data: users, error: usersError } = await supabase
        .from('profiles')
        .select('id');

      if (usersError) throw usersError;

      if (!users || users.length === 0) {
        setStatus({ type: 'error', text: "Hozircha foydalanuvchilar yo'q." });
        setLoading(false);
        return;
      }

      // 2. Prepare notifications array (Bulk Insert)
      const notificationsToInsert = users.map(u => ({
          user_id: u.id,
          title: "Admin E'loni",
          message: message,
          type: 'broadcast',
          link: imageUrl ? imageUrl : null
      }));

      // 3. Insert into notifications
      const { error: insertError } = await supabase
          .from('notifications')
          .insert(notificationsToInsert);

      if (insertError) throw insertError;
      
      const successCount = users.length;

      // 4. Save broadcast history to DB
      const { data: { session } } = await supabase.auth.getSession();
      await supabase.from('bot_broadcasts').insert({
          message_text: message,
          admin_id: session?.user?.id,
          success_count: successCount
      });

      setStatus({ type: 'success', text: `Xabar muvaffaqiyatli ${successCount} kishiga yuborildi!` });
      setMessage('');
      setImageUrl('');

    } catch (error) {
       setStatus({ type: 'error', text: error.message });
    } finally {
       setLoading(false);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h1 className="mb-6">Ommaviy Xabarlar (Broadcast)</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
        Bu yerdan siz platformadagi barcha foydalanuvchilarga reklama yoki e'lon yuborishingiz mumkin. Ular saytdagi "Qo'ng'iroqcha" (Notification) orqali xabardor qilinadi.
      </p>

      <div className="card">
         <div className="form-group">
            <label className="form-label">Xabar matni (HTML ruxsat etiladi)</label>
            <textarea 
                className="form-input"
                rows="6"
                placeholder="Hammaga salom! Bugun soat 20:00 da ochiq test bo'ladi..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
            />
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                Misol: <code>&lt;b&gt;Qalin matn&lt;/b&gt;</code>, <code>&lt;a href="siltav"&gt;Havola&lt;/a&gt;</code>
            </p>
         </div>

         <div className="form-group mb-6">
            <label className="form-label">Rasm / Banner havolasi (Ixtiyoriy)</label>
            <div className="flex gap-2">
                <div style={{ padding: '0.5rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--background)', display: 'flex', alignItems: 'center' }}>
                    <ImageIcon size={20} color="var(--text-muted)" />
                </div>
                <input 
                    type="text" 
                    className="form-input" 
                    placeholder="https://mysite.com/image.jpg"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                />
            </div>
         </div>

         {status && (
            <div style={{ 
                padding: '1rem', 
                marginBottom: '1.5rem', 
                borderRadius: 'var(--radius-md)', 
                backgroundColor: status.type === 'error' ? '#fee2e2' : '#dcfce7', 
                color: status.type === 'error' ? 'var(--danger)' : 'var(--success)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
            }}>
                <AlertCircle size={20} />
                {status.text}
            </div>
        )}

         <button 
            className="btn btn-primary btn-full"
            style={{ padding: '1rem', fontSize: '1rem', display: 'flex', justifyContent: 'center' }}
            onClick={handleBroadcast}
            disabled={loading}
         >
             <Send size={20} />
             {loading ? 'Yuborilmoqda... Kuting (Sahifani yopmang)' : 'Barchaga Yuborish'}
         </button>
      </div>

    </div>
  );
};

export default Broadcast;
