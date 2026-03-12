import { useState, useEffect, useRef } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Home, ClipboardList, Clock, User, Trophy, Moon, Sun, Bell } from 'lucide-react';
import { useUser } from '../context/UserContext';
import Footer from './Footer';
import './Layout.css';

const Layout = () => {
  const { session, profile, isAdmin } = useUser();
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    if (!session?.user) return;

    // Request permission for Web Browser Push
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false })
      .limit(20);

    if (data) setNotifications(data);
  };

  useEffect(() => {
    // Check initial preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    }

    // Close dropdown on outside click
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    // Fetch initial notifications
    fetchNotifications();

    // Listen to realtime notifications
    let subscription = null;
    if (session?.user) {
      subscription = supabase.channel('public:notifications')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${session.user.id}` }, payload => {
          const newNotif = payload.new;
          setNotifications(prev => [newNotif, ...prev].slice(0, 20));

          // Show Browser Push Notification
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification(newNotif.title, { body: newNotif.message, icon: '/aroundlogo.jpg' });
          }
        })
        .subscribe();
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      if (subscription) supabase.removeChannel(subscription);
    };
  }, [session]);



  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
    }
  };

  const markAsRead = async (id, link) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    setShowDropdown(false);
    if (link) navigate(link);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className={`app-wrapper ${isDarkMode ? 'dark-mode' : ''}`}>
      {/* Desktop Sidebar */}
      <aside className="sidebar glass">
        <div className="sidebar-brand flex items-center justify-between" style={{ padding: '1.5rem', width: '100%', marginBottom: '1rem' }}>
          <div className="flex items-center gap-2">
            <img src="/aroundlogo.jpg" alt="Logo" style={{ width: '45px', height: '45px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary-light)' }} />
            <h2 style={{ fontSize: '1.25rem', margin: 0, fontWeight: '800' }}>MilliyTest<span style={{ color: "var(--primary)" }}>.uz</span></h2>
          </div>
        </div>

        <nav className="desktop-nav">
          <NavLink to="/" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
            <Home size={20} /> Asosiy
          </NavLink>
          <NavLink to="/test" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
            <ClipboardList size={20} /> Testlar
          </NavLink>
          <NavLink to="/leaderboard" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
            <Trophy size={20} /> Reyting
          </NavLink>
          <NavLink to="/history" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
            <Clock size={20} /> Tarix
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
            <User size={20} /> Profil
          </NavLink>

          <div style={{ padding: '2rem 1rem 1rem 1rem', marginTop: 'auto' }}>
            <div className="card glass" style={{ padding: '0.75rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold' }}>
                {profile?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: '600', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{profile?.name || 'Foydalanuvchi'}</p>
                <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--text-muted)' }}>{isAdmin ? 'Administrator' : 'O\'quvchi'}</p>
              </div>
            </div>

            {isAdmin && (
              <NavLink to="/admin" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"} style={{ marginBottom: '0.5rem', backgroundColor: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)' }}>
                <User size={18} /> Admin Panel
              </NavLink>
            )}

            <button
              onClick={handleLogout}
              className="btn btn-outline btn-full"
              style={{ fontSize: '0.8rem', padding: '0.5rem', justifyContent: 'center' }}
            >
              Chiqish
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content flex flex-col min-h-screen">
        {/* Mobile Header with Theme Toggle */}
        <div className="mobile-header flex justify-between items-center" style={{ padding: '1rem', backgroundColor: 'var(--surface)', borderBottom: '1px solid var(--border)', display: 'none' }}>
          <div className="flex items-center gap-2">
            <img src="/aroundlogo.jpg" alt="Logo" style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover' }} />
            <h2 style={{ fontSize: '1.2rem', margin: 0 }}>MilliyTest<span style={{ color: "var(--primary)" }}>.uz</span></h2>
          </div>
          <div className="flex items-center gap-3">
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-main)', position: 'relative', marginTop: '5px' }}
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'var(--danger)', color: 'white', borderRadius: '50%', width: '16px', height: '16px', fontSize: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Mobile Dropdown Menu */}
              {showDropdown && (
                <div className="card shadow-md" style={{ position: 'absolute', top: '35px', right: '0', width: '280px', zIndex: 100, padding: 0, overflow: 'hidden', border: '1px solid var(--border)' }}>
                  <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border)', background: 'var(--background)' }}>
                    <h4 style={{ margin: 0, fontSize: '0.9rem' }}>Xabarnomalar</h4>
                  </div>
                  <div style={{ maxHeight: '300px', overflowY: 'auto', textAlign: 'left' }}>
                    {notifications.length === 0 ? (
                      <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Hech qanday xabar yo'q</div>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n.id}
                          onClick={() => markAsRead(n.id, n.link)}
                          style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border)', cursor: 'pointer', backgroundColor: n.is_read ? 'var(--surface)' : 'rgba(37, 99, 235, 0.05)' }}
                        >
                          <h5 style={{ margin: '0 0 0.25rem 0', fontSize: '0.85rem', color: n.is_read ? 'var(--text-main)' : 'var(--primary)' }}>{n.title}</h5>
                          <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button onClick={toggleTheme} className="theme-toggle-btn" style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-main)', marginTop: '5px' }}>
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>

        <div className="container" style={{ flex: 1, padding: '1rem' }}>
          <Outlet />
        </div>
        <Footer />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="bottom-nav">
        <NavLink to="/" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
          <Home size={24} />
          <span>Asosiy</span>
        </NavLink>
        <NavLink to="/test" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
          <ClipboardList size={24} />
          <span>Test</span>
        </NavLink>
        <NavLink to="/leaderboard" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
          <Trophy size={24} />
          <span>Reyting</span>
        </NavLink>
        <NavLink to="/history" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
          <Clock size={24} />
          <span>Tarix</span>
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
          <User size={24} />
          <span>Profil</span>
        </NavLink>
      </nav>
    </div>
  );
};

export default Layout;
