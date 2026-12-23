'use client';
// The hero photo with the logo's sight moving over it. It locks on to parts of the car and shows the matching service.
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Sight } from './Sight';
import { Photo } from './Photo';

export type Spot = { name: string; price: string; href: string; x: string | number; y: string | number };

export function Scope({ image, alt, spots }: { image: string; alt: string; spots: Spot[] }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const sight = useRef<HTMLDivElement>(null);
  const [locked, setLocked] = useState(0);
  const [aiming, setAiming] = useState(false);
  const goal = useRef({ x: 0, y: 0 });
  const auto = useRef(true);
  const count = spots.length;

  const place = useCallback((i: number) => {
    const f = frame.current!;
    const s = spots[i];
    // The photo is centred with CSS translate, which offsetLeft and offsetTop leave out.
    return { x: f.offsetLeft + f.offsetWidth * (Number(s.x) / 100 - 0.5), y: f.offsetTop + f.offsetHeight * (Number(s.y) / 100 - 0.5) };
  }, [spots]);
  const lock = useCallback((i: number) => { goal.current = place(i); setLocked(i); setAiming(false); }, [place]);

  useEffect(() => {
    if (!count) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const img = frame.current!.querySelector('img')!;
    const size = () => {
      if (img.naturalWidth) frame.current!.style.setProperty('--ar', String(img.naturalWidth / img.naturalHeight));
      goal.current = place(lockedNow);
    };
    let lockedNow = 0;
    const at = { ...place(0) };
    const speed = { x: 0, y: 0 };
    let raf = 0;
    let visible = true;
    let last = performance.now();
    const step = (t: number) => {
      const dt = Math.min(0.032, (t - last) / 1000);
      last = t;
      // A damped spring: quick to follow, with a small settle when it locks on.
      for (const k of ['x', 'y'] as const) {
        speed[k] += ((goal.current[k] - at[k]) * 90 - speed[k] * 15) * dt;
        at[k] = still ? goal.current[k] : at[k] + speed[k] * dt;
      }
      sight.current!.style.transform = `translate(${at.x}px, ${at.y}px)`;
      raf = visible ? requestAnimationFrame(step) : 0;
    };
    raf = requestAnimationFrame(step);
    img.addEventListener('load', size);
    window.addEventListener('resize', size);
    size();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(step); }
    });
    io.observe(box.current!);
    // Tours the parts twice, then rests on the first one.
    let n = 0;
    const timer = still ? 0 : window.setInterval(() => {
      if (!auto.current || !visible) return;
      if (++n > count * 2) return clearInterval(timer);
      lockedNow = n % count;
      lock(lockedNow);
    }, 3200);
    return () => { cancelAnimationFrame(raf); clearInterval(timer); io.disconnect(); window.removeEventListener('resize', size); img.removeEventListener('load', size); };
  }, [count, lock, place]);

  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !count) return;
    auto.current = false;
    if ((e.target as Element).closest('.scope-card')) return;
    const r = box.current!.getBoundingClientRect();
    const p = { x: e.clientX - r.left, y: e.clientY - r.top };
    let best = -1;
    let dist = 110;
    spots.forEach((_, i) => { const q = place(i); const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < dist) { dist = d; best = i; } });
    if (best >= 0) { if (best !== locked || aiming) lock(best); }
    else { goal.current = p; if (!aiming) setAiming(true); }
  };
  const s = spots[locked];
  return (
    <div ref={box} className="scope" onPointerMove={move} onPointerLeave={() => count && lock(locked)}>
      <div ref={frame} className="scope-frame">
        <Photo src={image} alt={alt} eager sizes="(max-width: 859px) 130vw, 64vw" />
        {spots.map((p, i) => (
          <button key={i} type="button" className="scope-spot" style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-pressed={i === locked && !aiming}
            aria-label={`Show ${p.name}`} onClick={() => { auto.current = false; lock(i); }} />
        ))}
      </div>
      {s && (
        <div ref={sight} className="scope-sight" data-locked={!aiming || undefined}>
          <Sight />
          <Link key={locked} href={s.href || '/contacts/'} className="scope-card" data-flip={Number(s.x) > 58 || undefined} tabIndex={aiming ? -1 : 0}>
            <span>{s.name}</span><b>{s.price}</b>
          </Link>
        </div>
      )}
    </div>
  );
}
