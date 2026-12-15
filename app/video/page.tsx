'use client';
import { useRef, useState } from 'react';
import styles from './video.module.css';

// Compressed from the originals with ffmpeg (CRF 26, ~3 Mbps); posters are the frame at 3s.
const postcards = [
  ['Vigan', 'Philippines', '0:35'], ['Laoag', 'Philippines', '0:50'], ['Pagudpud', 'Philippines', '0:45'],
  ['Alishan', 'Taiwan', '0:48'], ['Chiayi', 'Taiwan', '0:36'], ['Sun Moon Lake', 'Taiwan', '0:57'],
  ['Taichung', 'Taiwan', '0:49'], ['Taipei', 'Taiwan', '0:52'], ['Hong Kong', 'Hong Kong', '0:48'],
].map(([place, country, length], i) => ({ src: `/videos/postcards/postcard-${i + 1}.mp4`, poster: `/videos/postcards/postcard-${i + 1}.jpg`, place, country, length }));

// Hover plays a silent preview; click plays from the start with sound and controls.
function Postcard({ src, poster, place, country, length }: (typeof postcards)[number]) {
  const ref = useRef<HTMLVideoElement>(null);
  const [full, setFull] = useState(false);
  const v = () => ref.current!;
  return (
    <figure className={styles.postcard}>
      <div
        className={styles.pcWrap}
        onMouseEnter={() => { if (!full) { v().muted = true; v().play().catch(() => {}); } }}
        onMouseLeave={() => { if (!full) { v().pause(); v().currentTime = 0; } }}
      >
        <video ref={ref} src={src} poster={poster} preload="none" playsInline loop={!full} controls={full} className={styles.pcVideo} onEnded={() => setFull(false)} />
        {!full && (
          <button className={styles.pcPlay} aria-label={`Play ${place}, ${country}, ${length}`} onClick={() => { setFull(true); v().currentTime = 0; v().muted = false; v().play(); }}>
            <span>▶ {length}</span>
          </button>
        )}
      </div>
      <figcaption>{place}<span>{country}</span></figcaption>
    </figure>
  );
}

const livestreamEvents = [
  { src: '/videos/BoBStream.gif', title: 'Band of Barbells Homecoming Meet', subtitle: 'Powerlifting Competition' },
  { src: '/videos/MarchMadness.gif', title: 'Band of Barbells March Madness Meet', subtitle: 'Powerlifting Competition' },
  { src: '/videos/ApexCupStream.gif', title: 'Afterburn Apex Cup', subtitle: 'Paddle Erg Competition' },
];

const travelVideos = [
  { src: '/videos/New York.mp4', title: 'New York, USA', subtitle: 'Part I' },
  { src: '/videos/New York Food Tour.mp4', title: 'New York, USA', subtitle: 'Food Tour' },
];

function VideoCard({ src, title, subtitle }: { src: string; title: string; subtitle: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  function handlePlay() {
    if (videoRef.current) {
      videoRef.current.play();
      setPlaying(true);
    }
  }

  return (
    <div className={styles.videoCard}>
      <div className={styles.videoWrap}>
        <video
          ref={videoRef}
          playsInline
          preload="metadata"
          disablePictureInPicture
          controlsList="nofullscreen nodownload"
          controls={playing}
          className={styles.video}
          onEnded={() => setPlaying(false)}
        >
          <source src={src} type="video/mp4" />
        </video>
        {!playing && (
          <div className={styles.overlay} onClick={handlePlay}>
            <span className={styles.playText}>Click to play</span>
          </div>
        )}
      </div>
      <p className={styles.videoTitle}>{title}<br/><span className={styles.videoSubtitle}>{subtitle}</span></p>
    </div>
  );
}

export default function VideoPage() {
  return (
    <div className={styles.page}>

      <section className={styles.section}>
        <p className={styles.label}>Postcards, 2026</p>
        <div className={styles.pcGrid}>
          {postcards.map(p => <Postcard key={p.src} {...p} />)}
        </div>
      </section>

      <div className={styles.divider} />

      <section className={styles.section}>
        <p className={styles.label}>Travel</p>
        <div className={styles.videoGrid}>
          {travelVideos.map((video) => (
            <VideoCard key={video.src} src={video.src} title={video.title} subtitle={video.subtitle} />
          ))}
        </div>
      </section>

      <div className={styles.divider} />

      <section className={styles.section}>
        <p className={styles.label}>Live Production</p>
        <div className={styles.gifGrid}>
          {livestreamEvents.map((event, i) => (
            <div key={i} className={styles.gifCard}>
              <div className={styles.gifWrap}>
                <img src={event.src} alt={event.title} className={styles.gif} />
              </div>
              <p className={styles.videoTitle}>{event.title}<br/><span className={styles.videoSubtitle}>{event.subtitle}</span></p>
            </div>
          ))}
        </div>
      </section>

      <footer className={styles.footer}>
        <p>&copy; {new Date().getFullYear()} Anne Zeng. All rights reserved.</p>
      </footer>
    </div>
  );
}
