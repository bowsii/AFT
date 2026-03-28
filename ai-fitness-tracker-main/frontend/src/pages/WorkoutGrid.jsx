import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Play, CheckCircle, Activity, LayoutGrid, Award } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ALL_EXERCISES = [
  { id: 'cobra', name: 'Cobra Stretch', type: 'Flexibility', difficulty: 'Easy' },
  { id: 'plank', name: 'Plank', type: 'Core', difficulty: 'Medium' },
  { id: 'pushups', name: 'Pushups', type: 'Strength', difficulty: 'Medium' },
  { id: 'jumping_jacks', name: 'Jumping Jacks', type: 'Cardio', difficulty: 'Easy' },
  { id: 'mountain_climber', name: 'Mountain Climbers', type: 'Cardio', difficulty: 'Hard' },
  { id: 'lunges', name: 'Lunges', type: 'Strength', difficulty: 'Medium' },
  { id: 'side_bends', name: 'Side Bends', type: 'Flexibility', difficulty: 'Easy' },
  { id: 'side_plank', name: 'Side Plank', type: 'Core', difficulty: 'Hard' },
  { id: 'arm_circles', name: 'Arm Circles', type: 'Warmup', difficulty: 'Easy' },
  { id: 'crunches', name: 'Crunches', type: 'Core', difficulty: 'Medium' },
  { id: 'standing_march', name: 'Standing March', type: 'Cardio', difficulty: 'Easy' }
];

const WorkoutGrid = () => {
  const [dailyPlan, setDailyPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPlan = async () => {
      try {
        const res = await api.get('/workout/daily');
        setDailyPlan(res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchPlan();
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}><Activity className="spinning" size={40} color="var(--accent-primary)" /></div>;

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
      <header className="page-header" style={{ marginBottom: '2rem' }}>
        <h1 className="page-title" style={{ fontSize: '2rem', marginBottom: '5px' }}>Exercise Library</h1>
        <p style={{ margin: 0 }}>Complete your daily challenges or explore our full AI-tracked library.</p>
      </header>

      {/* DAILY PLAN SECTION */}
      {dailyPlan && (
        <div style={{ marginBottom: '3rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Award color="var(--accent-primary)" /> Today's Mandatory Task
            </h2>
            {dailyPlan.completion_status === 'Completed' && (
              <div style={{ background: 'rgba(44, 187, 93, 0.1)', color: 'var(--success)', padding: '6px 16px', borderRadius: '20px', fontWeight: 600, display: 'flex', gap: '8px', alignItems:'center', fontSize: '0.85rem' }}>
                <CheckCircle size={16} /> Status: Completed
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '20px', overflowX: 'auto', paddingBottom: '10px' }}>
            {dailyPlan.exercises.map((ex, idx) => (
              <div key={idx} className="glass-card" style={{ minWidth: '300px', display: 'flex', flexDirection: 'column', borderLeft: '4px solid var(--accent-primary)' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '5px' }}>{ex.name}</h3>
                <p style={{ color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.9rem', marginBottom: '20px' }}>
                  Target: <span style={{ color: 'var(--text-primary)' }}>{ex.type === 'reps' ? `${ex.target} Reps` : `${ex.target} Seconds`}</span>
                </p>
                <button 
                  className="btn-primary" 
                  style={{ marginTop: 'auto', width: '100%' }} 
                  onClick={() => navigate(`/exercise/${ex.name.toLowerCase().replace(' ', '_')}`)}
                >
                  <Play size={16} fill="#000" /> Start AI Tracker
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ALL EXERCISES GRID */}
      <div>
        <h2 style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem', borderTop: '1px solid var(--card-border)', paddingTop: '2rem' }}>
          <LayoutGrid color="var(--text-secondary)" /> All AI Models
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {ALL_EXERCISES.map((ex) => {
            let color = 'var(--success)';
            if (ex.difficulty === 'Medium') color = 'var(--accent-primary)';
            if (ex.difficulty === 'Hard') color = 'var(--danger)';

            return (
              <div key={ex.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', transition: 'all 0.2s ease', cursor: 'pointer' }} onClick={() => navigate(`/exercise/${ex.id}`)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                  <h3 style={{ fontSize: '1.15rem', margin: 0 }}>{ex.name}</h3>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '4px 10px', borderRadius: '12px', background: 'var(--bg-dark)', color: color, border: `1px solid ${color}` }}>
                    {ex.difficulty}
                  </span>
                </div>
                
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px' }}>
                  Tag: {ex.type}
                </p>
                
                <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>
                  <Play size={16} /> Open Tracker
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

export default WorkoutGrid;
