import { useEffect, useRef } from "react";

const spacing = 22;
const radius = 135;

export function PointerDots({ dark = false, className = "free-pointer-dots" }: { dark?: boolean; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const workspace = canvas?.parentElement;
    const context = canvas?.getContext("2d");
    if (!canvas || !workspace || !context) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let scale = 1;
    let frame = 0;
    let visible = false;
    let opacity = 0;
    let pointerX = 0;
    let pointerY = 0;
    let scrollPosition = 0;
    let targetScrollPosition = 0;

    function draw() {
      frame = 0;
      context!.clearRect(0, 0, width, height);
      if (reducedMotion.matches) {
        opacity = 0;
        return;
      }

      opacity += ((visible ? 1 : 0) - opacity) * 0.22;
      if (opacity < 0.015 && !visible) {
        opacity = 0;
        return;
      }

      const scrollDelta = targetScrollPosition - scrollPosition;
      const scrolling = Math.abs(scrollDelta) > 0.15;
      scrollPosition = scrolling ? scrollPosition + scrollDelta * 0.2 : targetScrollPosition;
      const scrollPhase = scrollPosition % spacing;
      const bounds = canvas!.getBoundingClientRect();
      const x = pointerX - bounds.left;
      const y = pointerY - bounds.top;
      context!.fillStyle = dark ? "#a6bdff" : "#345cff";
      for (let row = Math.floor((y + scrollPhase - radius) / spacing); row <= Math.floor((y + scrollPhase + radius) / spacing); row++) {
        for (let column = Math.max(0, Math.floor((x - radius) / spacing)); column <= Math.floor(Math.min(width, x + radius) / spacing); column++) {
          const dotX = column * spacing + spacing / 2;
          const dotY = row * spacing + spacing / 2 - scrollPhase;
          const dx = dotX - x;
          const dy = dotY - y;
          const distance = Math.hypot(dx, dy);
          if (distance >= radius) continue;
          const strength = (1 - distance / radius) ** 1.5;
          const shift = 12 * strength / Math.max(distance, 1);
          context!.globalAlpha = opacity * strength * 0.65;
          context!.beginPath();
          context!.arc(dotX + dx * shift, dotY + dy * shift, 1.35 + strength, 0, Math.PI * 2);
          context!.fill();
        }
      }

      if (scrolling || (visible ? opacity < 0.99 : opacity > 0)) schedule();
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function resize() {
      width = canvas!.clientWidth;
      height = canvas!.clientHeight;
      scale = Math.min(window.devicePixelRatio, 2);
      canvas!.width = Math.round(width * scale);
      canvas!.height = Math.round(height * scale);
      context!.setTransform(scale, 0, 0, scale, 0, 0);
      schedule();
    }

    function move(event: PointerEvent) {
      if (event.pointerType === "touch" || reducedMotion.matches) return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      visible = true;
      schedule();
    }

    function scroll(event: Event) {
      const target = event.target;
      if (target === document) {
        targetScrollPosition = window.scrollY;
      } else if (target instanceof Element && workspace!.contains(target)) {
        targetScrollPosition = target.scrollTop;
      } else {
        return;
      }

      if (visible) schedule();
      else scrollPosition = targetScrollPosition;
    }

    function hide() {
      visible = false;
      schedule();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    workspace.addEventListener("pointermove", move, { passive: true });
    workspace.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    window.addEventListener("scroll", scroll, { capture: true, passive: true });
    reducedMotion.addEventListener("change", hide);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      workspace.removeEventListener("pointermove", move);
      workspace.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      window.removeEventListener("scroll", scroll, true);
      reducedMotion.removeEventListener("change", hide);
    };
  }, [dark]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
