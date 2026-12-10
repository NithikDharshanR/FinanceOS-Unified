// Minimal inline SVG icon set
export const Icon = ({ name, size = 16, className = '' }) => {
  const icons = {
    overview: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="9" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="9" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    ),
    copilot: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M5 8h6M8 5v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    bell: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <path d="M8 2a4 4 0 0 1 4 4v2l1.5 2.5h-11L4 8V6a4 4 0 0 1 4-4Z" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M6.5 12.5a1.5 1.5 0 0 0 3 0" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    ),
    twin: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <circle cx="5" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.5"/>
        <circle cx="11" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    ),
    history: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <rect x="2" y="3" width="12" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M5 7h6M5 10h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
      </svg>
    ),
    help: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M6.5 6a1.5 1.5 0 0 1 3 0c0 1-1.5 1.5-1.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        <circle cx="8" cy="11.5" r="0.75" fill="currentColor"/>
      </svg>
    ),
    mic: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <rect x="5.5" y="1" width="5" height="8" rx="2.5" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M3 8a5 5 0 0 0 10 0M8 13v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    send: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <path d="M14 2L7 9M14 2L9 14l-2-5-5-2 12-5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    arrowRight: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    arrowUpRight: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <path d="M4 12L12 4M12 4H6M12 4v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    chevronRight: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <path d="M6 12l4-4-4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    chevronDown: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    arrowDown: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <path d="M8 3v10M4 9l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    arrowUp: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <path d="M8 13V3M4 7l4-4 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    check: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <path d="M3 8l4 4 6-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    x: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    edit: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <path d="M11 2l3 3-9 9H2v-3L11 2Z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    download: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <path d="M8 2v8M5 7l3 3 3-3M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    search: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    chart: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <path d="M2 12l4-4 3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    shield: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <path d="M8 1.5L2 4v4c0 3.5 2.5 5.8 6 7 3.5-1.2 6-3.5 6-7V4L8 1.5Z" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    ),
    book: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <path d="M3 2h8a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3V2Z" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M8 2v12M6 5h1M6 8h1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
      </svg>
    ),
    mail: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <rect x="1.5" y="3.5" width="13" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M1.5 5l6.5 4.5L14.5 5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
      </svg>
    ),
    video: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <rect x="1" y="4" width="10" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M11 7l4-2v6l-4-2V7Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      </svg>
    ),
    info: (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className}>
        <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M8 7v5M8 5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
  };
  return icons[name] || null;
};
