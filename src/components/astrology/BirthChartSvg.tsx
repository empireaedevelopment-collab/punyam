"use client";

import React from 'react';
import type { PlanetPlacement } from '../../lib/vedic-astrology';
import { RASHI_ML, type ReportLanguage } from '../../lib/vedic-malayalam';

interface BirthChartSvgProps {
  style: 'north' | 'south';
  lang?: ReportLanguage;
  ascendantSignIndex: number; // 0..11
  ascendantName: string;
  moonSignName: string;
  planets: PlanetPlacement[];
}

const RASHI_SHORT_EN = [
  'Mesha', 'Vrish', 'Mithun', 'Karka',
  'Simha', 'Kanya', 'Tula', 'Vrishch',
  'Dhanu', 'Makara', 'Kumbha', 'Meena',
];

function formatPlanetTag(p: PlanetPlacement): string {
  const deg = Math.floor(p.degreeInSign);
  return `${p.shortCode}${p.isRetrograde ? '*' : ''} ${deg}°`;
}

const NORTH_HOUSE_POSITIONS: Record<number, { cx: number; cy: number; signX: number; signY: number; isKendra?: boolean }> = {
  1:  { cx: 210, cy: 112, signX: 210, signY: 38,  isKendra: true },
  2:  { cx: 112, cy: 56,  signX: 112, signY: 28 },
  3:  { cx: 56,  cy: 116, signX: 38,  signY: 90 },
  4:  { cx: 112, cy: 210, signX: 174, signY: 210, isKendra: true },
  5:  { cx: 56,  cy: 306, signX: 38,  signY: 280 },
  6:  { cx: 112, cy: 360, signX: 112, signY: 392 },
  7:  { cx: 210, cy: 308, signX: 210, signY: 248, isKendra: true },
  8:  { cx: 308, cy: 360, signX: 308, signY: 392 },
  9:  { cx: 364, cy: 306, signX: 382, signY: 280 },
  10: { cx: 308, cy: 210, signX: 246, signY: 210, isKendra: true },
  11: { cx: 364, cy: 116, signX: 382, signY: 90 },
  12: { cx: 308, cy: 56,  signX: 308, signY: 28 },
};

