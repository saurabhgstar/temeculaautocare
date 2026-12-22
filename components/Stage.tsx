'use client';
import dynamic from 'next/dynamic';
import { Component, useEffect, useRef, useState, type ReactNode } from 'react';

const CornerScene = dynamic(() => import('./CornerScene'), { ssr: false });

/** If a device cannot run WebGL, the page simply shows without the 3D part. */
class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

/** Waits until the page itself has loaded, so the 3D part never slows down the text and buttons. */
function useIdle() {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    let t = 0;
    const go = () => { t = window.setTimeout(() => setIdle(true), 150); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
    return () => { clearTimeout(t); window.removeEventListener('load', go); };
  }, []);
  return idle;
}

/** True when there is room to show text beside the model. Must match the media query in site.css. */
const SIDE = '(min-width: 860px) and (min-height: 481px) and (prefers-reduced-motion: no-preference)';

export function Stage({ hero, steps }: { hero: ReactNode; steps: { title: string; text: string }[] }) {
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [step, setStep] = useState(0);
  const [side, setSide] = useState(true);
  const count = steps.length;
  const idle = useIdle();

  useEffect(() => {
    const mq = window.matchMedia(SIDE);
    const read = () => {
      const t = track.current!.getBoundingClientRect();
      const travel = t.height - pin.current!.offsetHeight;
      const top = parseFloat(getComputedStyle(pin.current!).top) || 0;
      const p = travel > 1 ? Math.min(1, Math.max(0, (top - t.top) / travel)) * count : 0;
      // The scene has five key positions; spread them over however many steps the dashboard has.
      progress.current = (p / count) * 4;
      setStep(Math.min(count, Math.round(p)));
      setSide(mq.matches);
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    return () => { window.removeEventListener('scroll', read); window.removeEventListener('resize', read); };
  }, [count]);

  // Beside the model, the hero takes the first position. Below it, the first step does.
  const shown = side ? step : Math.max(1, step);
  const away = side && step !== 0;
  return (
    <section className="stage" style={{ '--steps': count + 1 } as React.CSSProperties} aria-label="Introduction and how we work">
      <div className="stage-hero" data-away={away || undefined} inert={away}><div className="wrap"><div>{hero}</div></div></div>
      <div ref={track} className="stage-track">
        <div ref={pin} className="stage-pin">
          <div className="stage-model">{idle && <Quiet><CornerScene progress={progress} labels={step === 1} layout={side ? 'side' : 'center'} /></Quiet>}</div>
          <div className="wrap stage-steps">
            <h2 className="sr-only">How we work</h2>
            {steps.map((s, i) => (
              <div key={i} className="stage-step" data-on={shown === i + 1 || undefined}>
                <p className="step-count">Step {i + 1} of {count}</p>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const PRESET: Record<string, number> = { brakes: 1.55, suspension: 1, full: 0 };

export function ScenePanel({ name }: { name: string }) {
  const progress = useRef(PRESET[name] ?? 0);
  const idle = useIdle();
  return <div className="scene-panel">{idle && <Quiet><CornerScene progress={progress} layout="panel" labels={name !== 'full'} /></Quiet>}</div>;
}
