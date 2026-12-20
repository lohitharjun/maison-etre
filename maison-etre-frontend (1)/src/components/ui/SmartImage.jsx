import { useState } from "react";

// Shows a sand-coloured block with the alt text if the image is missing,
// so the layout never breaks while you are still adding photos.
export default function SmartImage({ src, alt, className = "", ...rest }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div role="img" aria-label={alt} className={`flex items-end bg-sand p-4 text-sm text-stone ${className}`}>
        {alt}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
      {...rest}
    />
  );
}
