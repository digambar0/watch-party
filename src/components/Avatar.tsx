import { useState } from 'react';

interface AvatarProps {
  src: string;
  name: string;
  className?: string;
  fallbackTextClassName?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Avatar({
  src,
  name,
  className = 'w-10 h-10 rounded-full object-cover border border-outline-variant',
  fallbackTextClassName = 'text-label-sm',
}: AvatarProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={name}
        className={`${className} bg-surface-variant text-on-surface-variant flex items-center justify-center font-label font-semibold select-none ${fallbackTextClassName}`}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