function NorthIndianChart({
  ascendantSignIndex,
  planets,
  lang = 'en',
}: Omit<BirthChartSvgProps, 'style' | 'ascendantName' | 'moonSignName'>) {
  const byHouse = new Map<number, PlanetPlacement[]>();
  for (let h = 1; h <= 12; h++) byHouse.set(h, []);
  for (const p of planets) {
    byHouse.get(p.house)?.push(p);
  }

  const ascTag = lang === 'ml' ? 'ലഗ്നം' : 'ASC';
  const fontStack =
    lang === 'ml'
      ? "'Noto Sans Malayalam', 'Nirmala UI', Inter, Arial, sans-serif"
      : 'Inter, Arial, sans-serif';

  return (
    <svg
      viewBox="0 0 420 420"
      width="390"
      height="390"
      role="img"
      aria-label={lang === 'ml' ? 'ഉത്തരേന്ത്യൻ ജന്മകുണ്ഡലി' : 'North Indian Vedic Birth Chart'}
      style={{ display: 'block', margin: '0 auto', maxWidth: '100%', height: 'auto' }}
    >
      <rect x="4" y="4" width="412" height="412" rx="8" fill="#FFFDF9" stroke="#D9C7A3" strokeWidth="1.5" />
      <rect x="15" y="15" width="390" height="390" fill="#FAF6EE" stroke="#B5843C" strokeWidth="2.2" />

      <polygon points="210,15 307.5,112.5 210,210 112.5,112.5" fill="#F6EFE1" />
      <polygon points="15,210 112.5,112.5 210,210 112.5,307.5" fill="#F6EFE1" />
      <polygon points="210,210 307.5,307.5 210,405 112.5,307.5" fill="#F6EFE1" />
      <polygon points="210,210 307.5,112.5 405,210 307.5,307.5" fill="#F6EFE1" />

      <line x1="15" y1="15" x2="405" y2="405" stroke="#B5843C" strokeWidth="1.6" />
      <line x1="405" y1="15" x2="15" y2="405" stroke="#B5843C" strokeWidth="1.6" />
      <polygon points="210,15 405,210 210,405 15,210" fill="none" stroke="#B5843C" strokeWidth="1.8" />

      {Array.from({ length: 12 }, (_, idx) => {
        const houseNum = idx + 1;
        const rashiNum = ((ascendantSignIndex + idx) % 12) + 1;
        const pos = NORTH_HOUSE_POSITIONS[houseNum];
        const housePlanets = byHouse.get(houseNum) || [];

        const lines: string[] = [];
        if (houseNum === 1) {
          lines.push(ascTag);
        }
        if (housePlanets.length > 3) {
          for (let i = 0; i < housePlanets.length; i += 2) {
            const pair = housePlanets.slice(i, i + 2).map((p) => `${p.shortCode}${p.isRetrograde ? '*' : ''}`);
            lines.push(pair.join(' '));
          }
        } else {
          for (const p of housePlanets) {
            lines.push(formatPlanetTag(p));
          }
        }

        const lineHeight = housePlanets.length > 3 ? 13 : 14.5;
        const startY = pos.cy - ((lines.length - 1) * lineHeight) / 2;

        return (
          <g key={houseNum}>
            <text
              x={pos.signX}
              y={pos.signY}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#9C6C26"
              fontSize="10"
              fontWeight="700"
              fontFamily={fontStack}
            >
              {lang === 'ml' ? `ഭ${houseNum}·${rashiNum}` : `H${houseNum}·${rashiNum}`}
            </text>

            {lines.map((line, lIdx) => (
              <text
                key={lIdx}
                x={pos.cx}
                y={startY + lIdx * lineHeight}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={line === ascTag ? '#B5843C' : '#2C241B'}
                fontSize={lang === 'ml' ? '10.5' : '11.5'}
                fontWeight={line === ascTag ? '700' : '600'}
                fontFamily={fontStack}
              >
                {line}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

const SOUTH_SIGN_CELLS: { signIndex: number; col: number; row: number }[] = [
  { signIndex: 11, col: 0, row: 0 },
  { signIndex: 0,  col: 1, row: 0 },
  { signIndex: 1,  col: 2, row: 0 },
  { signIndex: 2,  col: 3, row: 0 },
  { signIndex: 3,  col: 3, row: 1 },
  { signIndex: 4,  col: 3, row: 2 },
  { signIndex: 5,  col: 3, row: 3 },
  { signIndex: 6,  col: 2, row: 3 },
  { signIndex: 7,  col: 1, row: 3 },
  { signIndex: 8,  col: 0, row: 3 },
  { signIndex: 9,  col: 0, row: 2 },
  { signIndex: 10, col: 0, row: 1 },
];

function SouthIndianChart({
  ascendantSignIndex,
  ascendantName,
  moonSignName,
  planets,
  lang = 'en',
}: Omit<BirthChartSvgProps, 'style'>) {
  const origin = 15;
  const cell = 97.5;

  const bySign = new Map<number, PlanetPlacement[]>();
  for (let s = 0; s < 12; s++) bySign.set(s, []);
  for (const p of planets) {
    bySign.get(p.signIndex)?.push(p);
  }

  const fontStack =
    lang === 'ml'
      ? "'Noto Sans Malayalam', 'Nirmala UI', Inter, Arial, sans-serif"
      : 'Inter, Arial, sans-serif';
  const rashiLabels = lang === 'ml' ? RASHI_ML : RASHI_SHORT_EN;

  return (
    <svg
      viewBox="0 0 420 420"
      width="390"
      height="390"
      role="img"
      aria-label={lang === 'ml' ? 'ദക്ഷിണേന്ത്യൻ രാശിചക്രം' : 'South Indian Vedic Birth Chart'}
      style={{ display: 'block', margin: '0 auto', maxWidth: '100%', height: 'auto' }}
    >
      <rect x="4" y="4" width="412" height="412" rx="8" fill="#FFFDF9" stroke="#D9C7A3" strokeWidth="1.5" />
      <rect x={origin} y={origin} width="390" height="390" fill="#FAF6EE" stroke="#B5843C" strokeWidth="2.2" />

      {SOUTH_SIGN_CELLS.map(({ signIndex, col, row }) => {
        const x = origin + col * cell;
        const y = origin + row * cell;
        const isAsc = signIndex === ascendantSignIndex;
        const houseNum = ((signIndex - ascendantSignIndex + 12) % 12) + 1;
        const signPlanets = bySign.get(signIndex) || [];

        const lines: string[] = [];
        if (signPlanets.length > 3) {
          for (let i = 0; i < signPlanets.length; i += 2) {
            const pair = signPlanets.slice(i, i + 2).map((p) => `${p.shortCode}${p.isRetrograde ? '*' : ''}`);
            lines.push(pair.join(' '));
          }
        } else {
          for (const p of signPlanets) {
            lines.push(formatPlanetTag(p));
          }
        }

        const lineHeight = 14;
        const startY = y + 48 - ((lines.length - 1) * lineHeight) / 2;

        return (
          <g key={signIndex}>
            <rect
              x={x}
              y={y}
              width={cell}
              height={cell}
              fill={isAsc ? '#F5ECD9' : '#FFFDF9'}
              stroke="#B5843C"
              strokeWidth="1.4"
            />

            {isAsc && (
              <>
                <line x1={x} y1={y + 20} x2={x + 20} y2={y} stroke="#B5843C" strokeWidth="1.5" />
                <line x1={x} y1={y + 26} x2={x + 26} y2={y} stroke="#B5843C" strokeWidth="1.1" />
              </>
            )}

            <text
              x={x + cell - 6}
              y={y + 13}
              textAnchor="end"
              fill="#9C6C26"
              fontSize={lang === 'ml' ? '8.5' : '9.5'}
              fontWeight="600"
              fontFamily={fontStack}
            >
              {rashiLabels[signIndex]}
            </text>
            <text
              x={x + 6}
              y={y + cell - 7}
              textAnchor="start"
              fill="#A8926F"
              fontSize={lang === 'ml' ? '8.5' : '9.5'}
              fontWeight="600"
              fontFamily={fontStack}
            >
              {isAsc
                ? lang === 'ml'
                  ? 'ലഗ്നം · ഭ1'
                  : 'H1 · ASC'
                : lang === 'ml'
                ? `ഭ${houseNum}`
                : `H${houseNum}`}
            </text>

            {lines.map((line, lIdx) => (
              <text
                key={lIdx}
                x={x + cell / 2}
                y={startY + lIdx * lineHeight}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#2C241B"
                fontSize={lang === 'ml' ? '10.5' : '11.5'}
                fontWeight="600"
                fontFamily={fontStack}
              >
                {line}
              </text>
            ))}
          </g>
        );
      })}

      <rect
        x={origin + cell}
        y={origin + cell}
        width={cell * 2}
        height={cell * 2}
        fill="#FAF6EE"
        stroke="#B5843C"
        strokeWidth="1.6"
      />
      <rect
        x={origin + cell + 8}
        y={origin + cell + 8}
        width={cell * 2 - 16}
        height={cell * 2 - 16}
        fill="none"
        stroke="#DFCFAF"
        strokeWidth="1"
      />
      <text
        x="210"
        y="178"
        textAnchor="middle"
        fill="#9C6C26"
        fontSize={lang === 'ml' ? '11.5' : '11'}
        fontWeight="700"
        letterSpacing={lang === 'ml' ? '0.5' : '1.6'}
        fontFamily={fontStack}
      >
        {lang === 'ml' ? 'ജന്മകുണ്ഡലി' : 'JANMA KUNDLI'}
      </text>
      <text
        x="210"
        y="200"
        textAnchor="middle"
        fill="#2C241B"
        fontSize={lang === 'ml' ? '14.5' : '16'}
        fontWeight="700"
        fontFamily={lang === 'ml' ? fontStack : 'Playfair Display, Georgia, serif'}
      >
        {lang === 'ml' ? 'രാശിചക്രം (D-1)' : 'Rashi Chart (D-1)'}
      </text>
      <line x1="168" y1="212" x2="252" y2="212" stroke="#D4B47C" strokeWidth="1" />
      <text
        x="210"
        y="232"
        textAnchor="middle"
        fill="#5C5346"
        fontSize="10.5"
        fontFamily={fontStack}
      >
        {lang === 'ml' ? `ലഗ്നം: ${ascendantName}` : `Lagna: ${ascendantName}`}
      </text>
      <text
        x="210"
        y="250"
        textAnchor="middle"
        fill="#5C5346"
        fontSize="10.5"
        fontFamily={fontStack}
      >
        {lang === 'ml' ? `രാശി: ${moonSignName}` : `Rashi: ${moonSignName}`}
      </text>
    </svg>
  );
}

export default function BirthChartSvg(props: BirthChartSvgProps) {
  const lang = props.lang || 'en';
  return (
    <div>
      {props.style === 'north' ? (
        <NorthIndianChart
          ascendantSignIndex={props.ascendantSignIndex}
          planets={props.planets}
          lang={lang}
        />
      ) : (
        <SouthIndianChart
          ascendantSignIndex={props.ascendantSignIndex}
          ascendantName={props.ascendantName}
          moonSignName={props.moonSignName}
          planets={props.planets}
          lang={lang}
        />
      )}
      <div
        style={{
          marginTop: '14px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '8px 14px',
          fontSize: '11.5px',
          color: '#6B5E4C',
          padding: '10px 14px',
          backgroundColor: '#FAF6F0',
          borderRadius: '8px',
          border: '1px solid #EAE0CC',
        }}
      >
        {lang === 'ml' ? (
          <>
            <span><strong>ലഗ്നം</strong> ജന്മലഗ്നം</span>
            <span><strong>സൂ</strong> സൂര്യൻ</span>
            <span><strong>ച</strong> ചന്ദ്രൻ</span>
            <span><strong>കു</strong> കുജൻ</span>
            <span><strong>ബു</strong> ബുധൻ</span>
            <span><strong>ഗു</strong> ഗുരു</span>
            <span><strong>ശു</strong> ശുക്രൻ</span>
            <span><strong>ശ</strong> ശനി</span>
            <span><strong>രാ</strong> രാഹു</span>
            <span><strong>കേ</strong> കേതു</span>
            <span><strong>*</strong> വക്രം</span>
          </>
        ) : (
          <>
            <span><strong>ASC</strong> Ascendant</span>
            <span><strong>Su</strong> Sun</span>
            <span><strong>Mo</strong> Moon</span>
            <span><strong>Ma</strong> Mars</span>
            <span><strong>Me</strong> Mercury</span>
            <span><strong>Ju</strong> Jupiter</span>
            <span><strong>Ve</strong> Venus</span>
            <span><strong>Sa</strong> Saturn</span>
            <span><strong>Ra</strong> Rahu</span>
            <span><strong>Ke</strong> Ketu</span>
            <span><strong>*</strong> Retrograde</span>
          </>
        )}
      </div>
    </div>
  );
}
