import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Activity, User, LogOut, Home, Flame, Terminal } from 'lucide-react';

const Sidebar = () => {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: Home },
    { name: 'Workouts', path: '/workout', icon: Activity },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <aside className="sidebar glass-card" style={{ height: '100vh', borderRadius: 0, borderRight: '1px solid var(--card-border)', borderTop: 'none', borderBottom: 'none', borderLeft: 'none', display: 'flex', flexDirection: 'column', width: '260px', position: 'fixed', top: 0, left: 0 }}>
      
      <div style={{ marginBottom: '3rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', padding: '8px', borderRadius: '10px' }}>
          <Flame color="#fff" size={24} />
        </div>
        <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 700, letterSpacing: '0.5px' }}>AIFit Pro</h2>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px', paddingLeft: '10px' }}>Menu</p>
        
        {navItems.map(item => {
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.name} 
              to={item.path} 
              className={`sidebar-link ${isActive ? 'active' : ''}`}
            >
              <item.icon size={20} color={isActive ? "var(--text-primary)" : "var(--text-secondary)"} />
              <span style={{ fontWeight: isActive ? 600 : 400, color: isActive ? "var(--text-primary)" : "var(--text-secondary)" }}>{item.name}</span>
              {isActive && <div style={{ marginLeft: 'auto', width: '4px', height: '20px', background: 'var(--accent-primary)', borderRadius: '4px' }} />}
            </Link>
          );
        })}
      </div>

      <div style={{ marginTop: 'auto', borderTop: '1px solid var(--card-border)', paddingTop: '20px' }}>
        <button onClick={handleLogout} className="sidebar-link" style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer' }}>
          <LogOut size={20} color="var(--danger)" />
          <span style={{ color: "var(--danger)" }}>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
