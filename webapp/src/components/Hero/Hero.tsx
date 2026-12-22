export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <p className="eyebrow">A public wall for the shop, the trailer, and the kitchen table</p>
      <h1 id="hero-title">
        <span>Oh shit,</span>
        <span>I don&apos;t have a</span>
        <span className="blank">____________.</span>
      </h1>
      <p className="lede">
        Pin the thing you just realized is missing. A clamp, a spare, a plan that survived the drive.
        Someone else is missing it too.
      </p>
      <a className="button" href="#pin">Pin what you don&apos;t have</a>
    </section>
  );
}
