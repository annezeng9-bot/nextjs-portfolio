'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { createPortal } from 'react-dom';
import styles from './photos.module.css';

const categories = [
  { label: 'Dragon Boat', key: 'dragonboat' },
  { label: 'Travel', key: 'travel' },
  { label: 'Events', key: 'events' },
  { label: 'iPhone', key: 'iphone' },
];

type Photo = { src: string; alt: string; w: number; h: number; location?: string; year?: string; type?: 'photo' | 'video' };

const allPhotos: Record<string, Photo[]> = {
  dragonboat: [
    { src: '/photos/dragonboat/20250809_CORA_068.jpg',                              alt: 'CORA 2025',    w: 2048, h: 1245, location: 'CORA', year: '2025' },
    { src: '/photos/dragonboat/20250809_CORA_244.jpg',                              alt: 'CORA 2025',    w: 2048, h: 1251, location: 'CORA', year: '2025' },
    { src: '/photos/dragonboat/20250809_CORA_464.jpg',                              alt: 'CORA 2025',    w: 1657, h: 1105, location: 'CORA', year: '2025' },
    { src: '/photos/dragonboat/38023575_680254382315294_5997706964535083008_n.jpg', alt: 'Dragon boat',  w: 1803, h: 1201, location: 'Dragon boat' },
    { src: '/photos/dragonboat/20170709_MontrealChallenge_261.jpg',                 alt: 'Montreal 2017', w: 1629, h: 1086, location: 'Montreal Challenge', year: '2017' },
    { src: '/photos/dragonboat/20250809_CORA_371.jpg',                              alt: 'CORA 2025',    w: 2048, h: 1233, location: 'CORA', year: '2025' },
    { src: '/photos/dragonboat/20250809_CORA_437.jpg',                              alt: 'CORA 2025',    w: 1881, h: 1253, location: 'CORA', year: '2025' },
    { src: '/photos/dragonboat/20250809_CORA_497.jpg',                              alt: 'CORA 2025',    w: 1872, h: 1247, location: 'CORA', year: '2025' },
    { src: '/photos/dragonboat/38825363_689029981437734_8688260317689413632_n.jpg', alt: 'Dragon boat',  w: 1789, h: 1192, location: 'Dragon boat' },
    { src: '/photos/dragonboat/20250614_TIDBRF_Part1_011.jpg',                      alt: 'Tid Brf 2025', w: 1872, h: 1265, location: 'TIDBRF', year: '2025' },
    { src: '/photos/dragonboat/20250614_TIDBRF_Part2_031.jpg',                      alt: 'Tid Brf 2025', w: 1644, h: 1107, location: 'TIDBRF', year: '2025' },
    { src: '/photos/dragonboat/20250614_TIDBRF_Part2_220.jpg',                      alt: 'Tid Brf 2025', w: 1803, h: 1264, location: 'TIDBRF', year: '2025' },
  ],
  threebythree: [
    { src: '/photos/3x3/20260408_3v3_1.jpg', alt: '3x3 2026', w: 1365, h: 2048 },
    { src: '/photos/3x3/20260408_3v3_4.jpg', alt: '3x3 2026', w: 1365, h: 2048 },
    { src: '/photos/3x3/20260408_3v3_7.jpg', alt: '3x3 2026', w: 1365, h: 2048 },
    { src: '/photos/3x3/20260408_3v3_8.jpg', alt: '3x3 2026', w: 1365, h: 2048 },
    { src: '/photos/3x3/20260408_3v3_3.jpg', alt: '3x3 2026', w: 1365, h: 2048 },
    { src: '/photos/3x3/20260408_3v3_5.jpg', alt: '3x3 2026', w: 1365, h: 2048 },
    { src: '/photos/3x3/20260408_3v3_6.jpg', alt: '3x3 2026', w: 1365, h: 2048 },
    { src: '/photos/3x3/20260408_3v3_2.jpg', alt: '3x3 2026', w: 1365, h: 2048 },
  ],
  travel: [
    { src: '/photos/travel/20211110_ZionCanyon_13.jpg', alt: 'Zion Canyon', w: 1291, h: 1936, location: 'Zion Canyon', year: '2021' },
    { src: '/photos/travel/20221112_MET_002.jpg',       alt: 'New York',    w: 1365, h: 2048, location: 'New York',    year: '2022' },
    { src: '/photos/travel/20221215_NewYork_006.jpg',   alt: 'New York',    w: 1365, h: 2048, location: 'New York',    year: '2022' },
    { src: '/photos/travel/20221229_Korea_004.jpg',     alt: 'Korea',       w: 1365, h: 2048, location: 'Korea',       year: '2022' },
    { src: '/photos/travel/20221230_Seoul_003.jpg',     alt: 'Seoul',       w: 1365, h: 2048, location: 'Seoul',       year: '2022' },
    { src: '/photos/travel/20221112_MET_003.jpg',       alt: 'New York',    w: 1365, h: 2048, location: 'New York',    year: '2022' },
    { src: '/photos/travel/20221215_NewYork_009.jpg',   alt: 'New York',    w: 1365, h: 2048, location: 'New York',    year: '2022' },
    { src: '/photos/travel/20230108_Jeju_045.jpg',      alt: 'Jeju',        w: 1365, h: 2048, location: 'Jeju',        year: '2023' },
    { src: '/photos/travel/20230131_LA_IG_009.jpg',     alt: 'Los Angeles', w: 900,  h: 1350, location: 'Los Angeles', year: '2023' },
    { src: '/photos/travel/20230529_LondonIG_005.jpg',  alt: 'London',      w: 864,  h: 1080, location: 'London',      year: '2023' },
    { src: '/photos/travel/20240306_NYC_001.jpg',       alt: 'New York',    w: 900,  h: 1350, location: 'New York',    year: '2024' },
    { src: '/photos/travel/20240307_NYC_003.jpg',       alt: 'New York',    w: 900,  h: 1350, location: 'New York',    year: '2024' },
    { src: '/photos/travel/20240308_NYC_005.jpg',       alt: 'New York',    w: 900,  h: 1350, location: 'New York',    year: '2024' },
    { src: '/photos/travel/20240308_NYC_007.jpg',       alt: 'New York',    w: 900,  h: 1350, location: 'New York',    year: '2024' },
    { src: '/photos/travel/20250402_Fuzhou_003.jpg',    alt: 'Fuzhou',      w: 900,  h: 1350, location: 'Fuzhou',      year: '2025' },
    { src: '/photos/travel/20250403_Fuzhou_004.jpg',    alt: 'Fuzhou',      w: 900,  h: 1350, location: 'Fuzhou',      year: '2025' },
  ],
  events: [
    { src: '/photos/live events/20230827_BP_Encore_001.jpg',        alt: 'Blackpink @ Dodger Stadium',                            w: 1800, h: 1200, location: 'Blackpink @ Dodger Stadium',                            year: '2023' },
    { src: '/photos/live events/20241102_Kings_02308.jpg',          alt: 'Vince Carter Retirement Ceremony',                      w: 1800, h: 1200, location: 'Vince Carter Retirement Ceremony',                      year: '2024' },
    { src: '/photos/live events/20240212_Raptors_002.jpg',          alt: 'Raptors vs Spurs @ Air Canada Centre',                  w: 1800, h: 1200, location: 'Raptors vs Spurs @ Air Canada Centre',                  year: '2024' },
    { src: '/photos/live events/20251031_WorldSeriesGame6_001.mov', alt: 'World Series Game 6 @ SkyDome',                         w: 560,  h: 316,  location: 'World Series Game 6 @ SkyDome',                         year: '2025', type: 'video' },
    { src: '/photos/live events/20240909_TIFF_02058.jpg',           alt: 'Toronto International Film Festival',                   w: 1800, h: 1200, location: 'Toronto International Film Festival',                   year: '2024' },
    { src: '/photos/live events/20240427_Miami_01.mp4',             alt: 'Eastern Conference First Round Game 1 @ Kaseya Center', w: 560,  h: 996,  location: 'Eastern Conference First Round Game 1 @ Kaseya Center', year: '2024', type: 'video' },
    { src: '/photos/live events/20240308_NYC_01764.jpg',            alt: 'Knicks vs Magic @ Madison Square Garden',               w: 1800, h: 1200, location: 'Knicks vs Magic @ Madison Square Garden',               year: '2024' },
    { src: '/photos/live events/20240308_NYC_01.mp4',               alt: 'Knicks vs Magic @ Madison Square Garden',               w: 560,  h: 996,  location: 'Knicks vs Magic @ Madison Square Garden',               year: '2024', type: 'video' },
    { src: '/photos/live events/20230827_BP_Encore_00472.jpg',      alt: 'Blackpink @ Dodger Stadium',                            w: 1800, h: 1200, location: 'Blackpink @ Dodger Stadium',                            year: '2023' },
    { src: '/photos/live events/20251031_WorldSeriesGame6_002.mov', alt: 'World Series Game 6 @ SkyDome',                         w: 560,  h: 316,  location: 'World Series Game 6 @ SkyDome',                         year: '2025', type: 'video' },
    { src: '/photos/live events/20241101_Lakers_02243.jpg',         alt: 'Raptors vs Lakers @ Air Canada Centre',                 w: 1800, h: 1200, location: 'Raptors vs Lakers @ Air Canada Centre',                 year: '2024' },
    { src: '/photos/live events/20241102_Kings_001.mp4',            alt: 'Vince Carter Retirement Ceremony',                      w: 560,  h: 996,  location: 'Vince Carter Retirement Ceremony',                      year: '2024', type: 'video' },
    { src: '/photos/live events/20241113_HONNE_001.jpg',            alt: 'HONNE @ The Concert Hall',                              w: 1800, h: 1200, location: 'HONNE @ The Concert Hall',                              year: '2024' },
    { src: '/photos/live events/20250125_dhruv_1.mov',              alt: 'dhruv @ The Axis Club',                                 w: 560,  h: 996,  location: 'dhruv @ The Axis Club',                                 year: '2025', type: 'video' },
  ],
  iphone: [
    { src: '/photos/iphone/20260325_Chiayi_2253.jpg',   alt: 'Chiayi',    w: 1536, h: 2048, location: 'Chiayi',    year: '2026' },
    { src: '/photos/iphone/20260325_Alishan_1943.jpg',  alt: 'Alishan',   w: 1536, h: 2048, location: 'Alishan',   year: '2026' },
    { src: '/photos/iphone/20260325_HongKong_2716.jpg', alt: 'Hong Kong', w: 1536, h: 2048, location: 'Hong Kong', year: '2026' },
    { src: '/photos/iphone/20260325_Vigan_1606.jpg',    alt: 'Vigan',     w: 1536, h: 2048, location: 'Vigan',     year: '2026' },
    { src: '/photos/iphone/20260325_Laoag_1725.jpg',    alt: 'Laoag',     w: 1536, h: 2048, location: 'Laoag',     year: '2026' },
    { src: '/photos/iphone/20260325_Pagudpud_1841.jpg', alt: 'Pagudpud',  w: 1536, h: 2048, location: 'Pagudpud',  year: '2026' },
    { src: '/photos/iphone/20260325_Alishan_2118.jpg',  alt: 'Alishan',   w: 1536, h: 2048, location: 'Alishan',   year: '2026' },
    { src: '/photos/iphone/20260325_HongKong_2720.jpg', alt: 'Hong Kong', w: 1536, h: 2048, location: 'Hong Kong', year: '2026' },
    { src: '/photos/iphone/20260325_Pagudpud_1770.jpg', alt: 'Pagudpud',  w: 1536, h: 2048, location: 'Pagudpud',  year: '2026' },
    { src: '/photos/iphone/20260325_Alishan_2138.jpg',  alt: 'Alishan',   w: 1536, h: 2048, location: 'Alishan',   year: '2026' },
    { src: '/photos/iphone/20260228_Taipei_2606.jpg',   alt: 'Taipei',    w: 1536, h: 2048, location: 'Taipei',    year: '2026' },
    { src: '/photos/iphone/20260325_Taichung_2437.jpg', alt: 'Taichung',  w: 1536, h: 2048, location: 'Taichung',  year: '2026' },
    { src: '/photos/iphone/20260325_Vigan_1650.jpg',    alt: 'Vigan',     w: 1536, h: 2048, location: 'Vigan',     year: '2026' },
    { src: '/photos/iphone/20260325_Taichung_2605.jpg', alt: 'Taichung',  w: 1536, h: 2048, location: 'Taichung',  year: '2026' },
    { src: '/photos/iphone/20260325_Vigan_1651.jpg',    alt: 'Vigan',     w: 1536, h: 2048, location: 'Vigan',     year: '2026' },
    { src: '/photos/iphone/20260325_Shenzhen_2809.jpg', alt: 'Shenzhen',  w: 1536, h: 2048, location: 'Shenzhen',  year: '2026' },
  ],
};


