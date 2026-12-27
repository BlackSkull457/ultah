import { useState, useEffect, useRef } from "react";
import "./App.css";

const MESSAGES = [
  "Selamat ulang tahun, sayang. 🌸",
  "Semoga harimu selalu cerah dan indah. ☀️",
  "Terima kasih telah ada dalam hidupku. ❤️",
  "Kau adalah yang terbaik yang pernah terjadi padaku. ✨",
  "Semoga semua keinginanmu terwujud. 🎂",
  "Aku sayang kamu selamanya. 💌",
];

const BALLOON_COLORS = ["#ff4d6d", "#ff9ff3", "#a29bfe", "#55efc4", "#ffeaa7", "#74b9ff"];

const Balloon = ({ x, delay, duration, color }: { x: number; delay: number; duration: number; color: string }) => (
  <div
    className="balloon"
    style={{ left: `${x}%`, animationDelay: `${delay}s`, animationDuration: `${duration}s`, backgroundColor: color }}
    aria-hidden="true"
  >
    <div className="balloon-knot" />
  </div>
);

const Balloons = () => {
  const [balloons, setBalloons] = useState<{ x: number; delay: number; duration: number; color: string }[]>([]);
  useEffect(() => {
    const list = [];
    for (let i = 0; i < 16; i++) {
      list.push({
        x: Math.random() * 100,
        delay: Math.random() * 6,
        duration: 5 + Math.random() * 4,
        color: BALLOON_COLORS[i % BALLOON_COLORS.length],
      });
    }
    setBalloons(list);
  }, []);
  return <div className="balloons-layer">{balloons.map((b, i) => <Balloon key={i} {...b} />)}</div>;
};

const Confetti = ({ active }: { active: boolean }) => {
  if (!active) return null;
  const pieces = [];
  const colors = ["#ff4d6d", "#ff9ff3", "#a29bfe", "#55efc4", "#ffeaa7"];
  for (let i = 0; i < 50; i++) {
    pieces.push(
      <div
        key={i}
        className="confetti"
        style={{
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
          backgroundColor: colors[i % colors.length],
          animationDelay: `${Math.random() * 0.8}s`,
        }}
        aria-hidden="true"
      />
    );
  }
  return <div className="confetti-layer">{pieces}</div>;
};

export default function App() {
  const [page, setPage] = useState<"intro" | "main">("intro");
  const [opened, setOpened] = useState(false);
  const [confetti, setConfetti] = useState(true);
  const [msgIndex, setMsgIndex] = useState(-1);
  const [musicOn, setMusicOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio("/laguku.mp3");
    audioRef.current.loop = true;
    audioRef.current.volume = 0.5;
    return () => { audioRef.current?.pause(); audioRef.current = null; };
  }, []);

  const toggleMusic = async () => {
    if (!audioRef.current) return;
    if (musicOn) audioRef.current.pause();
    else { try { await audioRef.current.play(); } catch { /* blocked */ } }
    setMusicOn((p) => !p);
  };

  const enterMain = () => setPage("main");
  const triggerConfetti = () => { setConfetti(false); setTimeout(() => setConfetti(true), 50); };
  const nextMsg = () => setMsgIndex((p) => (p >= MESSAGES.length - 1 ? p : p + 1));

  return (
    <div className={`app ${page}`}>
      {page === "intro" && (
        <div className="intro-screen">
          <div className="intro-card">
            <div className="intro-badge">Ada sesuatu untukmu 🎁</div>
            <h1 className="intro-title">Ulang Tahun, Sayang! 🎂</h1>
            <p className="intro-sub">Klik tombol di bawah untuk membuka kado ❤️</p>
            <button className="btn btn-big" onClick={enterMain}>Buka Kado</button>
          </div>
          <Balloons />
          <div className="intro-sparkles" aria-hidden="true">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="sparkle" style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, animationDelay: `${i * 0.4}s` }} />
            ))}
          </div>
        </div>
      )}

      {page === "main" && (
        <>
          <div className="mesh-bg" />
          <Balloons />
          <Confetti active={confetti} />

          <header className="main-header">
            <div className="header-badge">Sebuah kado hanya untukmu</div>
            <h1 className="page-title">Happy Birthday, Cintaku! 🎉</h1>
            <p className="page-sub">Semoga harimu penuh kebahagiaan dan cinta ❤️</p>
          </header>

          <main className="main-content">
            <section className="card-section">
              <div className={`gift-card ${opened ? "opened" : ""}`} onClick={() => { setOpened(true); setMsgIndex(0); }}>
                <div className="gift-wrap">
                  <div className="gift-ribbon-v" />
                  <div className="gift-ribbon-h" />
                  <div className="gift-bow">🎀</div>
                </div>
                <div className="gift-face">
                  <h2 className="gift-heading">Klik untuk buka</h2>
                  <p className="gift-text">Ada pesan untukmu di dalam</p>
                </div>
              </div>
            </section>

            <div className="actions">
              <button className="btn btn-confetti" onClick={triggerConfetti}>
                Surprise! 🎊
              </button>
              <button className="btn btn-music" onClick={toggleMusic} title={musicOn ? "Matikan musik" : "Nyalakan musik"} aria-pressed={musicOn}>
                {musicOn ? "🔇" : "🎵"}
              </button>
            </div>

            {msgIndex >= 0 && (
              <section className="messages-section">
                <h2 className="section-title">Untukmu ❤️</h2>
                <div className="message-stack">
                  {MESSAGES.slice(0, msgIndex + 1).map((m, i) => (
                    <div key={i} className={`message-card ${i === msgIndex ? "current" : ""}`}>
                      {m}
                    </div>
                  ))}
                </div>
                <div className="msg-progress">{msgIndex + 1} / {MESSAGES.length}</div>
                {msgIndex < MESSAGES.length - 1 && (
                  <button className="btn btn-next" onClick={nextMsg}>
                    Baca Pesan Berikutnya ❤️
                  </button>
                )}
              </section>
            )}
          </main>
        </>
      )}

      <button className="floating-music" onClick={toggleMusic} title={musicOn ? "Matikan musik" : "Nyalakan musik"} aria-pressed={musicOn}>
        {musicOn ? "🔇" : "🎵"}
      </button>
    </div>
  );
}
