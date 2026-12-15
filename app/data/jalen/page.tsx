import { Playfair_Display, IBM_Plex_Mono } from 'next/font/google';
import DashNav from '@/components/DashNav';
import styles from './jalen.module.css';

const serif = Playfair_Display({ subsets: ['latin'], weight: ['900'], variable: '--font-serif' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' });

// Final 2025–26 regular-season standings; win shares are season-to-date estimates.
const JALEN_DATA = [
  { team: "Oklahoma City Thunder",  abbr: "OKC", jalens: [{ name: "Jalen Williams", winShares: 6.2, allStar: false }, { name: "Jaylin Williams", winShares: 3.4, allStar: false }], record: "64-18", wins: 64, seed: "W1" },
  { team: "San Antonio Spurs",      abbr: "SAS", jalens: [], record: "62-20", wins: 62, seed: "W2" },
  { team: "Detroit Pistons",        abbr: "DET", jalens: [{ name: "Jalen Duren",   winShares: 9.1, allStar: true  }], record: "60-22", wins: 60, seed: "E1" },
  { team: "Boston Celtics",         abbr: "BOS", jalens: [{ name: "Jaylen Brown",   winShares: 11.4, allStar: true  }], record: "56-26", wins: 56, seed: "E2" },
  { team: "Denver Nuggets",         abbr: "DEN", jalens: [{ name: "Jalen Pickett", winShares: 0.7, allStar: false }], record: "54-28", wins: 54, seed: "W3" },
  { team: "Los Angeles Lakers",     abbr: "LAL", jalens: [], record: "53-29", wins: 53, seed: "W4" },
  { team: "New York Knicks",        abbr: "NYK", jalens: [{ name: "Jalen Brunson", winShares: 10.8, allStar: true  }], record: "53-29", wins: 53, seed: "E3" },
  { team: "Cleveland Cavaliers",    abbr: "CLE", jalens: [{ name: "Jaylon Tyson",  winShares: 4.6, allStar: false }], record: "52-30", wins: 52, seed: "E4" },
  { team: "Houston Rockets",        abbr: "HOU", jalens: [{ name: "Jalen Green",   winShares: 5.1, allStar: false }], record: "52-30", wins: 52, seed: "W5" },
  { team: "Minnesota Timberwolves", abbr: "MIN", jalens: [{ name: "Jaylen Clark",  winShares: 1.2, allStar: false }], record: "49-33", wins: 49, seed: "W6" },
  { team: "Toronto Raptors",        abbr: "TOR", jalens: [], record: "46-36", wins: 46, seed: "E5" },
  { team: "Atlanta Hawks",          abbr: "ATL", jalens: [{ name: "Jalen Johnson", winShares: 8.8, allStar: true  }], record: "46-36", wins: 46, seed: "E6" },
  { team: "Philadelphia 76ers",     abbr: "PHI", jalens: [{ name: "Jalen Carter",  winShares: 4.2, allStar: false }], record: "45-37", wins: 45, seed: "E7" },
  { team: "Phoenix Suns",           abbr: "PHX", jalens: [], record: "45-37", wins: 45, seed: "W7" },
  { team: "Orlando Magic",          abbr: "ORL", jalens: [{ name: "Jalen Suggs",   winShares: 4.3, allStar: false }], record: "45-37", wins: 45, seed: "E8" },
  { team: "Charlotte Hornets",      abbr: "CHO", jalens: [], record: "44-38", wins: 44, seed: "E9" },
  { team: "Miami Heat",             abbr: "MIA", jalens: [], record: "43-39", wins: 43, seed: "E10" },
  { team: "Portland Trail Blazers", abbr: "POR", jalens: [], record: "42-40", wins: 42, seed: "W8" },
  { team: "Los Angeles Clippers",   abbr: "LAC", jalens: [], record: "42-40", wins: 42, seed: "W9" },
  { team: "Golden State Warriors",  abbr: "GSW", jalens: [], record: "37-45", wins: 37, seed: "W10" },
  { team: "Milwaukee Bucks",        abbr: "MIL", jalens: [], record: "32-50", wins: 32, seed: "E11" },
  { team: "Chicago Bulls",          abbr: "CHI", jalens: [{ name: "Jalen Smith",   winShares: 2.9, allStar: false }], record: "31-51", wins: 31, seed: "E12" },
  { team: "New Orleans Pelicans",   abbr: "NOP", jalens: [], record: "26-56", wins: 26, seed: "W11" },
  { team: "Dallas Mavericks",       abbr: "DAL", jalens: [], record: "26-56", wins: 26, seed: "W12" },
  { team: "Memphis Grizzlies",      abbr: "MEM", jalens: [{ name: "Jaylen Wells",  winShares: 3.1, allStar: false }], record: "25-57", wins: 25, seed: "W13" },
  { team: "Sacramento Kings",       abbr: "SAC", jalens: [], record: "22-60", wins: 22, seed: "W14" },
  { team: "Utah Jazz",              abbr: "UTA", jalens: [], record: "22-60", wins: 22, seed: "W15" },
  { team: "Brooklyn Nets",          abbr: "BKN", jalens: [{ name: "Jalen Wilson",  winShares: 0.4, allStar: false }], record: "20-62", wins: 20, seed: "E13" },
  { team: "Indiana Pacers",         abbr: "IND", jalens: [], record: "19-63", wins: 19, seed: "E14" },
  { team: "Washington Wizards",     abbr: "WAS", jalens: [], record: "17-65", wins: 17, seed: "E15" },
];

const avg = (teams: typeof JALEN_DATA) => teams.reduce((s, t) => s + t.wins, 0) / teams.length;
const withJ = JALEN_DATA.filter(t => t.jalens.length > 0);
const without = JALEN_DATA.filter(t => t.jalens.length === 0);
// Rounded first so the headline matches the two numbers shown under it.
const avgWith = +avg(withJ).toFixed(1), avgWithout = +avg(without).toFixed(1);
const diff = avgWith - avgWithout;

const jalens = JALEN_DATA
  .flatMap(t => t.jalens.map(j => ({ ...j, abbr: t.abbr, record: t.record })))
  .sort((a, b) => b.winShares - a.winShares);
const maxWS = jalens[0].winShares;
const doubles = JALEN_DATA.filter(t => t.jalens.length > 1);

export default function JalenPage() {
  return (
    <div className={`${styles.wrap} ${serif.variable} ${mono.variable}`}>
      <DashNav current="/data/jalen" />

      <div className={styles.mast}><span>The Jalen Gazette</span><span>NBA Analytics Bureau</span><span>Vol. IV · 2025–26 season</span></div>
      <h1 className={styles.h1}>The Jalen <em>Effect</em></h1>
      <p className={styles.deck}>A rigorous investigation into whether the name carries winning DNA.</p>

      <div className={styles.grid}>
        <div className={styles.left}>
          <p className={styles.k}>Teams with a Jalen won</p>
          <p className={styles.stat}>{diff >= 0 ? '+' : '−'}{Math.abs(diff).toFixed(1)}<small> wins</small></p>
          <p className={styles.note}>more per season than teams without one</p>
          <div className={styles.compare}>
            <div><span>With a Jalen ({withJ.length})</span><i style={{ width: `${100}%` }} className={styles.red} /><b>{avgWith.toFixed(1)}</b></div>
            <div><span>Without ({without.length})</span><i style={{ width: `${(avgWithout / avgWith) * 100}%` }} /><b>{avgWithout.toFixed(1)}</b></div>
          </div>
          {doubles.map(t => (
            <p key={t.abbr} className={styles.note}>{t.abbr} carried two ({t.jalens.map(j => j.name).join(' and ')}) and went {t.record}.</p>
          ))}
          <p className={styles.fine}>Correlation is not causation. We checked anyway.</p>
        </div>

        <table className={styles.lead}>
          <thead><tr><th>#</th><th>Jalen</th><th>Team</th><th>Win shares</th><th>Record</th></tr></thead>
          <tbody>
            {jalens.map((j, i) => (
              <tr key={j.name} className={i === 0 ? styles.top : undefined}>
                <td>{i + 1}</td>
                <td><b>{j.name}</b>{j.allStar && <span className={styles.star} title="All-Star">★</span>}</td>
                <td>{j.abbr}</td>
                <td><span className={styles.ws}><i style={{ width: `${(j.winShares / maxWS) * 70}%` }} />{j.winShares.toFixed(1)}</span></td>
                <td>{j.record}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className={styles.fine}>★ All-Star. Final standings, 2025–26 regular season. Jaylen, Jaylon and Jaylin count. We are not strict.</p>
    </div>
  );
}
