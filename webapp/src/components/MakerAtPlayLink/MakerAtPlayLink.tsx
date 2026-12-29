export function MakerAtPlayLink({ className = 'maker-brand' }: { className?: string }) {
  return (
    <div className={className}>
      <a className="maker-logo-link" href="https://makeratplay.com" aria-label="Maker at Play">
        <img src="/assets/maker-at-play-logo.png" alt="Maker at Play" width="280" height="72" />
      </a>
      <a className="maker-url" href="https://makeratplay.com">
        makeratplay.com
      </a>
    </div>
  );
}
