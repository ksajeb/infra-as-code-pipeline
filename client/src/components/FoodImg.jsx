import { useState } from 'react';

// Falls back to a plate icon if a remote image fails, so layouts never break.
export default function FoodImg({ src, alt, className = '' }) {
  const [bad, setBad] = useState(!src);
  if (bad)
    return (
      <div role="img" aria-label={alt} className={`flex items-center justify-center bg-brand-soft text-3xl ${className}`}>🍽️</div>
    );
  return <img src={src} alt={alt} loading="lazy" onError={() => setBad(true)} className={`object-cover ${className}`} />;
}
