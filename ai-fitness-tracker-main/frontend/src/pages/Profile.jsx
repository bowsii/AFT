import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { User, Edit3, Award, Activity, Zap, Trophy, CheckCircle, Flame } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [profileData, setProfileData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [profRes, dashRes] = await Promise.all([
          api.get('/profile').catch(() => ({ data: null })),
          api.get('/dashboard')
        ]);
        setProfileData(profRes.data);
        setStats(dashRes.data);
      } catch (err) {
        console.error("Profile fetch error", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}><Activity className="spinning" size={40} color="var(--accent-primary)" /></div>;

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out', maxWidth: '1100px', margin: '0 auto' }}>
      
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '30px' }}>
        
        {/* LEFT SIDEBAR - GITHUB STYLE */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div className="glass-card" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
            <div style={{ width: '150px', height: '150px', background: 'var(--bg-dark)', borderRadius: '50%', margin: '0 auto 20px auto', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--card-border)' }}>
              <User size={60} color="var(--text-secondary)" />
            </div>
            
            <h1 style={{ fontSize: '1.8rem', margin: '0 0 5px 0', color: 'var(--text-primary)', textTransform: 'capitalize' }}>{user?.name || 'Athlete'}</h1>
            <p style={{ margin: '0 0 20px 0', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{user?.email}</p>
            
            <button className="btn-secondary" style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '8px' }} onClick={() => navigate('/settings')}>
              <Edit3 size={16} /> Edit Profile
            </button>

            <div style={{ marginTop: '30px', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <h3 style={{ fontSize: '0.9rem', textTransform: 'uppercase', color: 'var(--text-secondary)', margin: 0 }}>Physical Stats</h3>
              {profileData ? (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Level</span>
                    <span style={{ fontWeight: 600 }}>{profileData.fitness_level}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Goal</span>
                    <span style={{ fontWeight: 600 }}>{profileData.fitness_goal}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Weight</span>
                    <span style={{ fontWeight: 600 }}>{profileData.weight} kg</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Height</span>
                    <span style={{ fontWeight: 600 }}>{profileData.height} cm</span>
                  </div>
                </>
              ) : (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>No physical data tracked. Please edit your profile.</p>
              )}
            </div>
          </div>
          
        </div>

        {/* MAIN AREA - LEETCODE STYLE */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* STATS OVERVIEW */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>
                <Zap size={18} color="var(--accent-primary)" /> Total Workouts
              </div>
              <h2 style={{ fontSize: '2.5rem', margin: 0 }}>{stats?.total_workouts || 0}</h2>
            </div>
            
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>
                <Activity size={18} color="var(--success)" /> Live Streak
              </div>
              <h2 style={{ fontSize: '2.5rem', margin: 0 }}>{stats?.streak || 0}</h2>
            </div>

            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>
                <Trophy size={18} color="var(--accent-secondary)" /> kcal Burned
              </div>
              <h2 style={{ fontSize: '2.5rem', margin: 0 }}>{stats?.calories_burned || 0}</h2>
            </div>
          </div>

          {/* BADGES / MILESTONES */}
          <div className="glass-card">
            <h3 style={{ margin: '0 0 20px 0', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Award color="var(--accent-primary)" /> Global Badges
            </h3>
            
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              {/* Mock Badges */}
              <div style={{ minWidth: '120px', padding: '15px', background: 'var(--bg-dark)', border: '1px solid var(--card-border)', borderRadius: '8px', textAlign: 'center', opacity: stats?.total_workouts >= 1 ? 1 : 0.3 }}>
                <div style={{ width: '50px', height: '50px', background: 'rgba(44, 187, 93, 0.1)', borderRadius: '50%', margin: '0 auto 10px auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CheckCircle size={24} color="var(--success)" />
                </div>
                <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600 }}>First Blood</p>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>1 Workout</span>
              </div>

              <div style={{ minWidth: '120px', padding: '15px', background: 'var(--bg-dark)', border: '1px solid var(--card-border)', borderRadius: '8px', textAlign: 'center', opacity: stats?.streak >= 7 ? 1 : 0.3 }}>
                <div style={{ width: '50px', height: '50px', background: 'rgba(255, 161, 22, 0.1)', borderRadius: '50%', margin: '0 auto 10px auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Flame size={24} color="var(--accent-primary)" />
                </div>
                <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600 }}>Consistency</p>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>7 Day Streak</span>
              </div>
              
              <div style={{ minWidth: '120px', padding: '15px', background: 'var(--bg-dark)', border: '1px solid var(--card-border)', borderRadius: '8px', textAlign: 'center', opacity: stats?.total_workouts >= 50 ? 1 : 0.3 }}>
                <div style={{ width: '50px', height: '50px', background: 'rgba(10, 132, 255, 0.1)', borderRadius: '50%', margin: '0 auto 10px auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Trophy size={24} color="var(--accent-secondary)" />
                </div>
                <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600 }}>Iron Lungs</p>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>50 Workouts</span>
              </div>
            </div>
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

export default Profile;
