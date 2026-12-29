import { Dialog } from '../Dialog/Dialog';
import { MakerAtPlayLink } from '../MakerAtPlayLink/MakerAtPlayLink';

export function OriginStory({ onClose }: { onClose: () => void }) {
  return (
    <Dialog titleId="origin-title" title="Why does this website exist?" onClose={onClose} fullscreen tone="dark">
      <div className="origin-copy">
        <p>I was watching an Acme Supply Co. video when I decided to pause and actually read the disclaimer.</p>
        <p>Buried in the fine print was a website address: ohshitidonthavea.com.</p>
        <p>Naturally, I typed it into my browser. Nothing happened.</p>
        <p>Then I discovered that nobody had registered the domain.</p>
        <p>So I did.</p>
        <p>
          Rather than let a perfectly good domain name go to waste, I decided to create a place where makers,
          DIYers, and people with questionable project management skills could share the things they&apos;re
          inevitably missing.
        </p>
        <p>Enjoy the wall. Leave a note. Get back to your project.</p>
        <p className="origin-signoff">
          Michael
          <br />
          Maker at Play
        </p>
        <p>This website is an unofficial fan-created project inspired by a disclaimer in an Acme Supply Co. video.</p>
        <p>Acme Supply Co. did not create, endorse, or operate this website.</p>
        <p>
          Acme Supply Co. on YouTube:{' '}
          <a href="https://www.youtube.com/@acmesupplyco./videos" rel="noreferrer">
            youtube.com/@acmesupplyco
          </a>
        </p>
        <MakerAtPlayLink className="maker-brand origin-logo" />
      </div>
    </Dialog>
  );
}
