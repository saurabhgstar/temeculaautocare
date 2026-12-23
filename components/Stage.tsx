'use client';
import dynamic from 'next/dynamic';
import { Component, useEffect, useRef, useState, type ReactNode } from 'react';

const CornerScene = dynamic(() => import('./CornerScene'), { ssr: false });

/** If a device cannot run WebGL, the photo given as "fallback" is shown instead. */
class Quiet extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback ?? null : this.props.children; }
}

const canDraw = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };

/** Starts the 3D part only when it is about to be seen, so it never slows down the opening of the page. */
function useNear<T extends Element>() {
  const ref = useRef<T>(null);
  const [near, setNear] = useState<false | 'yes' | 'no-3d'>(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(canDraw() ? 'yes' : 'no-3d'); io.disconnect(); } }, { rootMargin: '700px 0px' });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return [ref, near] as const;
}

/** True when there is room to show text beside the model. Must match the media query in site.css. */
const SIDE = '(min-width: 860px) and (min-height: 481px) and (prefers-reduced-motion: no-preference)';
const Still = () => <img className="stage-still" src="/photos/brakes.webp" alt="" />;

export function Stage({ heading, steps }: { heading: string; steps: { title: string; text: string }[] }) {
  const [track, near] = useNear<HTMLElement>();
  const pin = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [step, setStep] = useState(1);
  const [side, setSide] = useState(true);
  const [apart, setApart] = useState(false);
  const count = steps.length;

  useEffect(() => {
    const mq = window.matchMedia(SIDE);
    const read = () => {
      const t = track.current!.getBoundingClientRect();
      const travel = t.height - pin.current!.offsetHeight;
      const top = parseFloat(getComputedStyle(pin.current!).top) || 0;
      const raw = travel > 1 ? Math.min(1, Math.max(0, (top - t.top) / travel)) : 0.25;
      // The scene has five key positions: whole, taken apart, and three stages of going back together.
      progress.current = raw * 4;
      pin.current!.style.setProperty('--p', String(raw));
      setStep(Math.min(count, Math.floor(raw * count * 0.999) + 1));
      setSide(mq.matches);
      setApart(raw > 0.13 && raw < 0.4);
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    return () => { window.removeEventListener('scroll', read); window.removeEventListener('resize', read); };
  }, [count, track]);

  return (
    <section ref={track} className="stage" style={{ '--steps': count } as React.CSSProperties} aria-labelledby="stage-h">
      <div ref={pin} className="stage-pin">
        <div className="stage-model">
          {near === 'yes' && <Quiet fallback={<Still />}><CornerScene progress={progress} labels={apart} layout={side ? 'side' : 'center'} /></Quiet>}
          {near === 'no-3d' && <Still />}
        </div>
        <div className="wrap stage-text">
          <h2 id="stage-h">{heading}</h2>
          <ol className="stage-steps">
            {steps.map((s, i) => <li key={i} data-on={step === i + 1 || undefined}><h3>{s.title}</h3><p>{s.text}</p></li>)}
          </ol>
        </div>
        <div className="stage-scale" aria-hidden="true" />
      </div>
    </section>
  );
}

const PRESET: Record<string, number> = { brakes: 1.55, suspension: 1, full: 0 };

export function ScenePanel({ name }: { name: string }) {
  const [ref, near] = useNear<HTMLDivElement>();
  const progress = useRef(PRESET[name] ?? 0);
  return <div ref={ref} className="scene-panel" hidden={near === 'no-3d'}>{near === 'yes' && <Quiet><CornerScene progress={progress} layout="panel" labels={name !== 'full'} /></Quiet>}</div>;
}
