import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import PropTypes from "prop-types";

export default function RecipePanel({ children, info, hasMore, busy, failed, onMore, moreLabel }) {
  const panel = useRef(null);
  const more = useRef(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const root = panel.current;
    const target = more.current;
    if (!target || busy || failed || !window.IntersectionObserver) return;
    // Keep a manual button for keyboard users and lists too short to scroll.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && root.scrollHeight > root.clientHeight) onMore();
    }, { root, rootMargin: "0px 0px 150px" });
    observer.observe(target);
    return () => observer.disconnect();
  }, [busy, failed, hasMore, onMore]);

  function backToTop() {
    panel.current.focus({ preventScroll: true });
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const options = { top: 0, behavior: reduced ? "instant" : "smooth" };
    panel.current.scrollTo(options);
    if (window.scrollY) window.scrollTo(options);
  }

  return (
    <>
      <div className="panel-heading">
        {info}
        {scrolled ? (
          <button className="panel-top" onClick={backToTop} aria-label="Back to top">
            <ArrowUp aria-hidden="true" /> Top
          </button>
        ) : hasMore && !failed && (
          <span className="scroll-hint">Scroll for more <ArrowDown aria-hidden="true" /></span>
        )}
      </div>
      <div className="panel-wrap">
        <div className="recipe-panel" ref={panel} role="region" aria-label="Browse recipes" tabIndex={0}
          onScroll={event => setScrolled(event.currentTarget.scrollTop > 180)}>
          {children}
          {hasMore && (
            <div className="panel-next">
              {failed && <p role="status">Couldn’t load more recipes. Your current dishes are still here.</p>}
              <button className="light more" ref={more} disabled={busy} onClick={onMore}>
                {busy ? "Loading recipes…" : failed ? "Retry loading more" : moreLabel}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

RecipePanel.propTypes = {
  children: PropTypes.node.isRequired,
  info: PropTypes.node.isRequired,
  hasMore: PropTypes.bool.isRequired,
  busy: PropTypes.bool.isRequired,
  failed: PropTypes.bool,
  onMore: PropTypes.func.isRequired,
  moreLabel: PropTypes.string.isRequired,
};
