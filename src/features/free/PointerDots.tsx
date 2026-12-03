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
    let x = 0;
    let y = 0;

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

      context!.fillStyle = dark ? "#a6bdff" : "#345cff";
      for (let row = Math.max(0, Math.floor((y - radius) / spacing)); row <= Math.floor(Math.min(height, y + radius) / spacing); row++) {
        for (let column = Math.max(0, Math.floor((x - radius) / spacing)); column <= Math.floor(Math.min(width, x + radius) / spacing); column++) {
          const dotX = column * spacing + spacing / 2;
          const dotY = row * spacing + spacing / 2;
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

      if (visible ? opacity < 0.99 : opacity > 0) schedule();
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
      const bounds = canvas!.getBoundingClientRect();
      x = event.clientX - bounds.left;
      y = event.clientY - bounds.top;
      visible = true;
      schedule();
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
    reducedMotion.addEventListener("change", hide);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      workspace.removeEventListener("pointermove", move);
      workspace.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      reducedMotion.removeEventListener("change", hide);
    };
  }, [dark]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
