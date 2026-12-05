export function Icon({ name, className = '' }: { name: 'plus' | 'close' | 'pause' | 'play' | 'copy' | 'expand' | 'shuffle' | 'pencil'; className?: string }) {
  const paths = {
    plus: <path d="M12 5v14M5 12h14" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    pause: <><path d="M9 5v14M15 5v14" /></>,
    play: <path d="m9 5 10 7-10 7Z" />,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M15 8V4H4v11h4" /></>,
    expand: <path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5" />,
    shuffle: <><path d="M3 6h3c5 0 7 12 12 12h3M3 18h3c2 0 4-3 6-6s4-6 6-6h3M18 3l3 3-3 3m0 6 3 3-3 3" /></>,
    pencil: <><path d="m4 16-1 5 5-1L20 8l-4-4Z" /><path d="m13 7 4 4" /></>,
  };
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
