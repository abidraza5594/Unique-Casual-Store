import { useState } from 'react';

const FALLBACK = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 5" preserveAspectRatio="xMidYMid slice">
    <rect width="4" height="5" fill="#1c1c1f"/>
    <text x="2" y="2.6" text-anchor="middle" font-family="sans-serif" font-size="0.4" fill="#3a3a40">no image</text>
  </svg>`
)}`;

export default function SafeImage({ src, alt = '', className, ...props }) {
  const [errored, setErrored] = useState(false);
  const finalSrc = !src || errored ? FALLBACK : src;
  return (
    <img
      src={finalSrc}
      alt={alt}
      onError={() => setErrored(true)}
      loading="lazy"
      className={className}
      {...props}
    />
  );
}
