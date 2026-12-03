import React, { useState } from 'react';

interface BrandCrestProps {
  className?: string;
  tone?: 'dark' | 'light';
  customLogoUrl?: string;
  brandName?: string;
}

export const BrandCrest: React.FC<BrandCrestProps> = ({
  className = '',
  tone = 'dark',
  customLogoUrl,
  brandName = 'Nissi Events',
}) => {
  const [logoFailed, setLogoFailed] = useState(false);

  if (customLogoUrl && !logoFailed) {
    return (
      <img
        src={customLogoUrl}
        alt={`${brandName} logo`}
        onError={() => setLogoFailed(true)}
        className={`rounded-full border border-[#7D5D28]/35 bg-white object-contain p-1 ${className}`}
      />
    );
  }

  const stroke = tone === 'dark' ? '#141210' : '#F9F8F5';
  const accent = tone === 'dark' ? '#7D5D28' : '#C8A46B';

  return (
    <svg
      viewBox="0 0 88 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={`${brandName} Hospitality Crest`}
    >
      <circle cx="44" cy="44" r="41" stroke={accent} strokeWidth="1.2" />
      <circle cx="44" cy="44" r="35" stroke={stroke} strokeOpacity="0.22" strokeWidth="0.8" />
      {/* Editorial N Monogram */}
      <path
        d="M31.5 57V31L56.5 57V31"
        stroke={stroke}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M28 31H35M28 57H35M53 31H60"
        stroke={stroke}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M25 24.5C30.5 20 37 17.75 44 17.75C51 17.75 57.5 20 63 24.5"
        stroke={accent}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M27 63.5C32 67 38 69 44 69C50 69 56 67 61 63.5"
        stroke={accent}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="44" cy="14" r="1.6" fill={accent} />
    </svg>
  );
};

interface MediaFrameProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackTitle: string;
  priority?: boolean;
}

export const MediaFrame: React.FC<MediaFrameProps> = ({
  src,
  alt,
  className = '',
  imgClassName = '',
  fallbackTitle,
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`relative flex h-full w-full flex-col items-center justify-center bg-[#1D1A18] p-6 text-center text-[#F9F8F5] ${className}`}
      >
        <BrandCrest className="mb-3 h-10 w-10" tone="light" />
        <p className="font-display text-xl font-semibold tracking-tight">{fallbackTitle}</p>
        <p className="mt-1 text-xs text-[#F9F8F5]/65">Nissi Events · Fesu, Iwo</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${imgClassName}`}
    />
  );
};