const caption = (p: Photo) => [p.location, p.year].filter(Boolean).join(', ');

function Tile({ item, priority, onOpen }: { item: Photo; priority?: boolean; onOpen: () => void }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <figure className={styles.fig}>
      <button
        className={`${styles.card} ${loaded ? '' : styles.loading}`}
        style={{ aspectRatio: `${item.w} / ${item.h}` }}
        onClick={onOpen}
        aria-label={`Open ${caption(item) || item.alt}`}
      >
        {item.type === 'video' ? (
          <>
            <video src={item.src} muted loop autoPlay playsInline preload="metadata" className={`${styles.cardImg} ${loaded ? styles.shown : ''}`} onLoadedData={() => setLoaded(true)} />
            <span className={styles.badge}>▶ video</span>
          </>
        ) : (
          <Image
            src={item.src}
            alt={caption(item) || item.alt}
            width={item.w}
            height={item.h}
            priority={priority}
            sizes="(max-width: 768px) 50vw, (max-width: 1100px) 33vw, 25vw"
            className={`${styles.cardImg} ${loaded ? styles.shown : ''}`}
            onLoad={() => setLoaded(true)}
          />
        )}
      </button>
      {caption(item) && (
        <figcaption><span>{item.location}</span><span>{item.year}</span></figcaption>
      )}
    </figure>
  );
}

