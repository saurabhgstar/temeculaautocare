/** The sight ring from the logo. It is the site's recurring shape: hero, page openings and step scale. */
export function Sight({ className = '' }: { className?: string }) {
  return (
    <svg className={`sight ${className}`} viewBox="0 0 200 200" aria-hidden="true">
      <g className="sight-ring" fill="none" stroke="currentColor">
        <circle cx="100" cy="100" r="78" strokeWidth="6" pathLength="400" strokeDasharray="84 16" strokeDashoffset="-8" />
        <circle cx="100" cy="100" r="58" strokeWidth="1.8" pathLength="400" strokeDasharray="60 40" strokeDashoffset="20" />
      </g>
      <path className="sight-ticks" d="M100 2v44M100 154v44M2 100h44M154 100h44" stroke="currentColor" strokeWidth="5" />
      <path className="sight-cross" d="M100 88v24M88 100h24" stroke="var(--red-lit)" strokeWidth="4" />
    </svg>
  );
}
