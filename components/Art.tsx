'use client';
import { useEffect, useState } from 'react';
import { brand } from '@/lib/brand';

// The welcome photos fade into each other for two rounds, then rest on the first one.
export function Intro() {
  const n = brand.intro.length;
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (n < 2 || step >= n * 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => setStep(step + 1), 5000);
    return () => clearTimeout(timer);
  }, [n, step]);
  if (!n) return <Lights />;
  return <>{brand.intro.map((src, i) => <img key={src} src={src} alt="" className={i === step % n ? 'on' : ''} />)}</>;
}

// Drawn lights, for when there are no photos.
const at = (n: number) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const rows = [[40, 70, 15, 1], [95, 95, 13, 1.25], [10, 40, 17, 0.8]];
export function Lights() {
  return <svg className="art" viewBox="0 0 390 420" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <defs><radialGradient id="glow"><stop offset="0" stopColor="#F6C76A" stopOpacity=".5" /><stop offset="1" stopColor="#F6C76A" stopOpacity="0" /></radialGradient>
      <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1A130B" /><stop offset=".6" stopColor="#2A1D10" /><stop offset="1" stopColor="#120E0A" /></linearGradient></defs>
    <rect width="390" height="420" fill="url(#night)" />
    <ellipse cx="195" cy="300" rx="230" ry="130" fill="url(#glow)" />
    <g fill="#0F0B07">{[30, 195, 360].map((x) => <path key={x} d={`M${x - 88} 420V285a70 78 0 0 1 140 0v135h36V205H${x - 88 - 36}v215z`} opacity=".62" />)}</g>
    {rows.map(([y, sag, n, r], k) => <g key={k}><path d={`M-10 ${y}Q195 ${y + sag * 2} 400 ${y}`} fill="none" stroke="#4A3820" />
      {Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n, x = -10 + 410 * u, cy = y + 4 * u * (1 - u) * sag + 4; return <g key={i}><circle cx={x.toFixed(1)} cy={cy.toFixed(1)} r={16 * r} fill="url(#glow)" /><circle cx={x.toFixed(1)} cy={cy.toFixed(1)} r={2.4 * r} fill="#FFE6AE" /></g>; })}</g>)}
    {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={(at(i) * 390).toFixed(1)} cy={(250 + at(i + 50) * 130).toFixed(1)} r={(3 + at(i + 9) * 9).toFixed(1)} fill="#F2B24C" opacity={(0.08 + at(i + 20) * 0.2).toFixed(2)} />)}
  </svg>;
}
