import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};

export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #1a0b24 0%, #0a050e 100%)',
          borderRadius: 40,
          border: '4px solid rgba(236, 72, 153, 0.4)',
        }}
      >
        <svg width="112" height="112" viewBox="0 0 64 64" fill="none">
          <path
            d="M32 53C32 53 10 39 10 24C10 16.8 15.8 11 23 11C27.2 11 30.8 13.1 32 16.3C33.2 13.1 36.8 11 41 11C48.2 11 54 16.8 54 24C54 39 32 53 32 53Z"
            fill="#ec4899"
          />
          <circle cx="48" cy="15" r="3" fill="#fbcfe8" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
