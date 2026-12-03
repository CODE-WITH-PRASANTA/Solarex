import React, { useEffect, useRef } from "react";
import "./OurteamTwo.css";

const ITEMS = ["YOUR OWN POWER", "REAP THE RETURNS"];
const SPEED = 60; // pixels per second (lower = slower)

const MarqueeGroup = React.forwardRef(({ ariaHidden = false }, ref) => (
  <div className="ourteam-two__group" aria-hidden={ariaHidden} ref={ref}>
    {[...Array(3)].map((_, i) => (
      <React.Fragment key={i}>
        {ITEMS.map((text) => (
          <React.Fragment key={text}>
            <span className="ourteam-two__text">{text}</span>
            <span className="ourteam-two__slash">/</span>
          </React.Fragment>
        ))}
      </React.Fragment>
    ))}
  </div>
));

const OurteamTwo = () => {
  const trackRef = useRef(null);
  const groupRef = useRef(null);

  useEffect(() => {
    let rafId;
    let last = performance.now();
    let offset = 0;

    const tick = (now) => {
      const delta = (now - last) / 1000; // seconds since last frame
      last = now;

      const groupWidth = groupRef.current?.offsetWidth || 0; // re-measured, so resize-safe
      offset -= SPEED * delta; // moves right to left

      if (groupWidth && Math.abs(offset) >= groupWidth) {
        offset += groupWidth; // seamless reset
      }

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${offset}px, 0, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId); // cleanup on unmount
  }, []);

  return (
    <section className="ourteam-two">
      <div className="ourteam-two__track" ref={trackRef}>
        <MarqueeGroup ref={groupRef} />
        <MarqueeGroup ariaHidden />
      </div>
    </section>
  );
};

export default OurteamTwo;