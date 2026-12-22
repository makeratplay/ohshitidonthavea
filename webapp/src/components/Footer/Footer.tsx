import { useState } from 'react';
import { Dialog } from '../Dialog/Dialog';
import { apiMode } from '../../services/config';

export function Footer() {
  const [panel, setPanel] = useState<'guidelines' | 'privacy' | 'fan' | null>(null);

  return (
    <footer className="footer">
      <p className="footer-kicker">Built by someone who should have been looking for a 10mm socket.</p>
      <a className="footer-logo" href="https://makeratplay.com" aria-label="Maker at Play">
        <img src="/assets/maker-at-play-logo.png" alt="Maker at Play" width="280" height="72" />
      </a>
      <p>The missing tool was a website. Apparently.</p>
      <p className="footer-links">
        <button type="button" className="text-button" onClick={() => setPanel('guidelines')}>Community guidelines</button>
        <button type="button" className="text-button" onClick={() => setPanel('privacy')}>Privacy</button>
        <button type="button" className="text-button" onClick={() => setPanel('fan')}>Unofficial fan-project disclaimer</button>
      </p>
      <p className="footer-quiet">
        <a href="/admin">Moderator desk</a>
        {apiMode() === 'mock' ? <span> · Sample board, saved in this browser</span> : null}
      </p>
      {panel === 'guidelines' ? (
        <Dialog titleId="guidelines-title" title="Community guidelines" onClose={() => setPanel(null)}>
          <p>Keep it funny. Keep it respectful.</p>
          <p>Notes are short on purpose. Leave links, email addresses, and phone numbers off the wall.</p>
        </Dialog>
      ) : null}
      {panel === 'privacy' ? (
        <Dialog titleId="privacy-title" title="Privacy" onClose={() => setPanel(null)}>
          <p>You do not need an account, email address, or profile to pin a note.</p>
          <p>The visit count is an approximate tally of website visits. The site uses a privacy-preserving fingerprint to limit spam, duplicate notes, and repeat reactions. Raw IP addresses are not stored.</p>
        </Dialog>
      ) : null}
      {panel === 'fan' ? (
        <Dialog titleId="fan-title" title="Unofficial fan-created project" onClose={() => setPanel(null)}>
          <p>This website is an unofficial fan-created project inspired by a disclaimer in an Acme Supply Co. video.</p>
          <p>Acme Supply Co. did not create, endorse, or operate this website.</p>
          <p>
            Acme Supply Co. on YouTube:{' '}
            <a href="https://www.youtube.com/@acmesupplyco./videos" rel="noreferrer">
              youtube.com/@acmesupplyco
            </a>
          </p>
        </Dialog>
      ) : null}
    </footer>
  );
}
