import { useEffect, useRef } from 'react';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const dot = dotRef.current, ring = ringRef.current;
    if (!dot || !ring) return;

    let mx = -100, my = -100, rx = -100, ry = -100;
    const handle = (e) => { mx = e.clientX; my = e.clientY; };
    const enter = (e) => {
      const t = e.target.closest('a,button,[role="button"],input,textarea,select');
      if (t) { ring.style.width = '60px'; ring.style.height = '60px'; ring.style.borderColor = '#C9A84C'; dot.style.opacity = '0.4'; }
    };
    const leave = () => { ring.style.width = '36px'; ring.style.height = '36px'; dot.style.opacity = '1'; };
    document.addEventListener('mousemove', handle);
    document.addEventListener('mouseover', enter);
    document.addEventListener('mouseout', leave);

    let raf;
    const tick = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('mousemove', handle);
      document.removeEventListener('mouseover', enter);
      document.removeEventListener('mouseout', leave);
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="uc-cursor-trail" />
      <div ref={dotRef} className="uc-cursor" />
    </>
  );
}
