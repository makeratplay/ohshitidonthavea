import { apiMode } from '../../services/config';

export function Footer() {
  return (
    <footer className="footer">
      <p>Oh shit, I don&apos;t have a… · a Maker at Play wall</p>
      <p>
        <a href="/admin">Moderator desk</a>
        {apiMode() === 'mock' ? <span> · sample board, saved in this browser</span> : null}
      </p>
    </footer>
  );
}
