export function MakerAtPlayLink({ className = 'footer-logo' }: { className?: string }) {
  return (
    <a className={className} href="https://makeratplay.com" aria-label="Maker at Play">
      <img src="/assets/maker-at-play-logo.png" alt="Maker at Play" width="280" height="72" />
    </a>
  );
}
