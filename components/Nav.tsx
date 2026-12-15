'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import styles from './Nav.module.css';

const links = [
  { href: '/work', label: 'Work' },
  { href: '/data', label: 'Data' },
  { href: '/photos', label: 'Photos' },
  { href: '/video', label: 'Video' },
  { href: '/about', label: 'About' },
];

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <nav className={styles.nav}>
        <Link href="/" className={styles.name}>Anne Zeng</Link>

        <ul className={styles.links}>
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className={styles.link + (pathname.startsWith(href) ? ' ' + styles.active : '')}>
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <button
          className={styles.menuToggle}
          onClick={() => setOpen(o => !o)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <div className={styles.hamburger + (open ? ' ' + styles.hamburgerOpen : '')}>
            <span />
            <span />
            <span />
          </div>
        </button>
      </nav>

      <div className={styles.mobileMenu + (open ? ' ' + styles.mobileMenuOpen : '')}>
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={styles.mobileLink + (pathname.startsWith(href) ? ' ' + styles.mobileLinkActive : '')}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
      </div>
    </>
  );
}
