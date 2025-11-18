import React, { useEffect, useRef, useState } from 'react';
import './FeatureSlider.css';

export default function FeatureSlider({ items = [] , autoPlay = true, interval = 3000 }) {
  const ctrRef = useRef(null);
  const timerRef = useRef(null);
  const [perView, setPerView] = useState(3);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    function calc() {
      const w = window.innerWidth;
      if (w < 768) setPerView(1);
      else if (w < 992) setPerView(2);
      else setPerView(3);
    }
    calc();
    window.addEventListener('resize', calc);
    return () => window.removeEventListener('resize', calc);
  }, []);

  useEffect(() => {
    if (!autoPlay) return;
    function start() {
      stop();
      timerRef.current = setInterval(() => {
        if (isPaused) return;
        const el = ctrRef.current;
        if (!el) return;
        // page width: show exactly `perView` slides per viewport
        const pageWidth = el.clientWidth;
        // target next page
        const next = Math.min(el.scrollLeft + pageWidth, el.scrollWidth - pageWidth);
        if (el.scrollLeft >= el.scrollWidth - pageWidth - 2) {
          // loop back to start
          el.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          el.scrollTo({ left: next, behavior: 'smooth' });
        }
      }, interval);
    }
    function stop() { if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; } }
    start();
    return () => stop();
  }, [autoPlay, interval, isPaused, perView]);

  // pause on hover or focus
  useEffect(() => {
    const el = ctrRef.current;
    if (!el) return;
    function onEnter() { setIsPaused(true); }
    function onLeave() { setIsPaused(false); }
    el.addEventListener('mouseenter', onEnter);
    el.addEventListener('mouseleave', onLeave);
    el.addEventListener('focusin', onEnter);
    el.addEventListener('focusout', onLeave);
    return () => {
      el.removeEventListener('mouseenter', onEnter);
      el.removeEventListener('mouseleave', onLeave);
      el.removeEventListener('focusin', onEnter);
      el.removeEventListener('focusout', onLeave);
    };
  }, []);

  return (
    <div className="feature-slider-wrap">
      <div
        ref={ctrRef}
        className="feature-slider"
        tabIndex={0}
        aria-label="Feature carousel"
      >
        {items.map((it, idx) => (
          <div key={idx} className="feature-slide card bg-light">
            <div className="card-body">
              <h4 className="card-title">{it.title}</h4>
              <p className="card-text opacity-75">{it.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
