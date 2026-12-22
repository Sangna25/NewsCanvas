import { useEffect, useRef } from "react";

export function HomePigment() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = layer.current;
    const parent = element?.closest<HTMLElement>(".reader");

    if (!element || !parent) return;

    const paint = element;
    const reader = parent;

    const enabled = matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );

    let frame = 0;
    let timer = 0;
    let x = 0;
    let y = 0;

    function hide() {
      paint.removeAttribute("data-wet");
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;

      x = event.clientX;
      y = event.clientY;

      if (frame) return;

      frame = requestAnimationFrame(() => {
        paint.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;

        paint.setAttribute("data-wet", "");

        window.clearTimeout(timer);
        timer = window.setTimeout(hide, 150);

        frame = 0;
      });
    }

    function stop() {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      frame = 0;
      hide();
    }

    function sync() {
      reader.removeEventListener("pointermove", move);
      stop();

      if (enabled.matches && !document.hidden) {
        reader.addEventListener("pointermove", move, {
          passive: true,
        });
      }
    }

    sync();

    reader.addEventListener("pointerleave", stop);
    enabled.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);

    return () => {
      reader.removeEventListener("pointermove", move);
      reader.removeEventListener("pointerleave", stop);
      enabled.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      stop();
    };
  }, []);

  return <div ref={layer} className="home-pigment" aria-hidden="true" />;
}
