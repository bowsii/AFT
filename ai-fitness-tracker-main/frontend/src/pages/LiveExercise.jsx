import React, { useRef, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Activity, ArrowLeft, Video, CheckCircle } from 'lucide-react';
import ReactConfetti from 'react-confetti';
import api from '../services/api';

const LiveExercise = () => {
  const { name } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const wsRef = useRef(null);
  const loopRef = useRef(null);
  
  const [metrics, setMetrics] = useState(null);
  const [annotatedImg, setAnnotatedImg] = useState(null);
  const [status, setStatus] = useState("Connecting...");
  const [showConfetti, setShowConfetti] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    let ws = new WebSocket(`ws://127.0.0.1:8001/api/ws/exercise/${name}`);
    wsRef.current = ws;

    ws.onopen = () => {
      setStatus("Connected! Camera is starting...");
      startCamera();
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.image) {
          setAnnotatedImg(`data:image/jpeg;base64,${data.image}`);
        }
        if (data.metrics) {
          setMetrics(data.metrics);
        }
      } catch (err) {
        console.error("Failed to parse WS message", err);
      }
    };

    ws.onclose = () => {
      setStatus("Disconnected.");
      stopCamera();
    };

    return () => {
      stopCamera();
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, [name]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play();
          setStatus("Running AI Model...");
          loopRef.current = setInterval(captureAndSend, 100); // 10 FPS
        };
      }
    } catch (err) {
      console.error(err);
      setStatus("Failed to access camera. Please allow permissions.");
    }
  };

  const stopCamera = () => {
    if (loopRef.current) clearInterval(loopRef.current);
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(t => t.stop());
    }
  };

  const captureAndSend = () => {
    if (!videoRef.current || !canvasRef.current || wsRef.current?.readyState !== WebSocket.OPEN) return;
    const video = videoRef.current;
    if (video.videoWidth === 0) return;

    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Convert to highly compressed JPEG base64 (to save bandwidth)
    const base64Img = canvas.toDataURL('image/jpeg', 0.6);
    wsRef.current.send(base64Img);
  };

  const handleComplete = async () => {
    try {
      if (metrics) {
        await api.post(`/workout/save_session/${name}`, {
          duration_minutes: 5.0, // Mock duration for now
          total_reps: metrics.total || 0,
          correct_reps: metrics.correct || 0,
          incorrect_reps: metrics.incorrect || 0,
          accuracy: metrics.accuracy || 0
        });
      }
      setIsCompleted(true);
      setShowConfetti(true);
      setTimeout(() => {
        navigate('/workout');
      }, 5000);
    } catch (err) {
      console.error('Failed to save session:', err);
    }
  };

  if (isCompleted) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '80vh', textAlign: 'center' }}>
        {showConfetti && <ReactConfetti recycle={false} numberOfPieces={800} />}
        <CheckCircle color="var(--success)" size={100} style={{ marginBottom: '20px', animation: 'bounce 1s infinite' }} />
        <h1 className="page-title" style={{ fontSize: '3rem', color: 'var(--success)' }}>Workout Complete!</h1>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', maxWidth: '500px' }}>
          Incredible job smashing those {name.replace('_', ' ')} reps. 
          Your correct form accuracy was {(metrics?.accuracy || 0).toFixed(1)}%. We've logged this to your streak!
        </p>
        <p style={{ marginTop: '30px', color: 'var(--text-secondary)' }}>Returning to dashboard...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '0px 20px', animation: 'fadeIn 0.5s ease-out' }}>
      <button 
        onClick={() => navigate(-1)} 
        className="btn-primary" 
        style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', background: 'var(--bg-dark)', border: '1px solid var(--card-border)', color: 'var(--text-secondary)' }}
      >
        <ArrowLeft size={18} /> Exit Activity
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '20px' }}>
        <div>
          <h1 className="page-title" style={{ margin: 0, textTransform: 'capitalize', fontSize: '2.2rem' }}>{name.replace('_', ' ')}</h1>
          <p style={{ color: 'var(--text-secondary)', margin: '5px 0 0 0' }}>Perfect your form with our real-time AI ML Engine.</p>
        </div>
        <div style={{ display: 'flex', gap: '15px' }}>
          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '10px 20px', borderRadius: '8px', border: '1px solid var(--card-border)', fontWeight: 600 }}>
            <span style={{ color: status.includes("Running") ? 'var(--success)' : 'var(--accent-primary)' }}>●</span> {status}
          </div>
          <button onClick={handleComplete} className="btn-primary" style={{ background: 'var(--success)', color: '#000', padding: '10px 24px', fontSize: '1rem' }}>
            Complete Workout
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 300px) 1fr minmax(200px, 250px)', gap: '24px' }}>
        
        {/* TUTORIAL SIDEBAR */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '15px', height: 'fit-content' }}>
          <h3 style={{ margin: 0, paddingBottom: '12px', borderBottom: '1px solid var(--card-border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Video size={18} color="var(--accent-primary)" /> Tutorial
          </h3>
          <div style={{ width: '100%', height: '220px', background: '#000', borderRadius: '6px', overflow: 'hidden', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <video 
              src={`/tutorials/${name}.mp4`} 
              autoPlay loop muted playsInline 
              style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', zIndex: 2 }} 
              onError={(e) => { e.target.style.display='none'; e.target.nextSibling.style.display='block'; }} 
            />
            <div style={{ display: 'none', color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', padding: '20px' }}>
              Tutorial video for {name.replace('_', ' ')} is unavailable in this environment.
            </div>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginTop: '10px' }}>
            Watch the demonstration carefully. Maintain a steady pace and ensure your full body remains clearly inside the camera frame.
          </p>
        </div>
        {/* WEBCAM FEED */}
        <div className="glass-card" style={{ padding: '0', overflow: 'hidden', display: 'flex', justifyContent: 'center', background: '#000', border: '1px solid var(--card-border)' }}>
          <video ref={videoRef} style={{ display: 'none' }} playsInline muted />
          <canvas ref={canvasRef} style={{ display: 'none' }} />
          
          {annotatedImg ? (
            <img src={annotatedImg} alt="AI Annotated Frame" style={{ width: '100%', height: 'auto', maxHeight: '72vh', objectFit: 'contain' }} />
          ) : (
            <div style={{ height: '72vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '15px' }}>
              <Activity className="spinning" size={40} color="var(--accent-primary)" />
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Awaiting Camera Stream...</p>
            </div>
          )}
        </div>

        {/* METRICS SIDEBAR */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: 'fit-content' }}>
          <h3 style={{ margin: 0, paddingBottom: '12px', borderBottom: '1px solid var(--card-border)' }}>Live Stats</h3>
          
          <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '8px', border: '1px solid var(--card-border)' }}>
            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Current Reps</p>
            <h1 style={{ fontSize: '4.5rem', margin: '5px 0', color: 'var(--text-primary)' }}>{metrics?.total || 0}</h1>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ background: 'rgba(44, 187, 93, 0.1)', border: '1px solid rgba(44, 187, 93, 0.2)', padding: '15px', borderRadius: '8px', textAlign: 'center' }}>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--success)', textTransform: 'uppercase' }}>Correct</p>
              <h2 style={{ margin: '5px 0 0 0', color: 'var(--success)' }}>{metrics?.correct || 0}</h2>
            </div>
            <div style={{ background: 'rgba(239, 71, 67, 0.1)', border: '1px solid rgba(239, 71, 67, 0.2)', padding: '15px', borderRadius: '8px', textAlign: 'center' }}>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--danger)', textTransform: 'uppercase' }}>Incorrect</p>
              <h2 style={{ margin: '5px 0 0 0', color: 'var(--danger)' }}>{metrics?.incorrect || 0}</h2>
            </div>
          </div>

          <div style={{ marginTop: '20px', textAlign: 'center', paddingTop: '20px', borderTop: '1px solid var(--card-border)' }}>
            <p style={{ color: 'var(--text-secondary)', margin: '0 0 5px 0', fontSize: '0.9rem', textTransform: 'uppercase' }}>Accuracy Score</p>
            <h2 style={{ margin: 0, fontSize: '2.5rem', color: 'var(--accent-primary)' }}>{metrics?.accuracy ? metrics.accuracy.toFixed(1) : 0}<span style={{ fontSize: '1.5rem' }}>%</span></h2>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveExercise;
