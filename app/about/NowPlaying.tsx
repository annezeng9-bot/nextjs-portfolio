'use client';
import { useEffect, useState } from 'react';

type Track = { artist: string; name: string; live: boolean };
const API = 'https://api.listenbrainz.org/1/user/namanbarawa';
const pick = (l?: { track_metadata: { artist_name: string; track_name: string } }) =>
  l && { artist: l.track_metadata.artist_name, name: l.track_metadata.track_name };

// What's playing now, else the last thing played (ListenBrainz, straight from the browser).
export function useNowPlaying() {
  const [track, setTrack] = useState<Track | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    (async () => {
      const now = pick((await (await fetch(`${API}/playing-now`)).json()).payload.listens[0]);
      if (now) return setTrack({ ...now, live: true });
      const last = pick((await (await fetch(`${API}/listens?count=1`)).json()).payload.listens[0]);
      if (last) setTrack({ ...last, live: false });
    })().catch(() => setFailed(true));
  }, []);
  return { track, failed };
}

export default function NowPlaying({ className }: { className?: string }) {
  const { track } = useNowPlaying();
  if (!track) return <span>Whatever ListenBrainz says</span>;
  return <span className={track.live ? className : undefined}>{track.name} · {track.artist}</span>;
}
