import { useEffect, useState, type RefObject } from "react";

/**
 * Reports when the observed hero section has completely left the viewport.
 * The initial false state keeps floating navigation out of the first screen.
 */
export function useHeroExitedViewport(heroRef: RefObject<HTMLElement | null>): boolean {
  const [hasExited, setHasExited] = useState(false);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) {
      setHasExited(true);
      return;
    }

    if (typeof IntersectionObserver !== "undefined") {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry) setHasExited(!entry.isIntersecting);
      }, { threshold: 0 });

      observer.observe(hero);
      return () => observer.disconnect();
    }

    const updateVisibility = () => {
      setHasExited(hero.getBoundingClientRect().bottom <= 0);
    };

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility);

    return () => {
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
    };
  }, [heroRef]);

  return hasExited;
}
