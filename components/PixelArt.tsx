'use client';

import React from 'react';

const PALETTE: Record<string, string> = {
  '.': 'transparent',
  N: '#0F172A', // pixel-outline-navy
  B: '#2563EB', // bg-section-cobalt
  S: '#93C5FD', // accent-sky
  I: '#EFF6FF', // bg-card-ice
  W: '#FFFFFF',
  K: '#F59E0B', // amber tape / kraft accent
  L: '#FDE68A', // light kraft box highlight
  D: '#D97706', // kraft shadow
  G: '#10B981', // emerald accent
};

function PixelGrid({
  rows,
  pixelSize = 4,
  className = '',
  ariaLabel,
}: {
  rows: string[];
  pixelSize?: number;
  className?: string;
  ariaLabel?: string;
}) {
  const cols = rows[0]?.length || 0;
  return (
    <div
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      className={`pixel-art grid shrink-0 ${className}`}
      style={{
        gridTemplateColumns: `repeat(${cols}, ${pixelSize}px)`,
        gridTemplateRows: `repeat(${rows.length}, ${pixelSize}px)`,
        width: `${cols * pixelSize}px`,
        height: `${rows.length * pixelSize}px`,
      }}
    >
      {rows.flatMap((row, rIdx) =>
        row.split('').map((cell, cIdx) => (
          <span
            key={`${rIdx}-${cIdx}`}
            style={{
              backgroundColor: PALETTE[cell] || 'transparent',
              width: `${pixelSize}px`,
              height: `${pixelSize}px`,
              display: 'block',
            }}
          />
        ))
      )}
    </div>
  );
}

// Cute warehouse box mascot with #0F172A pixel outline, cobalt headband/tape & happy eyes (16x16 @ 4px = 64x64)
const BOX_MASCOT_ROWS = [
  '....NNNNNNNN....',
  '...NLLLLLLLLN...',
  '..NLLKKKKKKLLN..',
  '.NNNNNBBBBNNNNN.',
  '.NWWWWBBBBWWWWN.',
  '.NLLLLBBBBLLLLN.',
  '.NLLNNLLLLNNLLN.',
  '.NLLNNLLLLNNLLN.',
  '.NLLLLLLLLLLLLN.',
  '.NLLLNWWWWNNLLN.',
  '.NLLLLNNNNLLLLN.',
  '.NDDDDDDDDDDDDN.',
  '.NDDDDDDDDDDDDN.',
  '..NNNNNNNNNNNN..',
  '...NNN....NNN...',
  '..NNNN....NNNN..',
];

export function PixelBoxMascot({ pixelSize = 4 }: { pixelSize?: number }) {
  return (
    <PixelGrid
      rows={BOX_MASCOT_ROWS}
      pixelSize={pixelSize}
      ariaLabel="Maskot Kardus Gudang LvaraInventory"
    />
  );
}

// Pixel Cloud (14x7 @ 4px)
const CLOUD_ROWS = [
  '....NNNNNN....',
  '..NNWWWWWWNN..',
  '.NWWWWWWWWWWNN',
  'NWWWWWWWWWWWWN',
  'NIIIIIIIIIIIIN',
  '.NSSSSSSSSSSN.',
  '..NNNNNNNNNN..',
];

export function PixelCloud({ pixelSize = 4 }: { pixelSize?: number }) {
  return <PixelGrid rows={CLOUD_ROWS} pixelSize={pixelSize} />;
}

// 40x40 Pixel Feature Sprites (10x10 @ 4px = 40x40)
const SPRITE_STOCK = [
  'NNNNNNNNNN',
  'NLLKKKKLLN',
  'NLLBBBBLLN',
  'NNNNNNNNNN',
  'NIIWWWWIIIN'.slice(0, 10),
  'NIBBBBBBIN',
  'NIBSSSSBIN',
  'NIBBBBBBIN',
  'NDDDDDDDDN',
  'NNNNNNNNNN',
];

const SPRITE_ANALYTICS = [
  'NNNNNNNNNN',
  'NWWWWWWWWN',
  'NWSSSSSSWN',
  'NWSWWWWBWN',
  'NWSWBBWBWN',
  'NWSWBBWBWN',
  'NWBBBBBBWN',
  'NWNNNNNNWN',
  'NIIIIIIIIIN'.slice(0, 10),
  'NNNNNNNNNN',
];

const SPRITE_EXPORT = [
  'NNNNNNNN..',
  'NWWWWWWNN.',
  'NWBBBBWWNN',
  'NWWWWWWWWN',
  'NWSSSSSSWN',
  'NWWWWWWWWN',
  'NWGGGGGGWN',
  'NWGGGGGGWN',
  'NIIIIIIIIN',
  'NNNNNNNNNN',
];

export function PixelFeatureSprite({
  variant,
}: {
  variant: 'stock' | 'analytics' | 'export';
}) {
  const rows =
    variant === 'stock'
      ? SPRITE_STOCK
      : variant === 'analytics'
        ? SPRITE_ANALYTICS
        : SPRITE_EXPORT;
  return <PixelGrid rows={rows} pixelSize={4} />;
}

// Stepped Pixel Divider transitioning from #F8FAFC into #2563EB with #93C5FD pixel hill trim
export function SteppedPixelDivider() {
  const steps = [
    [0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0, 1, 1, 1, 0, 0],
    [0, 1, 2, 2, 2, 1, 0, 1, 2, 2, 2, 2, 1, 1, 2, 2, 1, 0, 1, 2, 2, 2, 1, 0],
    [1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1],
  ];

  return (
    <div className="w-full overflow-hidden select-none leading-none" aria-hidden="true">
      {steps.map((row, rIdx) => (
        <div key={rIdx} className="grid grid-cols-24 w-full h-2.5 sm:h-3">
          {row.map((cell, cIdx) => (
            <div
              key={cIdx}
              className={
                cell === 2
                  ? 'bg-[#2563EB]'
                  : cell === 1
                    ? 'bg-[#93C5FD]'
                    : 'bg-transparent'
              }
            />
          ))}
        </div>
      ))}
    </div>
  );
}
