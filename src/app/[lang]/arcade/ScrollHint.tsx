import { useEffect, useRef } from "react";
import css from "./scrollHint.module.css";

// Place directly inside the positioned scrolling element. Keep the control
// out of the grid/flex layout, especially in the vertically centered overlays.
export function ScrollHint({ en }: { en: boolean }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const hint = ref.current!;
    const panel = hint.parentElement!;
    function update() {
      const remaining =
        panel.scrollHeight - panel.clientHeight - panel.scrollTop;
      panel.toggleAttribute(
        "data-scrollable",
        panel.scrollHeight > panel.clientHeight + 2,
      );
      hint.hidden = !panel.clientHeight || remaining <= 2;
      if (!hint.hidden)
        hint.style.top =
          Math.floor(
            panel.scrollTop + panel.clientHeight - hint.offsetHeight - 12,
          ) + "px";
    }
    function measure() {
      // Don't let the old button position keep a collapsed panel scrollable.
      hint.style.top = "0px";
      update();
    }
    const sizes = new ResizeObserver(measure);
    function observe() {
      sizes.disconnect();
      sizes.observe(panel);
      for (const child of panel.children)
        if (child !== hint) sizes.observe(child);
      measure();
    }
    const children = new MutationObserver(observe);
    children.observe(panel, { childList: true });
    observe();
    panel.addEventListener("scroll", update, { passive: true });
    return () => {
      sizes.disconnect();
      panel.removeAttribute("data-scrollable");
      children.disconnect();
      panel.removeEventListener("scroll", update);
    };
  }, []);
  return (
    <button
      type="button"
      hidden
      ref={ref}
      aria-label={en ? "Scroll down" : "下に続く"}
      data-scroll-hint=""
      className={css.more}
      onClick={(event) => {
        const panel = event.currentTarget.parentElement!;
        panel.scrollBy({
          top: Math.max(64, panel.clientHeight * 0.72),
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
      }}
    >
      {en ? "More" : "続き"} <span aria-hidden="true">▼</span>
    </button>
  );
}