// Full-size viewer: arrows or ← → to move, Esc or the backdrop to close, focus stays inside.
function Viewer({ items, index, setIndex, onClose }: { items: Photo[]; index: number; setIndex: (i: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const item = items[index];
  const go = (d: number) => setIndex((index + d + items.length) % items.length);

  useEffect(() => {
    ref.current?.querySelector('button')?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  function onKey(e: React.KeyboardEvent) {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'Tab') {
      const b = [...ref.current!.querySelectorAll('button')];
      const f = b.indexOf(document.activeElement as HTMLButtonElement);
      e.preventDefault();
      b[(f + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
    }
  }

  // Portal to <body>: the page's fade-in animation would otherwise trap position: fixed under the nav.
  return createPortal(
    <div ref={ref} className={styles.viewer} role="dialog" aria-modal="true" aria-label={caption(item) || item.alt} onKeyDown={onKey}>
      <button className={styles.close} onClick={onClose} aria-label="Close">×</button>
      <div className={styles.stage} onClick={e => e.target === e.currentTarget && onClose()}>
        {item.type === 'video'
          ? <video key={item.src} src={item.src} controls autoPlay playsInline />
          : <Image key={item.src} src={item.src} alt={caption(item) || item.alt} width={item.w} height={item.h} sizes="90vw" />}
      </div>
      <button className={styles.prev} onClick={() => go(-1)} aria-label="Previous">←</button>
      <button className={styles.next} onClick={() => go(1)} aria-label="Next">→</button>
      <div className={styles.bar}><span>{caption(item)}</span><span>{index + 1} / {items.length}</span></div>
    </div>,
    document.body,
  );
}

export default function PhotosPage() {
  const [active, setActive] = useState('dragonboat');
  const [open, setOpen] = useState<number | null>(null);
  const lastTile = useRef<HTMLElement | null>(null);

  // The tab lives in the URL (#travel), so back, refresh and shared links all land on it.
  useEffect(() => {
    const read = () => { const h = location.hash.slice(1); setActive(allPhotos[h] && categories.some(c => c.key === h) ? h : 'dragonboat'); setOpen(null); };
    read();
    addEventListener('hashchange', read);
    return () => removeEventListener('hashchange', read);
  }, []);

  const photos = allPhotos[active] ?? [];
  const gridClass = active === 'dragonboat' ? styles.grid : `${styles.grid} ${styles.gridTight}`;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Photos</h1>

      <nav className={styles.subNav} aria-label="Photo categories">
        {categories.map(({ label, key }) => (
          <a key={key} href={`#${key}`} className={styles.subNavLink} aria-current={active === key ? 'page' : undefined}>
            {label}<span>{allPhotos[key].length}</span>
          </a>
        ))}
      </nav>

      <div className={gridClass}>
        {photos.map((item, i) => (
          <Tile key={item.src} item={item} priority={i < 8} onOpen={() => { lastTile.current = document.activeElement as HTMLElement; setOpen(i); }} />
        ))}
      </div>

      {open !== null && (
        <Viewer items={photos} index={open} setIndex={setOpen} onClose={() => { setOpen(null); lastTile.current?.focus(); }} />
      )}

      <footer className={styles.footer}>
        <p>&copy; {new Date().getFullYear()} Anne Zeng. All rights reserved.</p>
      </footer>
    </div>
  );
}
