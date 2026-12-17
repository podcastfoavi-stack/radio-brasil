import { useState, useRef, useEffect } from 'react';
import antena1Data from './antena1-100.json';

interface SongItem {
  rank: number;
  titulo: string;
  artista: string;
  album: string;
  capa: string;
  audioUrl: string;
}

export default function As100MaisSection() {
  const [currentPlayingRank, setCurrentPlayingRank] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const songs: SongItem[] = antena1Data as SongItem[];
  const filteredSongs = songs;

  const togglePlayTrack = (track: SongItem) => {
    if (!audioRef.current) return;

    if (currentPlayingRank === track.rank && isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }

    // Pausa a rádio principal para o áudio tocar com clareza
    try {
      const mainRadio = document.getElementById('radioAudio') as HTMLAudioElement;
      if (mainRadio && !mainRadio.paused) {
        mainRadio.pause();
        const pIcon = document.getElementById('playerIcon');
        if (pIcon) pIcon.className = 'fa-solid fa-play';
      }
    } catch {}

    setCurrentPlayingRank(track.rank);
    setIsPlaying(true);

    const validUrl = track.audioUrl && track.audioUrl.startsWith('http') && !track.audioUrl.includes('Error')
      ? track.audioUrl
      : 'https://files.catbox.moe/c8deve.mp3';

    audioRef.current.src = validUrl;
    audioRef.current.currentTime = 0;
    audioRef.current.play().catch(() => {
      setIsPlaying(false);
    });
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onEnded = () => {
      setIsPlaying(false);
      // Avança para a próxima se houver
      if (currentPlayingRank !== null && currentPlayingRank < 100) {
        const next = songs.find(s => s.rank === currentPlayingRank + 1);
        if (next) togglePlayTrack(next);
      }
    };
    const onError = () => {
      setIsPlaying(false);
    };

    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };
  }, [currentPlayingRank]);

  const activeTrack = currentPlayingRank !== null ? songs.find(s => s.rank === currentPlayingRank) : null;

  return (
    <section className="page-section" id="page-as-100-mais">
      <audio ref={audioRef} playsInline preload="none" />

      <div className="app">
        {/* CABEÇALHO DA PÁGINA */}
        <div style={{ textAlign: 'center', marginBottom: '28px', paddingTop: '10px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: 900, color: 'var(--blue-deep)', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>
            As 100+ Mais Pedidas
          </h2>
        </div>

        {/* REPRODUTOR EM DESTAQUE FLUTUANTE SE TIVER MÚSICA TOCANDO */}
        {activeTrack && (
          <div
            style={{
              position: 'sticky',
              top: '75px',
              zIndex: 80,
              background: 'linear-gradient(135deg, #001a4d, #0088e8)',
              color: '#ffffff',
              borderRadius: '16px',
              padding: '12px 18px',
              marginBottom: '24px',
              boxShadow: '0 10px 30px rgba(0, 136, 232, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <img
                src={activeTrack.capa || undefined}
                alt={activeTrack.album}
                style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.4)' }}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=100&q=80';
                }}
              />
              <div>
                <div style={{ fontSize: '10.5px', fontWeight: 800, color: 'var(--yellow)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                  #{activeTrack.rank} • Reproduzindo Prévia
                </div>
                <strong style={{ fontSize: '15px', color: '#ffffff', display: 'block', lineHeight: 1.2 }}>
                  {activeTrack.titulo}
                </strong>
                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.85)' }}>
                  {activeTrack.artista} — <em>{activeTrack.album}</em>
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                onClick={() => togglePlayTrack(activeTrack)}
                style={{
                  background: 'var(--yellow)',
                  color: 'var(--blue-deep)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '42px',
                  height: '42px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '16px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                }}
                aria-label={isPlaying ? 'Pausar' : 'Tocar'}
              >
                <i className={`fa-solid ${isPlaying ? 'fa-pause' : 'fa-play'}`} />
              </button>
            </div>
          </div>
        )}

        {/* GRADE DAS 100+ MÚSICAS */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '16px',
            marginBottom: '40px'
          }}
        >
          {filteredSongs.map((track) => {
            const isThisPlaying = currentPlayingRank === track.rank && isPlaying;
            const isTop3 = track.rank <= 3;
            const badgeBg = track.rank === 1 ? '#ffd700' : track.rank === 2 ? '#c0c0c0' : track.rank === 3 ? '#cd7f32' : 'rgba(0,39,118,0.08)';
            const badgeColor = isTop3 ? '#00102e' : 'var(--blue-deep)';

            return (
              <div
                key={track.rank}
                style={{
                  background: isThisPlaying ? 'rgba(0, 136, 232, 0.05)' : '#ffffff',
                  border: isThisPlaying ? '2px solid #0088e8' : '1px solid var(--line)',
                  borderRadius: '16px',
                  padding: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  boxShadow: isThisPlaying ? '0 8px 24px rgba(0,136,232,0.18)' : '0 2px 10px rgba(0,0,0,0.03)',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
              >
                {/* POSIÇÃO / RANK */}
                <div
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '10px',
                    background: badgeBg,
                    color: badgeColor,
                    fontSize: '13px',
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: isTop3 ? '0 2px 6px rgba(0,0,0,0.15)' : 'none'
                  }}
                >
                  #{track.rank}
                </div>

                {/* CAPA DO ÁLBUM */}
                <div
                  style={{
                    position: 'relative',
                    width: '64px',
                    height: '64px',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    flexShrink: 0,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    cursor: 'pointer'
                  }}
                  onClick={() => togglePlayTrack(track)}
                >
                  <img
                    src={track.capa || undefined}
                    alt={track.album}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=120&q=80';
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: isThisPlaying ? 'rgba(0,136,232,0.6)' : 'rgba(0,0,0,0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ffffff',
                      fontSize: '18px',
                      opacity: isThisPlaying ? 1 : 0.85,
                      transition: 'opacity 0.2s'
                    }}
                  >
                    <i className={`fa-solid ${isThisPlaying ? 'fa-pause' : 'fa-play'}`} />
                  </div>
                </div>

                {/* INFO DA MÚSICA & ÁLBUM */}
                <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
                  <strong
                    style={{
                      fontSize: '14px',
                      fontWeight: 800,
                      color: isThisPlaying ? '#0088e8' : 'var(--blue-deep)',
                      display: 'block',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      lineHeight: 1.25,
                      marginBottom: '2px'
                    }}
                    title={track.titulo}
                  >
                    {track.titulo}
                  </strong>
                  <div
                    style={{
                      fontSize: '12.5px',
                      fontWeight: 700,
                      color: 'var(--text)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      marginBottom: '2px'
                    }}
                    title={track.artista}
                  >
                    {track.artista}
                  </div>
                  <div
                    style={{
                      fontSize: '11px',
                      color: 'var(--text-3)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                    title={track.album}
                  >
                    Álbum: <span style={{ color: 'var(--text-2)', fontWeight: 600 }}>{track.album}</span>
                  </div>
                </div>

                {/* BOTÃO PLAY / PAUSE */}
                <button
                  onClick={() => togglePlayTrack(track)}
                  style={{
                    background: isThisPlaying ? 'var(--blue)' : 'rgba(0,156,59,0.1)',
                    color: isThisPlaying ? '#ffffff' : 'var(--green)',
                    border: 'none',
                    borderRadius: '50%',
                    width: '36px',
                    height: '36px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                    fontSize: '13px',
                    transition: 'all 0.2s ease'
                  }}
                  title={isThisPlaying ? 'Pausar áudio' : 'Ouvir prévia'}
                >
                  <i className={`fa-solid ${isThisPlaying ? 'fa-pause' : 'fa-play'}`} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
