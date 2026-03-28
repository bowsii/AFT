import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Flame, Calendar, Target, Activity, ChevronRight, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        // Backend hasn't fully updated streak logic yet, so this might be null or default
        const res = await api.get('/dashboard');
        setData(res.data);
      } catch (error) {
        console.error("Dashboard error", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}><Activity className="spinning" size={40} color="var(--accent-primary)" /></div>;

  // Heatmap calculation (28 squares)
  const today = new Date();
  const activeDates = data?.active_dates || [];
  
  const heatmapSquares = Array.from({ length: 28 }).map((_, i) => {
    // 27th index is today, 0th index is 27 days ago.
    const dateOfSquare = new Date();
    dateOfSquare.setDate(today.getDate() - (27 - i));
    const isoString = dateOfSquare.toISOString().split('T')[0];
    const isActive = activeDates.includes(isoString);

    return (
      <div 
        key={i} 
        style={{
          width: '100%',
          aspectRatio: '1',
          background: isActive ? 'var(--success)' : 'rgba(255,255,255,0.05)',
          borderRadius: '4px',
          boxShadow: isActive ? '0 0 8px rgba(16, 185, 129, 0.4)' : 'none'
        }}
        title={`${isoString} ${isActive ? '(Active)' : ''}`}
      />
    );
  });

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
      <header className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title" style={{ fontSize: '2rem', marginBottom: '5px' }}>Dashboard</h1>
          <p style={{ margin: 0 }}>Welcome back! Here's your fitness summary.</p>
        </div>
        <div style={{ display: 'flex', gap: '15px' }}>
          <div className="glass-card" style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '10px', borderRadius: '15px' }}>
            <Flame color="var(--danger)" fill="var(--danger)" size={20} />
            <span style={{ fontWeight: 600, fontSize: '1.2rem' }}>{data?.streak || 0}</span>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Day Streak</span>
          </div>
        </div>
      </header>
      
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        
        {/* LEFT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* DAILY CHALLENGE (LEETCODE STYLE) */}
          <div className="glass-card" style={{ position: 'relative', overflow: 'hidden', padding: '0' }}>
            <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '200px', height: '200px', background: 'radial-gradient(circle, rgba(139, 92, 246, 0.3) 0%, transparent 70%)', borderRadius: '50%' }} />
            
            <div style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Calendar color="var(--accent-primary)" size={20} />
                  <span style={{ fontWeight: 600, color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.85rem' }}>Daily Challenge</span>
                </div>
                <span style={{ background: 'rgba(255,255,255,0.1)', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>Medium</span>
              </div>
              
              <h2 style={{ fontSize: '1.8rem', marginBottom: '10px' }}>50 Cobra Stretches</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', maxWidth: '80%' }}>Fix your posture and strengthen your spine. Focus on keeping your hips grounded and lifting with your upper back.</p>
              
              <div style={{ display: 'flex', gap: '16px' }}>
                <button 
                  onClick={() => navigate('/exercise/cobra')} 
                  className="btn-primary"
                >
                  Start Challenge <ChevronRight size={18} />
                </button>
                <button className="btn-secondary" onClick={() => navigate('/workout')}>
                  View All Workouts
                </button>
              </div>
            </div>
          </div>

          {/* ACTIVITY HEATMAP */}
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0 }}>Activity Heatmap</h3>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Last 28 Days</span>
            </div>
            
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(14, 1fr)', 
              gap: '8px',
              padding: '10px 0'
            }}>
              {heatmapSquares}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px', gap: '5px', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              <span>Less</span>
              <div style={{ width: '12px', height: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px' }} />
              <div style={{ width: '12px', height: '12px', background: 'rgba(16, 185, 129, 0.4)', borderRadius: '2px' }} />
              <div style={{ width: '12px', height: '12px', background: 'var(--success)', borderRadius: '2px' }} />
              <span>More</span>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div className="glass-card">
            <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Target color="var(--accent-secondary)" size={20} /> Stats
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '15px', borderBottom: '1px solid var(--card-border)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Calories Burned</span>
                <span style={{ fontWeight: 600, fontSize: '1.2rem' }}>{data?.calories_burned || 0}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '15px', borderBottom: '1px solid var(--card-border)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Total Workouts</span>
                <span style={{ fontWeight: 600, fontSize: '1.2rem' }}>{data?.total_workouts || 0}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Completion Rate</span>
                <span style={{ fontWeight: 600, fontSize: '1.2rem', color: 'var(--success)' }}>{data?.total_workouts > 0 ? '100%' : '0%'}</span>
              </div>
            </div>
          </div>

          <div className="glass-card" style={{ flex: 1 }}>
            <h3 style={{ marginBottom: '20px' }}>Recent Activity</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {(data?.recent_activity?.length > 0) ? data.recent_activity.map((act, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ background: 'rgba(16, 185, 129, 0.1)', borderRadius: '50%', padding: '6px' }}>
                    <CheckCircle2 color="var(--success)" size={16} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontWeight: 500, color: 'var(--text-primary)', fontSize: '0.9rem', textTransform: 'capitalize' }}>{act.name.replace('_', ' ')}</p>
                    <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{act.time}</p>
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-secondary)' }}>{act.score}</span>
                </div>
              )) : (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-secondary)' }}>
                  <p>No recent activity. Start a tutorial to begin tracking your fitness journey!</p>
                </div>
              )}
            </div>
            
            <Link to="/profile" style={{ display: 'block', textAlign: 'center', marginTop: '20px', color: 'var(--accent-primary)', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 600 }}>
              View full history →
            </Link>
          </div>

        </div>
      </div>
    
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
