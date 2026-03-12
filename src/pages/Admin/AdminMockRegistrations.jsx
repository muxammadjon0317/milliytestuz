import { useState, useEffect } from 'react';
import { supabase } from '../../services/supabaseReal';
import { Link } from 'react-router-dom';
import { CheckCircle, XCircle, Eye, X, Calendar, Clock } from 'lucide-react';

const AdminMockRegistrations = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'pending', 'approved', 'rejected'

  // Chek ko'rish modali
  const [receiptModal, setReceiptModal] = useState(null); // { url, name, testTitle }
  const [actionLoading, setActionLoading] = useState(null);

  const fetchRegistrations = async () => {
    const { data, error } = await supabase
      .from('mock_registrations')
      .select(`
        *,
        mock_tests ( title, price, start_time ),
        profiles ( name, phone )
      `)
      .order('created_at', { ascending: false });

    if (!error && data) setRegistrations(data);
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchRegistrations();
  }, []);



  const handleUpdateStatus = async (id, newStatus) => {
    const confirmMessage = newStatus === 'approved'
      ? "✅ Ushbu to'lovni TASDIQLAYSIZMI? O'quvchiga imtihon ochiladi."
      : "❌ Ushbu to'lovni RAD ETASIZMI?";

    if (!window.confirm(confirmMessage)) return;

    setActionLoading(id);

    const { error } = await supabase
      .from('mock_registrations')
      .update({ status: newStatus })
      .eq('id', id);

    if (!error) {
      // Notification yuborish (ixtiyoriy)
      const reg = registrations.find(r => r.id === id);
      if (reg?.user_id) {
        const notifMsg = newStatus === 'approved'
          ? `Tabriklaymiz! "${reg.mock_tests?.title}" imtihoniga to'lovingiz tasdiqlandi. Imtihon boshlanishida sahifaga kiring.`
          : `Afsuski, "${reg.mock_tests?.title}" imtihoni uchun yuklagan chekingiz rad etildi. Administrator bilan bog'laning: @Milliytestadmin`;

        await supabase.from('notifications').insert({
          user_id: reg.user_id,
          title: newStatus === 'approved' ? "✅ To'lov Tasdiqlandi" : "❌ To'lov Rad Etildi",
          message: notifMsg,
          type: 'mock_reminder',
          link: `/mock/${reg.mock_test_id}`
        });
      }

      setRegistrations(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r));
      if (receiptModal?.id === id) setReceiptModal(null);
    } else {
      alert("Xatolik: " + error.message);
    }
    setActionLoading(null);
  };

  const filtered = filterStatus === 'all'
    ? registrations
    : registrations.filter(r => r.status === filterStatus);

  const statusCount = {
    all: registrations.length,
    pending: registrations.filter(r => r.status === 'pending').length,
    approved: registrations.filter(r => r.status === 'approved').length,
    rejected: registrations.filter(r => r.status === 'rejected').length,
  };

  return (
    <div style={{ padding: '1.5rem' }}>
      <div className="flex justify-between items-center mb-6" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ margin: 0 }}>Mock Test To'lovlari</h1>
        <Link to="/admin" className="btn btn-outline">← Orqaga</Link>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '1.5rem', overflowX: 'auto', paddingBottom: '4px' }}>
        {[
          { key: 'all', label: 'Barchasi', color: 'var(--primary)' },
          { key: 'pending', label: '⏳ Kutilmoqda', color: '#d97706' },
          { key: 'approved', label: '✅ Tasdiqlangan', color: 'var(--success)' },
          { key: 'rejected', label: '❌ Rad etilgan', color: 'var(--danger)' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilterStatus(tab.key)}
            style={{
              padding: '6px 14px', borderRadius: '999px', cursor: 'pointer', whiteSpace: 'nowrap',
              border: `2px solid ${filterStatus === tab.key ? tab.color : 'var(--border)'}`,
              backgroundColor: filterStatus === tab.key ? tab.color : 'var(--surface)',
              color: filterStatus === tab.key ? 'white' : 'var(--text-muted)',
              fontWeight: filterStatus === tab.key ? '600' : '400',
              fontSize: '0.875rem'
            }}
          >
            {tab.label} ({statusCount[tab.key]})
          </button>
        ))}
      </div>

      {/* Ro'yxat — Mobil va Desktop uchun Card ko'rinishi */}
      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Yuklanmoqda...</div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Hozircha bu toifada to'lovlar yo'q.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filtered.map(reg => (
            <div key={reg.id} className="card" style={{
              padding: '1rem 1.25rem',
              borderLeft: `4px solid ${reg.status === 'approved' ? 'var(--success)' : reg.status === 'rejected' ? 'var(--danger)' : '#eab308'}`,
              transition: 'box-shadow 0.2s'
            }}>
              {/* Yuqori qism */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                <div>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: '1rem' }}>{reg.profiles?.name || "Noma'lum"}</h3>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    📞 {reg.profiles?.phone || 'Telefon kiritilmagan'}
                  </p>
                </div>
                {/* Status badge */}
                <span style={{
                  padding: '4px 12px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 'bold', flexShrink: 0,
                  backgroundColor: reg.status === 'approved' ? '#dcfce7' : reg.status === 'rejected' ? '#fee2e2' : '#fef3c7',
                  color: reg.status === 'approved' ? 'var(--success)' : reg.status === 'rejected' ? 'var(--danger)' : '#d97706'
                }}>
                  {reg.status === 'approved' ? '✅ Tasdiqlangan' : reg.status === 'rejected' ? '❌ Rad etilgan' : '⏳ Kutilmoqda'}
                </span>
              </div>

              {/* Test ma'lumotlari */}
              <div style={{ backgroundColor: 'var(--background)', borderRadius: 'var(--radius-md)', padding: '0.75rem', marginBottom: '0.75rem' }}>
                <p style={{ margin: '0 0 4px 0', fontWeight: '600', fontSize: '0.95rem' }}>{reg.mock_tests?.title}</p>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <span>💰 {reg.mock_tests?.price?.toLocaleString()} so'm</span>
                  {reg.mock_tests?.start_time && (
                    <span>🕐 {new Date(reg.mock_tests.start_time).toLocaleString('uz-UZ')}</span>
                  )}
                  <span>📅 Yuborilgan: {new Date(reg.created_at).toLocaleString('uz-UZ')}</span>
                </div>
              </div>

              {/* Tugmalar */}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {/* Chekni ko'rish */}
                {reg.receipt_url && (
                  <button
                    className="btn btn-outline"
                    style={{ flex: '1 1 auto', minWidth: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.875rem' }}
                    onClick={() => setReceiptModal({ ...reg })}
                  >
                    <Eye size={16} /> Chekni Ko'rish
                  </button>
                )}

                {/* Tasdiqlash */}
                <button
                  className="btn"
                  style={{
                    flex: '1 1 auto', minWidth: '100px',
                    backgroundColor: reg.status === 'approved' ? '#dcfce7' : 'var(--surface)',
                    color: 'var(--success)', border: '2px solid var(--success)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.875rem',
                    opacity: reg.status === 'approved' ? 0.5 : 1
                  }}
                  onClick={() => handleUpdateStatus(reg.id, 'approved')}
                  disabled={reg.status === 'approved' || actionLoading === reg.id}
                >
                  {actionLoading === reg.id ? '...' : <><CheckCircle size={16} /> Tasdiqlash</>}
                </button>

                {/* Rad etish */}
                <button
                  className="btn"
                  style={{
                    flex: '1 1 auto', minWidth: '100px',
                    backgroundColor: reg.status === 'rejected' ? '#fee2e2' : 'var(--surface)',
                    color: 'var(--danger)', border: '2px solid var(--danger)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.875rem',
                    opacity: reg.status === 'rejected' ? 0.5 : 1
                  }}
                  onClick={() => handleUpdateStatus(reg.id, 'rejected')}
                  disabled={reg.status === 'rejected' || actionLoading === reg.id}
                >
                  {actionLoading === reg.id ? '...' : <><XCircle size={16} /> Rad Etish</>}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CHEK KO'RISH MODALI */}
      {receiptModal && (
        <div
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 9999,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '1rem'
          }}
          onClick={() => setReceiptModal(null)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              backgroundColor: 'white', borderRadius: '16px', overflow: 'hidden',
              maxWidth: '500px', width: '100%', maxHeight: '90vh', display: 'flex', flexDirection: 'column'
            }}
          >
            {/* Modal Header */}
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1rem' }}>To'lov Cheki</h3>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#6b7280' }}>{receiptModal.profiles?.name} — {receiptModal.mock_tests?.title}</p>
              </div>
              <button onClick={() => setReceiptModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}>
                <X size={22} color="#6b7280" />
              </button>
            </div>

            {/* Rasm */}
            <div style={{ flex: 1, overflow: 'auto', backgroundColor: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '250px' }}>
              <img
                src={receiptModal.receipt_url}
                alt="To'lov cheki"
                style={{ maxWidth: '100%', maxHeight: '60vh', objectFit: 'contain' }}
                onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }}
              />
              <p style={{ display: 'none', color: '#6b7280', padding: '2rem', textAlign: 'center' }}>
                Rasm yuklanmadi.<br />
                <a href={receiptModal.receipt_url} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)' }}>
                  Havolani yangi tabda ochish
                </a>
              </p>
            </div>

            {/* Amal tugmalari */}
            <div style={{ padding: '1rem', borderTop: '1px solid #e5e7eb', display: 'flex', gap: '8px' }}>
              <button
                className="btn"
                style={{ flex: 1, backgroundColor: '#dcfce7', color: 'var(--success)', border: '2px solid var(--success)', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                onClick={() => handleUpdateStatus(receiptModal.id, 'approved')}
                disabled={receiptModal.status === 'approved' || actionLoading === receiptModal.id}
              >
                <CheckCircle size={18} />
                {receiptModal.status === 'approved' ? 'Tasdiqlangan ✅' : 'Tasdiqlash'}
              </button>
              <button
                className="btn"
                style={{ flex: 1, backgroundColor: '#fee2e2', color: 'var(--danger)', border: '2px solid var(--danger)', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                onClick={() => handleUpdateStatus(receiptModal.id, 'rejected')}
                disabled={receiptModal.status === 'rejected' || actionLoading === receiptModal.id}
              >
                <XCircle size={18} />
                {receiptModal.status === 'rejected' ? 'Rad etilgan ❌' : 'Rad Etish'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMockRegistrations;
