"use client";
import { useEffect, useRef, useState } from "react";

export default function StickyHeader({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    // "Stuck" = the header has reached the top and the page scrolls under it.
    // Measured instead of a fixed scroll amount, so it also works when the
    // announcement bar above is taller (e.g. two lines on a phone).
    const onScroll = () => {
      const top = ref.current?.getBoundingClientRect().top ?? 1;
      setStuck(window.scrollY > 0 && top <= 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <header
      ref={ref}
      data-stuck={stuck || undefined}
      className={[
        "sticky top-0 z-50",
        "data-stuck:shadow-[0_1px_0_rgba(122,58,70,0.08),0_8px_24px_-12px_rgba(74,42,34,0.18)] transition-shadow duration-300",
        // One frosted layer behind the header's content that also reaches far ABOVE it:
        // phones' browser bars (Safari on iOS 26, Chrome) let the page show through up
        // there, which looked sharp and messy. It's a single element on purpose — a
        // blurred element can't blur the page through a parent that is blurred as well.
        "before:pointer-events-none before:absolute before:inset-x-0 before:bottom-0 before:-z-10 before:h-[calc(100%+100vh)] before:content-['']",
        "before:bg-blush/75 before:backdrop-blur-xl before:backdrop-saturate-150",
        "before:opacity-0 before:transition-opacity before:duration-300 data-stuck:before:opacity-100",
      ].join(" ")}
    >
      {children}
    </header>
  );
}
