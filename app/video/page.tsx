'use client';
import { useEffect, useRef, useState } from 'react';
import styles from './video.module.css';

type Clip = { src: string; poster: string; title: string; detail: string; length?: string; ratio: string };

// All files compressed with ffmpeg; posters are a single frame from each clip.
const postcards: Clip[] = [
  ['Vigan', 'Philippines', '0:35'], ['Laoag', 'Philippines', '0:50'], ['Pagudpud', 'Philippines', '0:45'],
  ['Alishan', 'Taiwan', '0:48'], ['Chiayi', 'Taiwan', '0:36'], ['Sun Moon Lake', 'Taiwan', '0:57'],
  ['Taichung', 'Taiwan', '0:49'], ['Taipei', 'Taiwan', '0:52'], ['Hong Kong', 'Hong Kong', '0:48'],
].map(([title, detail, length], i) => ({
  src: `/videos/postcards/postcard-${i + 1}.mp4`, poster: `/videos/postcards/postcard-${i + 1}.jpg`, title, detail, length, ratio: '1080 / 800',
}));

const travel: Clip[] = [
  { src: '/videos/travel/new-york.mp4', poster: '/videos/travel/new-york.jpg', title: 'New York', detail: 'Part I', length: '1:00', ratio: '500 / 376' },
  { src: '/videos/travel/new-york-food-tour.mp4', poster: '/videos/travel/new-york-food-tour.jpg', title: 'New York', detail: 'Food tour', length: '1:00', ratio: '500 / 376' },
];

const live: Clip[] = [
  { src: '/videos/live/BoBStream.mp4', poster: '/videos/live/BoBStream.jpg', title: 'Band of Barbells Homecoming', detail: 'Powerlifting', ratio: '16 / 9' },
  { src: '/videos/live/MarchMadness.mp4', poster: '/videos/live/MarchMadness.jpg', title: 'Band of Barbells March Madness', detail: 'Powerlifting', ratio: '16 / 9' },
  { src: '/videos/live/ApexCupStream.mp4', poster: '/videos/live/ApexCupStream.jpg', title: 'Afterburn Apex Cup', detail: 'Paddle erg', ratio: '16 / 9' },
];

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Hover plays a silent preview; click plays from the start with sound and controls.
function Tile({ src, poster, title, detail, length, ratio }: Clip) {
  const ref = useRef<HTMLVideoElement>(null);
  const [full, setFull] = useState(false);
  const v = () => ref.current!;
  return (
    <figure className={styles.tile}>
      <div
        className={styles.frame}
        style={{ aspectRatio: ratio }}
        onMouseEnter={() => { if (!full && !reduced()) { v().muted = true; v().play().catch(() => {}); } }}
        onMouseLeave={() => { if (!full) { v().pause(); v().currentTime = 0; } }}
      >
        <video ref={ref} src={src} poster={poster} preload="none" playsInline loop={!full} controls={full} onEnded={() => setFull(false)} />
        {!full && (
          <button className={styles.play} aria-label={`Play ${title}, ${detail}${length ? `, ${length}` : ''}`} onClick={() => { setFull(true); v().currentTime = 0; v().muted = false; v().play(); }}>
            <span>▶ {length}</span>
          </button>
        )}
      </div>
      <figcaption>{title}<span>{detail}</span></figcaption>
    </figure>
  );
}

// Silent livestream clips: loop while on screen, pause off screen or for reduced motion; click toggles.
function Loop({ src, poster, title, detail, ratio }: Clip) {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(true);
  const held = useRef(false); // the visitor paused it themselves

  useEffect(() => {
    const el = ref.current!;
    if (reduced()) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !held.current) el.play().catch(() => {});
      else el.pause();
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function toggle() {
    const el = ref.current!;
    held.current = !el.paused;
    if (el.paused) el.play(); else el.pause();
  }

  return (
    <figure className={styles.tile}>
      <div className={styles.frame} style={{ aspectRatio: ratio }}>
        <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" onPlay={() => setPaused(false)} onPause={() => setPaused(true)} />
        <button className={styles.play} aria-label={`${paused ? 'Play' : 'Pause'} ${title}`} onClick={toggle}>
          <span>{paused ? '▶' : '❚❚'}</span>
        </button>
      </div>
      <figcaption>{title}<span>{detail}</span></figcaption>
    </figure>
  );
}

export default function VideoPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Video</h1>

      <section className={styles.section}>
        <h2 className={styles.label}>Postcards, 2026</h2>
        <div className={styles.grid}>{postcards.map(c => <Tile key={c.src} {...c} />)}</div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.label}>Travel</h2>
        <div className={styles.grid}>{travel.map(c => <Tile key={c.src} {...c} />)}</div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.label}>Live production</h2>
        <div className={`${styles.grid} ${styles.wide}`}>{live.map(c => <Loop key={c.src} {...c} />)}</div>
      </section>

      <footer className={styles.footer}>
        <p>&copy; {new Date().getFullYear()} Anne Zeng. All rights reserved.</p>
      </footer>
    </div>
  );
}
