"use client";

import React, { useMemo } from 'react';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  fgColor?: string;
  bgColor?: string;
}

// ISO/IEC 18004 QR Code Version 4-L (33x33, 1 block: 80 data codewords + 20 EC codewords, up to 78 UTF-8 bytes)
const QR_SIZE = 33;
const DATA_CODEWORDS = 80;
const EC_CODEWORDS = 20;
// Format info for EC Level L (01), Mask 0 (000) -> BCH(15,5) ^ 0x5412 = 0x77C4 (111011111000100)
const FORMAT_BITS_L_MASK0 = 0x77c4;

// GF(256) tables with primitive polynomial 0x11D
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const root = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

function computeReedSolomon(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount);
  const rem = new Uint8Array(ecCount);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    rem.copyWithin(0, 1);
    rem[ecCount - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j++) {
        rem[j] ^= gfMul(gen[j + 1], factor);
      }
    }
  }
  return rem;
}

function encodeQrMatrix(text: string): boolean[][] {
  const utf8Bytes = Array.from(new TextEncoder().encode(text)).slice(0, DATA_CODEWORDS - 2);
  const bitBuf: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bitBuf.push((val >> i) & 1);
    }
  };

  // Byte mode (0100) + 8-bit char count
  pushBits(0b0100, 4);
  pushBits(utf8Bytes.length, 8);
  for (const b of utf8Bytes) pushBits(b, 8);

  // Terminator (up to 4 zeros)
  const maxDataBits = DATA_CODEWORDS * 8;
  const termLen = Math.min(4, maxDataBits - bitBuf.length);
  pushBits(0, termLen);

  // Pad to byte boundary
  while (bitBuf.length % 8 !== 0) bitBuf.push(0);

  const dataBytes = new Uint8Array(DATA_CODEWORDS);
  const usedBytes = bitBuf.length / 8;
  for (let i = 0; i < usedBytes; i++) {
    let val = 0;
    for (let b = 0; b < 8; b++) val = (val << 1) | bitBuf[i * 8 + b];
    dataBytes[i] = val;
  }
  // Pad remaining codewords alternately with 0xEC, 0x11
  for (let i = usedBytes; i < DATA_CODEWORDS; i++) {
    dataBytes[i] = (i - usedBytes) % 2 === 0 ? 0xec : 0x11;
  }

  const ecBytes = computeReedSolomon(dataBytes, EC_CODEWORDS);
  const allCodewords = new Uint8Array(DATA_CODEWORDS + EC_CODEWORDS);
  allCodewords.set(dataBytes, 0);
  allCodewords.set(ecBytes, DATA_CODEWORDS);

  // Build matrix & function-module mask
  const matrix: boolean[][] = Array.from({ length: QR_SIZE }, () => Array(QR_SIZE).fill(false));
  const isFunc: boolean[][] = Array.from({ length: QR_SIZE }, () => Array(QR_SIZE).fill(false));

  const setFunc = (r: number, c: number, dark: boolean) => {
    if (r >= 0 && r < QR_SIZE && c >= 0 && c < QR_SIZE) {
      matrix[r][c] = dark;
      isFunc[r][c] = true;
    }
  };

  // Finder patterns + 1-module separators
  const drawFinder = (top: number, left: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || r >= QR_SIZE || c < 0 || c >= QR_SIZE) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFunc(r, c, inOuter && (onBorder || inCenter));
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, QR_SIZE - 7);
  drawFinder(QR_SIZE - 7, 0);

  // Alignment pattern for Version 4 at (26, 26)
  const alignCenter = 26;
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
      setFunc(alignCenter + dr, alignCenter + dc, dark);
    }
  }

  // Timing patterns
  for (let i = 8; i < QR_SIZE - 8; i++) {
    if (!isFunc[6][i]) setFunc(6, i, i % 2 === 0);
    if (!isFunc[i][6]) setFunc(i, 6, i % 2 === 0);
  }

  // Reserve & write format info (both copies) + fixed dark module
  setFunc(QR_SIZE - 8, 8, true);

  const fmtBit = (idx: number) => Boolean((FORMAT_BITS_L_MASK0 >> (14 - idx)) & 1);
  // Copy 1: around top-left finder
  const tlCoords: [number, number][] = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  ];
  for (let i = 0; i < 15; i++) {
    const [r, c] = tlCoords[i];
    setFunc(r, c, fmtBit(i));
  }
  // Copy 2: bottom-left vertical & top-right horizontal
  for (let i = 0; i < 7; i++) {
    setFunc(QR_SIZE - 1 - i, 8, fmtBit(i));
  }
  for (let i = 7; i < 15; i++) {
    setFunc(8, QR_SIZE - 15 + i, fmtBit(i));
  }

  // Place data + EC bits in standard zigzag pattern with Mask 0 ((r + c) % 2 === 0)
  let bitIdx = 0;
  const totalBits = allCodewords.length * 8;
  let upward = true;

  for (let right = QR_SIZE - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5; // skip vertical timing column
    for (let step = 0; step < QR_SIZE; step++) {
      const r = upward ? QR_SIZE - 1 - step : step;
      for (let dx = 0; dx < 2; dx++) {
        const c = right - dx;
        if (!isFunc[r][c]) {
          let bit = false;
          if (bitIdx < totalBits) {
            const byteVal = allCodewords[bitIdx >> 3];
            bit = Boolean((byteVal >> (7 - (bitIdx & 7))) & 1);
            bitIdx++;
          }
          // Apply Mask 0
          if ((r + c) % 2 === 0) bit = !bit;
          matrix[r][c] = bit;
        }
      }
    }
    upward = !upward;
  }

  return matrix;
}

export default function QrCodeSvg({
  value,
  size = 86,
  fgColor = '#2C241B',
  bgColor = '#FFFFFF',
}: QrCodeSvgProps) {
  const matrix = useMemo(() => encodeQrMatrix(value), [value]);
  const quiet = 3;
  const total = QR_SIZE + quiet * 2;

  return (
    <svg
      viewBox={`0 0 ${total} ${total}`}
      width={size}
      height={size}
      role="img"
      aria-label="Report Verification QR Code"
      shapeRendering="crispEdges"
      style={{ display: 'block', borderRadius: '4px' }}
    >
      <rect x="0" y="0" width={total} height={total} fill={bgColor} />
      {matrix.map((row, r) =>
        row.map((dark, c) =>
          dark ? (
            <rect
              key={`${r}-${c}`}
              x={c + quiet}
              y={r + quiet}
              width="1"
              height="1"
              fill={fgColor}
            />
          ) : null
        )
      )}
    </svg>
  );
}

