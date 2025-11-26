import React, { useEffect, useRef, useState } from 'react';

// Use a PUBLIC, WORKING HLS stream (HTTPS, no CORS, always available)
const STREAMS = Array(6).fill('https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8');

function SyncPlayer({ url, onReady, index }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Modern browsers support HLS natively via video.src
    video.src = url;
    video.muted = true;
    video.playsInline = true;

    const handleLoaded = () => {
      setTimeout(() => onReady(index, video), 200);
    };

    video.addEventListener('loadedmetadata', handleLoaded);
    return () => video.removeEventListener('loadedmetadata', handleLoaded);
  }, [url, onReady, index]);

  return (
    <div style={{ width: '100%', height: '100%', background: '#000' }}>
      <video
        ref={videoRef}
        muted
        playsInline
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
      />
    </div>
  );
}

function App() {
  const [readyPlayers, setReadyPlayers] = useState({});

  const handlePlayerReady = (index, videoElem) => {
    setReadyPlayers(prev => ({ ...prev, [index]: videoElem }));
  };

  useEffect(() => {
    if (Object.keys(readyPlayers).length === STREAMS.length) {
      const players = Object.values(readyPlayers);
      
      // Play all
      players.forEach(p => p.play().catch(e => console.log('Play error:', e)));

      // Sync every 2 seconds
      const interval = setInterval(() => {
        const masterTime = players[0].currentTime;
        players.slice(1).forEach(p => {
          if (Math.abs(p.currentTime - masterTime) > 0.3) {
            p.currentTime = masterTime;
          }
        });
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [readyPlayers]);

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '12px',
      padding: '12px',
      height: '100vh',
      backgroundColor: '#111'
    }}>
      {STREAMS.map((url, i) => (
        <SyncPlayer key={i} url={url} index={i} onReady={handlePlayerReady} />
      ))}
    </div>
  );
}

export default App;