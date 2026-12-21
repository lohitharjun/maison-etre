import { useEffect, useRef, useState } from "react";

// - Starts loading an image well BEFORE it scrolls into view (about 1.5 screens ahead), so fast scrolling
//   rarely outruns it. The browser's built-in lazy loading uses a much shorter distance, especially on Safari.
// - Fades the picture in over the sand-coloured placeholder instead of popping.
// - Shows a sand block with the alt text if the image is missing, so the layout never breaks.
// Pass loading="eager" for images that are visible on first load (the hero, the main product photo).
export default function SmartImage({ src, alt, className = "", loading = "lazy", ...rest }) {
  const ref = useRef(null);
  const canObserve = typeof IntersectionObserver !== "undefined";
  const [near, setNear] = useState(loading === "eager" || !canObserve);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (near || !ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "1500px 1000px" }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [near]);

  // an image that was already in the browser cache can finish before React notices
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth > 0) setLoaded(true);
  }, [near]);

  if (failed) {
    return (
      <div role="img" aria-label={alt} className={`flex items-end bg-sand p-4 text-sm text-stone ${className}`}>
        {alt}
      </div>
    );
  }
  return (
    <img
      ref={ref}
      src={near ? src : undefined}
      alt={alt}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => near && setFailed(true)}
      className={`object-cover transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"} ${className}`}
      {...rest}
    />
  );
}
