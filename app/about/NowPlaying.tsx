'use client';
import { useEffect, useState } from 'react';

type Track = { artist: string; name: string; live: boolean };

// Latest Last.fm scrobble. Falls back to plain text if the API doesn't answer.
export default function NowPlaying({ className }: { className?: string }) {
  const [track, setTrack] = useState<Track | null>(null);

  useEffect(() => {
    fetch('/api/lastfm?method=user.getrecenttracks&limit=1')
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        const t = d?.recenttracks?.track?.[0];
        if (t) setTrack({ artist: t.artist['#text'], name: t.name, live: t['@attr']?.nowplaying === 'true' });
      })
      .catch(() => {});
  }, []);

  if (!track) return <span>Whatever Last.fm says</span>;
  return <span className={track.live ? className : undefined}>{track.artist} · {track.name}</span>;
}
