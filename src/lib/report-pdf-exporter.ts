import type { PlanetPlacement, PremiumHoroscopeReport } from './vedic-astrology';
import {
  localizeHoroscopeReport,
  RASHI_ML,
  REPORT_UI_COPY,
  type ReportLanguage,
} from './vedic-malayalam';

const PAGE_W = 794; // A4 portrait at 96 DPI (210mm)
const PAGE_H = 1123; // A4 portrait at 96 DPI (297mm)
const PAD_X = 38;
const CONTENT_W = PAGE_W - PAD_X * 2; // 718px
const MAX_BODY_H = 940; // Clean breathing room between running header & footer

const RASHI_SHORT_EN = [
  'Mesha', 'Vrish', 'Mithun', 'Karka',
  'Simha', 'Kanya', 'Tula', 'Vrishch',
  'Dhanu', 'Makara', 'Kumbha', 'Meena',
];

function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function fetchImageAsDataUrl(url: string): Promise<string> {
  try {
    const res = await fetch(url);
    if (!res.ok) return '';
    const blob = await res.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => resolve('');
      reader.readAsDataURL(blob);
    });
  } catch {
    return '';
  }
}

async function svgMarkupToPngDataUrl(svgMarkup: string, widthPx: number, heightPx: number): Promise<string> {
  const scale = 2;
  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = (err) => reject(err);
      el.src = blobUrl;
    });
    const canvas = document.createElement('canvas');
    canvas.width = widthPx * scale;
    canvas.height = heightPx * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, widthPx, heightPx);
    return canvas.toDataURL('image/png');
  } catch {
    return '';
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

// ============================================================================
// STANDALONE SVG GENERATORS (RASTERIZED NATIVELY VIA BROWSER SVG ENGINE)
// ============================================================================

function buildQrSvgMarkup(text: string, size = 144): string {
  const SIZE = 33;
  const DATA_CW = 80;
  const EC_CW = 20;
  const FMT = 0x77c4;

  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 256) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  const mul = (a: number, b: number) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
  let gen = new Uint8Array([1]);
  for (let i = 0; i < EC_CW; i++) {
    const nxt = new Uint8Array(gen.length + 1);
    for (let j = 0; j < gen.length; j++) {
      nxt[j] ^= gen[j];
      nxt[j + 1] ^= mul(gen[j], EXP[i]);
    }
    gen = nxt;
  }

  const bytes = Array.from(new TextEncoder().encode(text)).slice(0, DATA_CW - 2);
  const bits: number[] = [];
  const push = (v: number, n: number) => {
    for (let i = n - 1; i >= 0; i--) bits.push((v >> i) & 1);
  };
  push(4, 4);
  push(bytes.length, 8);
  bytes.forEach((b) => push(b, 8));
  push(0, Math.min(4, DATA_CW * 8 - bits.length));
  while (bits.length % 8) bits.push(0);

  const dcw = new Uint8Array(DATA_CW);
  const used = bits.length / 8;
  for (let i = 0; i < used; i++) {
    let v = 0;
    for (let b = 0; b < 8; b++) v = (v << 1) | bits[i * 8 + b];
    dcw[i] = v;
  }
  for (let i = used; i < DATA_CW; i++) dcw[i] = (i - used) % 2 === 0 ? 0xec : 0x11;

  const rem = new Uint8Array(EC_CW);
  for (let i = 0; i < DATA_CW; i++) {
    const f = dcw[i] ^ rem[0];
    rem.copyWithin(0, 1);
    rem[EC_CW - 1] = 0;
    if (f) {
      for (let j = 0; j < EC_CW; j++) rem[j] ^= mul(gen[j + 1], f);
    }
  }

  const all = new Uint8Array(DATA_CW + EC_CW);
  all.set(dcw, 0);
  all.set(rem, DATA_CW);

  const M = Array.from({ length: SIZE }, () => Array<boolean>(SIZE).fill(false));
  const F = Array.from({ length: SIZE }, () => Array<boolean>(SIZE).fill(false));
  const setF = (r: number, c: number, d: boolean) => {
    if (r >= 0 && r < SIZE && c >= 0 && c < SIZE) {
      M[r][c] = d;
      F[r][c] = true;
    }
  };
  const finder = (t: number, l: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const inO = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const bdr = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const ctr = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setF(t + dr, l + dc, inO && (bdr || ctr));
      }
    }
  };
  finder(0, 0);
  finder(0, SIZE - 7);
  finder(SIZE - 7, 0);
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      setF(26 + dr, 26 + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
    }
  }
  for (let i = 8; i < SIZE - 8; i++) {
    if (!F[6][i]) setF(6, i, i % 2 === 0);
    if (!F[i][6]) setF(i, 6, i % 2 === 0);
  }
  setF(SIZE - 8, 8, true);

  const fb = (i: number) => Boolean((FMT >> (14 - i)) & 1);
  const tlCoords: [number, number][] = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  ];
  tlCoords.forEach(([r, c], i) => setF(r, c, fb(i)));
  for (let i = 0; i < 7; i++) setF(SIZE - 1 - i, 8, fb(i));
  for (let i = 7; i < 15; i++) setF(8, SIZE - 15 + i, fb(i));

  let bi = 0;
  let up = true;
  for (let right = SIZE - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let s = 0; s < SIZE; s++) {
      const r = up ? SIZE - 1 - s : s;
      for (let dx = 0; dx < 2; dx++) {
        const c = right - dx;
        if (!F[r][c]) {
          let bit = bi < all.length * 8 ? Boolean((all[bi >> 3] >> (7 - (bi & 7))) & 1) : false;
          bi++;
          if ((r + c) % 2 === 0) bit = !bit;
          M[r][c] = bit;
        }
      }
    }
    up = !up;
  }

  const q = 3;
  const tot = SIZE + q * 2;
  let rects = `<rect width="${tot}" height="${tot}" fill="#FFFFFF"/>`;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (M[r][c]) rects += `<rect x="${c + q}" y="${r + q}" width="1" height="1" fill="#2C241B"/>`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${tot} ${tot}" width="${size}" height="${size}" shape-rendering="crispEdges">${rects}</svg>`;
}

function buildNorthChartSvgMarkup(
  ascSignIndex: number,
  planets: PlanetPlacement[],
  lang: ReportLanguage
): string {
  const pos: Record<number, { cx: number; cy: number; sx: number; sy: number }> = {
    1: { cx: 210, cy: 112, sx: 210, sy: 38 },
    2: { cx: 112, cy: 56, sx: 112, sy: 28 },
    3: { cx: 56, cy: 116, sx: 38, sy: 90 },
    4: { cx: 112, cy: 210, sx: 174, sy: 210 },
    5: { cx: 56, cy: 306, sx: 38, sy: 280 },
    6: { cx: 112, cy: 360, sx: 112, sy: 392 },
    7: { cx: 210, cy: 308, sx: 210, sy: 248 },
    8: { cx: 308, cy: 360, sx: 308, sy: 392 },
    9: { cx: 364, cy: 306, sx: 382, sy: 280 },
    10: { cx: 308, cy: 210, sx: 246, sy: 210 },
    11: { cx: 364, cy: 116, sx: 382, sy: 90 },
    12: { cx: 308, cy: 56, sx: 308, sy: 28 },
  };
  const font = lang === 'ml' ? 'Nirmala UI, Noto Sans Malayalam, sans-serif' : 'Segoe UI, Arial, sans-serif';
  const ascTag = lang === 'ml' ? 'ലഗ്നം' : 'ASC';

  let labels = '';
  for (let h = 1; h <= 12; h++) {
    const rNum = ((ascSignIndex + h - 1) % 12) + 1;
    const p = pos[h];
    const list = planets.filter((pl) => pl.house === h);
    const lines: string[] = h === 1 ? [ascTag] : [];
    if (list.length > 3) {
      for (let i = 0; i < list.length; i += 2) {
        lines.push(list.slice(i, i + 2).map((pl) => `${pl.shortCode}${pl.isRetrograde ? '*' : ''}`).join(' '));
      }
    } else {
      list.forEach((pl) => lines.push(`${pl.shortCode}${pl.isRetrograde ? '*' : ''} ${Math.floor(pl.degreeInSign)}°`));
    }
    const lh = list.length > 3 ? 13 : 14.5;
    const sy = p.cy - ((lines.length - 1) * lh) / 2;
    const houseBadge = lang === 'ml' ? `ഭ${h}·${rNum}` : `H${h}·${rNum}`;
    labels += `<text x="${p.sx}" y="${p.sy}" text-anchor="middle" dominant-baseline="middle" fill="#9C6C26" font-size="10" font-weight="700" font-family="${font}">${esc(houseBadge)}</text>`;
    lines.forEach((ln, i) => {
      labels += `<text x="${p.cx}" y="${sy + i * lh}" text-anchor="middle" dominant-baseline="middle" fill="${ln === ascTag ? '#B5843C' : '#2C241B'}" font-size="${lang === 'ml' ? '10.5' : '11.5'}" font-weight="${ln === ascTag ? '700' : '600'}" font-family="${font}">${esc(ln)}</text>`;
    });
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 420" width="320" height="320">
    <rect x="4" y="4" width="412" height="412" rx="8" fill="#FFFDF9" stroke="#D9C7A3" stroke-width="1.5"/>
    <rect x="15" y="15" width="390" height="390" fill="#FAF6EE" stroke="#B5843C" stroke-width="2.2"/>
    <polygon points="210,15 307.5,112.5 210,210 112.5,112.5" fill="#F6EFE1"/>
    <polygon points="15,210 112.5,112.5 210,210 112.5,307.5" fill="#F6EFE1"/>
    <polygon points="210,210 307.5,307.5 210,405 112.5,307.5" fill="#F6EFE1"/>
    <polygon points="210,210 307.5,112.5 405,210 307.5,307.5" fill="#F6EFE1"/>
    <line x1="15" y1="15" x2="405" y2="405" stroke="#B5843C" stroke-width="1.6"/>
    <line x1="405" y1="15" x2="15" y2="405" stroke="#B5843C" stroke-width="1.6"/>
    <polygon points="210,15 405,210 210,405 15,210" fill="none" stroke="#B5843C" stroke-width="1.8"/>
    ${labels}
  </svg>`;
}

function buildSouthChartSvgMarkup(
  ascSignIndex: number,
  ascLabel: string,
  moonLabel: string,
  planets: PlanetPlacement[],
  lang: ReportLanguage
): string {
  const cells: [number, number, number][] = [
    [11, 0, 0], [0, 1, 0], [1, 2, 0], [2, 3, 0], [3, 3, 1], [4, 3, 2],
    [5, 3, 3], [6, 2, 3], [7, 1, 3], [8, 0, 3], [9, 0, 2], [10, 0, 1],
  ];
  const o = 15;
  const c = 97.5;
  const font = lang === 'ml' ? 'Nirmala UI, Noto Sans Malayalam, sans-serif' : 'Segoe UI, Arial, sans-serif';
  const rashiLabels = lang === 'ml' ? RASHI_ML : RASHI_SHORT_EN;

  let svgCells = '';
  cells.forEach(([si, col, row]) => {
    const x = o + col * c;
    const y = o + row * c;
    const isAsc = si === ascSignIndex;
    const hNum = ((si - ascSignIndex + 12) % 12) + 1;
    const pls = planets.filter((pl) => pl.signIndex === si);
    const lines: string[] = [];
    if (pls.length > 3) {
      for (let i = 0; i < pls.length; i += 2) {
        lines.push(pls.slice(i, i + 2).map((pl) => `${pl.shortCode}${pl.isRetrograde ? '*' : ''}`).join(' '));
      }
    } else {
      pls.forEach((pl) => lines.push(`${pl.shortCode}${pl.isRetrograde ? '*' : ''} ${Math.floor(pl.degreeInSign)}°`));
    }
    const lh = 14;
    const sy = y + 48 - ((lines.length - 1) * lh) / 2;

    svgCells += `<rect x="${x}" y="${y}" width="${c}" height="${c}" fill="${isAsc ? '#F5ECD9' : '#FFFDF9'}" stroke="#B5843C" stroke-width="1.4"/>`;
    if (isAsc) {
      svgCells += `<line x1="${x}" y1="${y + 20}" x2="${x + 20}" y2="${y}" stroke="#B5843C" stroke-width="1.5"/><line x1="${x}" y1="${y + 26}" x2="${x + 26}" y2="${y}" stroke="#B5843C" stroke-width="1.1"/>`;
    }
    svgCells += `<text x="${x + c - 6}" y="${y + 13}" text-anchor="end" fill="#9C6C26" font-size="${lang === 'ml' ? '8.5' : '9.5'}" font-weight="600" font-family="${font}">${esc(rashiLabels[si])}</text>`;
    const cornerText = isAsc
      ? lang === 'ml'
        ? 'ലഗ്നം · ഭ1'
        : 'H1 · ASC'
      : lang === 'ml'
      ? `ഭ${hNum}`
      : `H${hNum}`;
    svgCells += `<text x="${x + 6}" y="${y + c - 7}" text-anchor="start" fill="#A8926F" font-size="${lang === 'ml' ? '8.5' : '9.5'}" font-weight="600" font-family="${font}">${esc(cornerText)}</text>`;
    lines.forEach((ln, i) => {
      svgCells += `<text x="${x + c / 2}" y="${sy + i * lh}" text-anchor="middle" dominant-baseline="middle" fill="#2C241B" font-size="${lang === 'ml' ? '10.5' : '11.5'}" font-weight="600" font-family="${font}">${esc(ln)}</text>`;
    });
  });

  const centerEye = lang === 'ml' ? 'ജന്മകുണ്ഡലി' : 'JANMA KUNDLI';
  const centerTitle = lang === 'ml' ? 'രാശിചക്രം (D-1)' : 'Rashi Chart (D-1)';
  const lagnaLine = lang === 'ml' ? `ലഗ്നം: ${ascLabel}` : `Lagna: ${ascLabel}`;
  const rashiLine = lang === 'ml' ? `രാശി: ${moonLabel}` : `Rashi: ${moonLabel}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 420" width="320" height="320">
    <rect x="4" y="4" width="412" height="412" rx="8" fill="#FFFDF9" stroke="#D9C7A3" stroke-width="1.5"/>
    <rect x="15" y="15" width="390" height="390" fill="#FAF6EE" stroke="#B5843C" stroke-width="2.2"/>
    ${svgCells}
    <rect x="${o + c}" y="${o + c}" width="${c * 2}" height="${c * 2}" fill="#FAF6EE" stroke="#B5843C" stroke-width="1.6"/>
    <rect x="${o + c + 8}" y="${o + c + 8}" width="${c * 2 - 16}" height="${c * 2 - 16}" fill="none" stroke="#DFCFAF" stroke-width="1"/>
    <text x="210" y="178" text-anchor="middle" fill="#9C6C26" font-size="11" font-weight="700" font-family="${font}">${esc(centerEye)}</text>
    <text x="210" y="200" text-anchor="middle" fill="#2C241B" font-size="${lang === 'ml' ? '14' : '15.5'}" font-weight="700" font-family="${lang === 'ml' ? font : 'Georgia, serif'}">${esc(centerTitle)}</text>
    <line x1="168" y1="212" x2="252" y2="212" stroke="#D4B47C" stroke-width="1"/>
    <text x="210" y="232" text-anchor="middle" fill="#5C5346" font-size="10.5" font-family="${font}">${esc(lagnaLine)}</text>
    <text x="210" y="250" text-anchor="middle" fill="#5C5346" font-size="10.5" font-family="${font}">${esc(rashiLine)}</text>
  </svg>`;
}

// ============================================================================
// STRICTLY ALIGNED EQUAL-HEIGHT TABLE LAYOUT BLOCKS (ZERO HTML2CANVAS DRIFT)
// ============================================================================

interface PdfAtom {
  html: string;
  keepWithNext?: boolean;
  startNewPage?: boolean;
}

interface EqualCardSpec {
  contentHtml: string;
  bg?: string;
  borderColor?: string;
  accentLeftColor?: string;
  padding?: string;
  textAlign?: 'left' | 'center';
}

function pillHtml(
  label: string,
  variant: 'gold' | 'green' | 'amber' | 'red' | 'muted',
  allowWrap = false
): string {
  const styles: Record<typeof variant, string> = {
    gold: 'background:#f6ead2;color:#8a5e1f;border:1px solid #e1c58d;',
    green: 'background:#eaf7ef;color:#1f7a44;border:1px solid #bce4cb;',
    amber: 'background:#fef5e5;color:#a66315;border:1px solid #f4d299;',
    red: 'background:#fdeeee;color:#b5322a;border:1px solid #f5c2be;',
    muted: 'background:#f4f1ea;color:#6b5e4c;border:1px solid #e2dac9;',
  };
  return `<span style="display:inline-block;padding:2px 8px 3px;border-radius:10px;font-size:9.5px;font-weight:700;line-height:1.25;vertical-align:middle;white-space:${allowWrap ? 'normal' : 'nowrap'};${styles[variant]}">${esc(label)}</span>`;
}

function sectionHeaderHtml(
  num: string,
  eyebrow: string,
  title: string,
  headingFont: string,
  isMl: boolean
): string {
  const ls = isMl ? '0' : '1.2px';
  const tt = isMl ? 'none' : 'uppercase';
  return `
    <div style="margin:2px 0 12px;padding-bottom:8px;border-bottom:2px solid #e6d5b2;">
      <table style="width:100%;border-collapse:collapse;table-layout:fixed;">
        <tr>
          <td style="width:42px;vertical-align:middle;padding:0;">
            <div style="width:32px;height:32px;border-radius:7px;background:#b5843c;color:#ffffff;font-weight:700;font-size:13px;line-height:32px;text-align:center;">${esc(num)}</div>
          </td>
          <td style="vertical-align:middle;padding:0;">
            <div style="font-size:9.5px;font-weight:700;text-transform:${tt};letter-spacing:${ls};color:#9c6c26;line-height:1.35;">${esc(eyebrow)}</div>
            <div style="font-family:${headingFont};font-size:${isMl ? '17.5px' : '19px'};font-weight:700;color:#2c241b;line-height:1.3;letter-spacing:0;">${esc(title)}</div>
          </td>
        </tr>
      </table>
    </div>
  `;
}

function subHeadingHtml(title: string, headingFont: string, isMl: boolean, topMargin = 6): string {
  return `<div style="font-family:${headingFont};font-size:${isMl ? '13.8px' : '14.5px'};font-weight:700;color:#9c6c26;margin:${topMargin}px 0 8px;line-height:1.35;letter-spacing:0;">${esc(title)}</div>`;
}

/**
 * Renders a uniform-border card with an inner top or left gold accent bar.
 * Avoids mixing border-radius with asymmetric border widths (a known html2canvas corner glitch).
 */
function accentCardHtml(
  innerHtml: string,
  options: {
    bg?: string;
    borderColor?: string;
    accentColor?: string;
    accentSide?: 'left' | 'top';
    padding?: string;
    marginBottom?: number;
  } = {}
): string {
  const bg = options.bg ?? '#fcf8f0';
  const borderColor = options.borderColor ?? '#e5d4b3';
  const accentColor = options.accentColor ?? '#b5843c';
  const padding = options.padding ?? '13px 16px';
  const mb = options.marginBottom ?? 0;

  if (options.accentSide === 'top') {
    return `
      <div style="background:${bg};border:1px solid ${borderColor};border-radius:8px;overflow:hidden;margin-bottom:${mb}px;box-sizing:border-box;">
        <div style="height:4px;background:${accentColor};width:100%;"></div>
        <div style="padding:${padding};box-sizing:border-box;">${innerHtml}</div>
      </div>
    `;
  }

  return `
    <div style="background:${bg};border:1px solid ${borderColor};border-radius:8px;overflow:hidden;margin-bottom:${mb}px;box-sizing:border-box;">
      <table style="width:100%;border-collapse:collapse;table-layout:fixed;">
        <tr>
          <td style="width:4px;background:${accentColor};padding:0;"></td>
          <td style="padding:${padding};vertical-align:top;">${innerHtml}</td>
        </tr>
      </table>
    </div>
  `;
}

/**
 * Renders bullet items using a strict 2-column table so bullet dots never drift vertically in html2canvas.
 */
function bulletTableHtml(itemsHtml: string[], proseStyle: string, marginBottom = 0): string {
  const rows = itemsHtml
    .map(
      (item, idx) => `
      <tr>
        <td style="width:14px;vertical-align:top;padding:0 0 ${idx === itemsHtml.length - 1 ? 0 : 5}px 0;color:#b5843c;font-size:13px;font-weight:700;line-height:1.45;">&#8226;</td>
        <td style="vertical-align:top;padding:0 0 ${idx === itemsHtml.length - 1 ? 0 : 5}px 0;${proseStyle}">${item}</td>
      </tr>
    `
    )
    .join('');
  return `<table style="width:100%;border-collapse:collapse;table-layout:fixed;margin-bottom:${marginBottom}px;">${rows}</table>`;
}

/**
 * Renders a multi-column card grid where every card in the same row is a table cell,
 * guaranteeing pixel-exact equal heights and straight top/bottom border lines across every row.
 */
function equalHeightCardGridHtml(
  cards: EqualCardSpec[],
  cols: number,
  gapPx = 10,
  rowGapPx = 10
): string {
  const totalGaps = gapPx * (cols - 1);
  const baseColW = Math.floor((CONTENT_W - totalGaps) / cols);
  const remainder = CONTENT_W - totalGaps - baseColW * cols;
  const colWidths = Array.from({ length: cols }, (_, c) => baseColW + (c < remainder ? 1 : 0));

  const rowBlocks: string[] = [];
  for (let i = 0; i < cards.length; i += cols) {
    let rowCells = '';
    for (let c = 0; c < cols; c++) {
      if (c > 0) {
        rowCells += `<td style="width:${gapPx}px;padding:0;border:none;background:transparent;"></td>`;
      }
      const card = cards[i + c];
      const w = colWidths[c];
      if (!card) {
        rowCells += `<td style="width:${w}px;padding:0;border:none;background:transparent;"></td>`;
        continue;
      }

      const bg = card.bg ?? '#fffdf9';
      const borderColor = card.borderColor ?? '#e6dac2';
      const pad = card.padding ?? '11px 13px';
      const align = card.textAlign ?? 'left';

      if (card.accentLeftColor) {
        // Equal-height cell with full-height gold left bar clipped cleanly to border-radius
        rowCells += `
          <td style="width:${w}px;vertical-align:top;background:linear-gradient(90deg, ${card.accentLeftColor} 0px, ${card.accentLeftColor} 4px, ${bg} 4px, ${bg} 100%);border:1px solid ${borderColor};border-radius:8px;padding:11px 13px 11px 17px;text-align:${align};box-sizing:border-box;">
            ${card.contentHtml}
          </td>
        `;
      } else {
        rowCells += `
          <td style="width:${w}px;vertical-align:top;background:${bg};border:1px solid ${borderColor};border-radius:8px;padding:${pad};text-align:${align};box-sizing:border-box;">
            ${card.contentHtml}
          </td>
        `;
      }
    }

    const mb = i + cols < cards.length ? rowGapPx : 0;
    rowBlocks.push(
      `<table style="width:${CONTENT_W}px;border-collapse:separate;border-spacing:0;table-layout:fixed;margin-bottom:${mb}px;"><tr>${rowCells}</tr></table>`
    );
  }

  return rowBlocks.join('');
}

function infoCardSpec(
  label: string,
  value: string,
  isMl: boolean,
  sub?: string,
  white = false
): EqualCardSpec {
  const ls = isMl ? '0' : '0.6px';
  const tt = isMl ? 'none' : 'uppercase';
  return {
    bg: white ? '#fffdf9' : '#faf6f0',
    borderColor: white ? '#e5d8be' : '#eae0cc',
    padding: '9px 11px',
    contentHtml: `
      <div style="font-size:9px;font-weight:700;text-transform:${tt};letter-spacing:${ls};color:#8a785f;line-height:1.3;margin-bottom:3px;">${esc(label)}</div>
      <div style="font-size:12px;font-weight:600;color:#2c241b;line-height:1.38;word-break:break-word;">${esc(value)}</div>
      ${sub ? `<div style="font-size:9.8px;color:#6b5e4c;line-height:1.38;margin-top:2px;word-break:break-word;">${esc(sub)}</div>` : ''}
    `,
  };
}

function buildCoverPageHtml(
  report: PremiumHoroscopeReport,
  lang: ReportLanguage,
  logoDataUrl: string,
  qrDataUrl: string,
  headingFont: string,
  bodyFont: string
): string {
  const copy = REPORT_UI_COPY[lang];
  const isMl = lang === 'ml';
  const customerName = (report.customer.name || '').trim() || (isMl ? 'ജാതകൻ' : 'Valued Seeker');
  const tocHeading = isMl ? 'ഈ 10 ഭാഗങ്ങളുള്ള പ്രീമിയം പതിപ്പിൽ' : 'INSIDE THIS 10-SECTION EDITION';
  const brandSubline = isMl
    ? 'www.punyam.store • ആധികാരിക വേദ ജ്യോതിഷ പതിപ്പ്'
    : 'www.punyam.store • Authentic Sidereal Jyotisha Edition';

  const tocLeft = copy.chapters.slice(0, 5);
  const tocRight = copy.chapters.slice(5, 10);
  const tocItemCell = (ch: { num: number; label: string } | undefined, padSide: string) => {
    if (!ch) return `<td style="width:50%;padding:${padSide};"></td>`;
    const numStr = String(ch.num).padStart(2, '0');
    return `
      <td style="width:50%;padding:${padSide};vertical-align:middle;">
        <table style="width:100%;border-collapse:collapse;table-layout:fixed;">
          <tr>
            <td style="width:26px;vertical-align:middle;padding:0;">
              <div style="width:20px;height:18px;line-height:18px;border-radius:4px;background:#efe2c6;color:#8a5e1f;font-size:9.5px;font-weight:700;text-align:center;">${numStr}</div>
            </td>
            <td style="vertical-align:middle;font-size:11px;color:#3d352c;line-height:1.4;padding:0;">${esc(ch.label)}</td>
          </tr>
        </table>
      </td>
    `;
  };

  const tocRows = tocLeft
    .map(
      (ch, idx) => `
      <tr>
        ${tocItemCell(ch, '4px 10px 4px 0')}
        ${tocItemCell(tocRight[idx], '4px 0 4px 10px')}
      </tr>
    `
    )
    .join('');

  return `
    <div style="width:${PAGE_W}px;height:${PAGE_H}px;padding:26px;box-sizing:border-box;background:#ffffff;font-family:${bodyFont};color:#2c241b;overflow:hidden;">
      <div style="width:100%;height:100%;border:2px solid #b5843c;border-radius:8px;padding:10px;box-sizing:border-box;background:#faf3e4;">
        <div style="width:100%;height:100%;border:1px solid #d9bf8c;border-radius:4px;background:#fffdf9;padding:24px 30px 22px;box-sizing:border-box;">
          <table style="width:100%;height:100%;border-collapse:collapse;table-layout:fixed;">

            <!-- ROW 1: TOP HEADER BAR (Logo Left + Brand Identity + Report Stamp Right) -->
            <tr>
              <td style="height:1px;vertical-align:top;padding-bottom:16px;border-bottom:1.5px solid #dfc89e;">
                <table style="width:100%;border-collapse:collapse;table-layout:fixed;">
                  <tr>
                    <td style="width:66px;vertical-align:middle;padding:0;">
                      ${
                        logoDataUrl
                          ? `<img src="${logoDataUrl}" width="62" height="62" style="display:block;width:62px;height:62px;object-fit:contain;" />`
                          : `<div style="width:62px;height:62px;border-radius:31px;border:2px solid #b5843c;background:#fffdf9;line-height:58px;font-weight:700;font-size:11px;color:#9c6c26;text-align:center;">PUNYAM</div>`
                      }
                    </td>
                    <td style="vertical-align:middle;padding:0 12px 0 14px;text-align:left;">
                      <div style="font-size:11.5px;font-weight:700;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '2px'};color:#9c6c26;line-height:1.35;margin-bottom:3px;">
                        ${esc(copy.cover.eyebrow)}
                      </div>
                      <div style="font-size:10.5px;color:#6b5e4c;line-height:1.35;">
                        ${esc(brandSubline)}
                      </div>
                    </td>
                    <td style="width:195px;vertical-align:middle;text-align:right;padding:0;">
                      <div style="background:#faf3e4;border:1px solid #e1c58d;border-radius:7px;padding:7px 11px;text-align:right;box-sizing:border-box;">
                        <div style="font-size:8.5px;font-weight:700;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '0.8px'};color:#9c6c26;line-height:1.3;margin-bottom:2px;">
                          ${esc(copy.cover.reportId)}
                        </div>
                        <div style="font-size:10.8px;font-weight:700;color:#2c241b;line-height:1.3;">
                          ${esc(report.meta.reportId)}
                        </div>
                        <div style="font-size:9.2px;color:#6b5e4c;line-height:1.3;margin-top:2px;">
                          ${esc(report.meta.generatedDateFormatted)}
                        </div>
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- ROW 2: STRAIGHT ALIGNED COVER BODY (Title + Full-Width Customer Card + Full-Width Contents) -->
            <tr>
              <td style="vertical-align:middle;text-align:center;padding:22px 0;">

                <!-- Ornamental Gold Divider -->
                <table style="margin:0 auto 14px;border-collapse:collapse;">
                  <tr>
                    <td style="width:80px;border-bottom:1px solid #c7a15a;height:8px;"></td>
                    <td style="padding:0 12px;color:#b5843c;font-size:14px;line-height:1;">&#10022;</td>
                    <td style="width:80px;border-bottom:1px solid #c7a15a;height:8px;"></td>
                  </tr>
                </table>

                <!-- Report Title & Subtitle -->
                <div style="font-family:${headingFont};font-size:${isMl ? '25px' : '31px'};font-weight:700;color:#2c241b;line-height:1.26;letter-spacing:0;margin:0 auto 10px;max-width:600px;">
                  ${esc(copy.cover.title)}
                </div>
                <div style="font-size:12.5px;color:#6b5e4c;line-height:1.55;margin:0 auto 26px;max-width:550px;">
                  ${esc(copy.cover.subtitle)}
                </div>

                <!-- Full-Width Customer Card (exact same left/right alignment as Header, TOC & Footer) -->
                <div style="width:100%;margin:0 0 22px;background:#ffffff;border:1px solid #e0cea8;border-radius:10px;overflow:hidden;text-align:center;box-sizing:border-box;">
                  <div style="height:4px;background:#b5843c;width:100%;"></div>
                  <div style="padding:18px 24px 16px;">
                    <div style="font-size:10px;font-weight:700;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '1.8px'};color:#9c6c26;margin-bottom:6px;">
                      ${esc(copy.cover.preparedFor)}
                    </div>
                    <div style="font-family:${headingFont};font-size:28px;font-weight:700;color:#2c241b;line-height:1.28;letter-spacing:0;word-break:break-word;">
                      ${esc(customerName)}
                    </div>
                  </div>
                  <div style="background:#fcf8f0;border-top:1px solid #ece0c8;padding:11px 16px;">
                    <table style="width:100%;border-collapse:collapse;table-layout:fixed;">
                      <tr>
                        <td style="width:30%;vertical-align:top;padding:0 10px;border-right:1px solid #e7d9bc;text-align:center;">
                          <div style="font-size:8.5px;font-weight:700;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '0.7px'};color:#8a785f;margin-bottom:2px;">${esc(copy.welcome.fields.dob)}</div>
                          <div style="font-size:11.5px;font-weight:600;color:#2c241b;line-height:1.35;">${esc(report.customer.dobFormatted)}</div>
                        </td>
                        <td style="width:26%;vertical-align:top;padding:0 10px;border-right:1px solid #e7d9bc;text-align:center;">
                          <div style="font-size:8.5px;font-weight:700;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '0.7px'};color:#8a785f;margin-bottom:2px;">${esc(copy.welcome.fields.tob)}</div>
                          <div style="font-size:11.5px;font-weight:600;color:#2c241b;line-height:1.35;">${esc(report.customer.tobFormatted)}</div>
                        </td>
                        <td style="width:44%;vertical-align:top;padding:0 10px;text-align:center;">
                          <div style="font-size:8.5px;font-weight:700;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '0.7px'};color:#8a785f;margin-bottom:2px;">${esc(copy.welcome.fields.place)}</div>
                          <div style="font-size:11.5px;font-weight:600;color:#2c241b;line-height:1.35;word-break:break-word;">${esc(report.customer.place)}</div>
                        </td>
                      </tr>
                    </table>
                  </div>
                </div>

                <!-- Full-Width 10-Section Edition Overview -->
                <div style="width:100%;padding:14px 18px;box-sizing:border-box;background:#faf6f0;border:1px solid #e6dac2;border-radius:8px;text-align:left;">
                  <div style="font-size:9.8px;font-weight:700;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '1.4px'};color:#9c6c26;padding-bottom:7px;margin-bottom:7px;border-bottom:1px solid #e6dac2;">
                    ${esc(tocHeading)}
                  </div>
                  <table style="width:100%;border-collapse:collapse;table-layout:fixed;">
                    ${tocRows}
                  </table>
                </div>

              </td>
            </tr>

            <!-- ROW 3: BOTTOM METADATA + VERIFICATION QR CODE -->
            <tr>
              <td style="height:1px;vertical-align:bottom;padding-top:16px;border-top:1.5px solid #dfc89e;text-align:left;">
                <table style="width:100%;border-collapse:collapse;table-layout:fixed;">
                  <tr>
                    <td style="vertical-align:middle;padding-right:14px;">
                      <table style="width:100%;border-collapse:collapse;table-layout:fixed;">
                        <tr>
                          <td style="width:50%;padding:0 10px 9px 0;vertical-align:top;">
                            <div style="font-size:9px;font-weight:700;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '0.6px'};color:#8a785f;margin-bottom:2px;">${esc(copy.cover.generatedDate)}</div>
                            <div style="font-size:11.5px;font-weight:600;color:#2c241b;line-height:1.35;">${esc(report.meta.generatedDateFormatted)}</div>
                          </td>
                          <td style="width:50%;padding:0 0 9px 0;vertical-align:top;">
                            <div style="font-size:9px;font-weight:700;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '0.6px'};color:#8a785f;margin-bottom:2px;">${esc(copy.cover.reportId)}</div>
                            <div style="font-size:11.5px;font-weight:600;color:#2c241b;line-height:1.35;">${esc(report.meta.reportId)}</div>
                          </td>
                        </tr>
                        <tr>
                          <td style="width:50%;padding:0 10px 0 0;vertical-align:top;">
                            <div style="font-size:9px;font-weight:700;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '0.6px'};color:#8a785f;margin-bottom:2px;">${esc(copy.cover.ayanamsa)}</div>
                            <div style="font-size:11px;font-weight:600;color:#2c241b;line-height:1.35;">${esc(report.meta.ayanamsaName)}</div>
                          </td>
                          <td style="width:50%;padding:0;vertical-align:top;">
                            <div style="font-size:9px;font-weight:700;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '0.6px'};color:#8a785f;margin-bottom:2px;">${esc(copy.cover.engine)}</div>
                            <div style="font-size:11px;font-weight:600;color:#2c241b;line-height:1.35;">${esc(report.meta.dataSource)}</div>
                          </td>
                        </tr>
                      </table>
                    </td>
                    <td style="width:215px;vertical-align:middle;">
                      <div style="background:#ffffff;border:1px solid #e0cea8;border-radius:8px;padding:7px 9px;box-sizing:border-box;">
                        <table style="width:100%;border-collapse:collapse;table-layout:fixed;">
                          <tr>
                            <td style="width:76px;vertical-align:middle;padding-right:8px;">
                              ${qrDataUrl ? `<img src="${qrDataUrl}" width="70" height="70" style="display:block;width:70px;height:70px;" />` : ''}
                            </td>
                            <td style="vertical-align:middle;font-size:9.5px;color:#6b5e4c;line-height:1.38;">
                              <div style="font-weight:700;color:#9c6c26;font-size:10px;margin-bottom:2px;">${esc(copy.cover.verifiedTitle)}</div>
                              ${esc(copy.cover.verifiedSub)} ${esc(report.meta.reportId)}
                            </td>
                          </tr>
                        </table>
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </div>
      </div>
    </div>
  `;
}

function buildContentAtoms(
  report: PremiumHoroscopeReport,
  lang: ReportLanguage,
  northPng: string,
  southPng: string,
  headingFont: string
): PdfAtom[] {
  const copy = REPORT_UI_COPY[lang];
  const isMl = lang === 'ml';
  const proseStyle = `font-size:${isMl ? '11.2px' : '11.4px'};line-height:${isMl ? '1.66' : '1.56'};color:#4a4238;text-align:justify;text-align-last:left;letter-spacing:0;word-spacing:normal;margin:0;`;
  const proseCols = isMl ? 1 : 2;
  const atoms: PdfAtom[] = [];

  // 1. Welcome Note (with customer name clearly displayed)
  atoms.push({
    html: accentCardHtml(
      `
        <div style="font-family:${headingFont};font-size:${isMl ? '14.5px' : '15.5px'};font-weight:700;color:#9c6c26;margin-bottom:6px;letter-spacing:0;">${esc(copy.welcome.title)}</div>
        <p style="${proseStyle}">${esc(copy.welcome.paragraph(report.customer.name))}</p>
      `,
      { bg: '#fcf8f0', borderColor: '#e5d4b3', accentColor: '#b5843c', accentSide: 'left', padding: '13px 16px', marginBottom: 14 }
    ),
  });

  // 2. Customer Details (4x2 equal-height grid)
  atoms.push({
    html: `
      <div style="margin-bottom:16px;">
        ${subHeadingHtml(copy.welcome.customerHeading, headingFont, isMl, 0)}
        ${equalHeightCardGridHtml(
          [
            infoCardSpec(copy.welcome.fields.fullName, report.customer.name, isMl),
            infoCardSpec(copy.welcome.fields.dob, report.customer.dobFormatted, isMl),
            infoCardSpec(copy.welcome.fields.tob, report.customer.tobFormatted, isMl),
            infoCardSpec(copy.welcome.fields.place, report.customer.place, isMl),
            infoCardSpec(copy.welcome.fields.coords, report.customer.coordinatesDisplay, isMl),
            infoCardSpec(copy.welcome.fields.timezone, report.customer.timezone, isMl),
            infoCardSpec(copy.welcome.fields.gender, report.customer.gender, isMl),
            infoCardSpec(copy.welcome.fields.genDate, report.customer.generationDateFormatted, isMl),
          ],
          4,
          8,
          8
        )}
      </div>
    `,
  });

  // 3. Section 01 Header + Both North & South Indian Charts
  const legendHtml = isMl
    ? '<strong>സൂചിക:</strong> ലഗ്നം ജന്മലഗ്നം &bull; സൂ സൂര്യൻ &bull; ച ചന്ദ്രൻ &bull; കു കുജൻ &bull; ബു ബുധൻ &bull; ഗു ഗുരു &bull; ശു ശുക്രൻ &bull; ശ ശനി &bull; രാ രാഹു &bull; കേ കേതു &bull; * വക്രം'
    : '<strong>Legend:</strong> ASC Ascendant &bull; Su Sun &bull; Mo Moon &bull; Ma Mars &bull; Me Mercury &bull; Ju Jupiter &bull; Ve Venus &bull; Sa Saturn &bull; Ra Rahu &bull; Ke Ketu &bull; * Retrograde';

  atoms.push({
    keepWithNext: true,
    html: sectionHeaderHtml('01', copy.s1.eyebrow, copy.s1.title, headingFont, isMl),
  });

  atoms.push({
    html: `
      <div style="margin-bottom:14px;">
        ${equalHeightCardGridHtml(
          [
            {
              bg: '#fffdf9',
              borderColor: '#e5d8be',
              padding: '12px',
              textAlign: 'center',
              contentHtml: `
                <div style="font-size:10px;font-weight:700;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '0.6px'};color:#9c6c26;margin-bottom:8px;">${esc(copy.s1.northTitle)}</div>
                ${northPng ? `<img src="${northPng}" width="310" height="310" style="display:block;margin:0 auto;width:310px;height:310px;" />` : ''}
              `,
            },
            {
              bg: '#fffdf9',
              borderColor: '#e5d8be',
              padding: '12px',
              textAlign: 'center',
              contentHtml: `
                <div style="font-size:10px;font-weight:700;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '0.6px'};color:#9c6c26;margin-bottom:8px;">${esc(copy.s1.southTitle)}</div>
                ${southPng ? `<img src="${southPng}" width="310" height="310" style="display:block;margin:0 auto;width:310px;height:310px;" />` : ''}
              `,
            },
          ],
          2,
          12,
          10
        )}
        <div style="margin-top:8px;background:#faf6f0;border:1px solid #eae0cc;border-radius:6px;padding:7px 12px;text-align:center;font-size:9.8px;color:#6b5e4c;line-height:1.45;">
          ${legendHtml}
        </div>
      </div>
    `,
  });

  // 4. Basic Horoscope Summary (3x3 equal-height grid)
  atoms.push({
    html: `
      <div style="margin-bottom:14px;">
        ${subHeadingHtml(copy.s1.summaryHeading, headingFont, isMl, 2)}
        ${equalHeightCardGridHtml(
          [
            infoCardSpec(copy.s1.summaryLabels.lagna, `${report.summary.ascendantVedic} (${report.summary.ascendant})`, isMl, `${copy.s1.lordPrefix}: ${report.summary.ascendantLord} • ${report.summary.ascendantDegree}`),
            infoCardSpec(copy.s1.summaryLabels.moon, `${report.summary.moonSignVedic} (${report.summary.moonSign})`, isMl, `${copy.s1.lordPrefix}: ${report.summary.moonSignLord}`),
            infoCardSpec(copy.s1.summaryLabels.sun, `${report.summary.sunSignVedic} (${report.summary.sunSign})`, isMl, `${copy.s1.westernPrefix}: ${report.summary.westernZodiac}`),
            infoCardSpec(copy.s1.summaryLabels.nakshatra, report.summary.nakshatra, isMl, `${copy.s1.lordPrefix}: ${report.summary.nakshatraLord}`),
            infoCardSpec(copy.s1.summaryLabels.pada, copy.s1.summaryLabels.padaValue(report.summary.nakshatraPada), isMl, copy.s1.summaryLabels.quarterValue(report.summary.nakshatraPada)),
            infoCardSpec(copy.s1.summaryLabels.tithi, report.summary.birthTithi, isMl),
            infoCardSpec(copy.s1.summaryLabels.yoga, report.summary.birthYoga, isMl),
            infoCardSpec(copy.s1.summaryLabels.karana, report.summary.birthKarana, isMl),
            infoCardSpec(copy.s1.summaryLabels.weekday, report.summary.weekday, isMl),
          ],
          3,
          8,
          8
        )}
      </div>
    `,
  });

  // 5. Detailed Cosmological Analysis (4x3 equal-height grid)
  atoms.push({
    html: `
      <div style="margin-bottom:14px;">
        ${subHeadingHtml(copy.s1.cosmoHeading, headingFont, isMl, 2)}
        ${equalHeightCardGridHtml(
          copy.s1.cosmoLabels.map(([lbl, key]) => infoCardSpec(lbl, report.cosmological[key], isMl, undefined, true)),
          4,
          8,
          8
        )}
      </div>
    `,
  });

  // 6. Section 02: Planetary Positions Table (fixed colgroup widths, crisp borders)
  atoms.push({
    startNewPage: true,
    keepWithNext: true,
    html: sectionHeaderHtml('02', copy.s2.eyebrow, copy.s2.title, headingFont, isMl),
  });

  const isPositiveDignity = (d: string) => ['Exalted', 'Own Sign', 'ഉച്ചം', 'സ്വക്ഷേത്രം'].includes(d);
  const isNeutralDignity = (d: string) => ['Active', 'Neutral', 'നേർഗതി', 'സമം'].includes(d);

  const planetRows = report.planets
    .map((p, idx) => {
      const isLast = idx === report.planets.length - 1;
      const bdr = isLast ? '' : 'border-bottom:1px solid #f0e8d8;';
      const badge = !isNeutralDignity(p.dignity)
        ? pillHtml(
            `${p.dignity}${p.isRetrograde ? ' (R)' : ''}`,
            isPositiveDignity(p.dignity) ? 'green' : 'amber'
          )
        : pillHtml(p.isRetrograde ? copy.s2.retrograde : copy.s2.direct, p.isRetrograde ? 'gold' : 'muted');

      return `
        <tr>
          <td style="padding:8px 8px;${bdr}vertical-align:middle;"><strong>${esc(p.name)}</strong> <span style="color:#8a785f;font-size:9.8px;">(${esc(p.sanskritName)})</span></td>
          <td style="padding:8px 8px;${bdr}vertical-align:middle;">${esc(p.vedicSignName)} (${esc(p.signName)})</td>
          <td style="padding:8px 8px;${bdr}vertical-align:middle;">${esc(copy.s2.houseFormat(p.house))}</td>
          <td style="padding:8px 8px;${bdr}vertical-align:middle;white-space:nowrap;">${esc(p.dms)}</td>
          <td style="padding:8px 8px;${bdr}vertical-align:middle;">${esc(p.nakshatra)} (P${p.pada})</td>
          <td style="padding:8px 8px;${bdr}vertical-align:middle;">${badge}</td>
        </tr>
      `;
    })
    .join('');

  atoms.push({
    html: `
      <div style="margin-bottom:16px;">
        <p style="${proseStyle}margin-bottom:10px;">${esc(copy.s2.intro(report.meta.ayanamsaName))}</p>
        <div style="border:1px solid #e5dec9;border-radius:8px;overflow:hidden;">
          <table style="width:100%;border-collapse:collapse;table-layout:fixed;font-size:10.6px;">
            <colgroup>
              <col style="width:18%;" />
              <col style="width:20%;" />
              <col style="width:12%;" />
              <col style="width:13%;" />
              <col style="width:21%;" />
              <col style="width:16%;" />
            </colgroup>
            <thead>
              <tr style="background:#faf3e4;color:#8a5e1f;font-size:9.2px;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '0.5px'};">
                ${copy.s2.cols.map((c) => `<th style="padding:9px 8px;text-align:left;border-bottom:2px solid #e5d4b3;font-weight:700;">${esc(c)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              <tr style="background:#fdf6e7;font-weight:600;">
                <td style="padding:8px 8px;border-bottom:1px solid #f0e8d8;vertical-align:middle;"><strong>${esc(copy.s2.ascendantLabel)}</strong> <span style="color:#8a785f;font-size:9.8px;">(${esc(copy.s2.ascendantSub)})</span></td>
                <td style="padding:8px 8px;border-bottom:1px solid #f0e8d8;vertical-align:middle;">${esc(report.ascendant.vedicSignName)} (${esc(report.ascendant.signName)})</td>
                <td style="padding:8px 8px;border-bottom:1px solid #f0e8d8;vertical-align:middle;">${esc(copy.s2.houseFormat(1))}</td>
                <td style="padding:8px 8px;border-bottom:1px solid #f0e8d8;vertical-align:middle;white-space:nowrap;">${esc(report.ascendant.dms)}</td>
                <td style="padding:8px 8px;border-bottom:1px solid #f0e8d8;vertical-align:middle;">${esc(report.ascendant.nakshatra)} (P${report.ascendant.pada})</td>
                <td style="padding:8px 8px;border-bottom:1px solid #f0e8d8;vertical-align:middle;">${pillHtml(copy.s2.risingPoint, 'gold')}</td>
              </tr>
              ${planetRows}
            </tbody>
          </table>
        </div>
      </div>
    `,
  });

  // 7. Section 03: All 12 Houses (equal-height pairs in EN, full-width cards in ML)
  atoms.push({
    keepWithNext: true,
    html: `
      ${sectionHeaderHtml('03', copy.s3.eyebrow, copy.s3.title, headingFont, isMl)}
      ${subHeadingHtml(copy.s3.housesHeading, headingFont, isMl, 2)}
    `,
  });

  const makeHouseCard = (h: PremiumHoroscopeReport['houses'][number]): EqualCardSpec => ({
    bg: '#fffdf9',
    borderColor: '#e8dec8',
    padding: '11px 13px',
    contentHtml: `
      <table style="width:100%;border-collapse:collapse;margin-bottom:5px;">
        <tr>
          <td style="vertical-align:top;padding:0;">${pillHtml(`${copy.s3.housePrefix} ${h.houseNumber} • ${h.sanskritName}`, 'gold')}</td>
          <td style="text-align:right;vertical-align:top;padding:0 0 0 6px;">${h.occupants.length ? pillHtml(h.occupants.join(', '), 'amber', true) : ''}</td>
        </tr>
      </table>
      <div style="font-family:${headingFont};font-size:13.2px;font-weight:700;color:#2c241b;margin-bottom:3px;line-height:1.32;letter-spacing:0;">${esc(h.theme)}</div>
      <div style="font-size:10px;color:#7c6d58;margin-bottom:5px;line-height:1.35;">${esc(copy.s3.signLabel)}: <strong>${esc(h.vedicSignName)} (${esc(h.signName)})</strong> &bull; ${esc(copy.s3.lordLabel)}: <strong>${esc(h.lord)}</strong></div>
      <p style="${proseStyle}">${esc(h.summary)}</p>
    `,
  });

  for (let i = 0; i < report.houses.length; i += proseCols) {
    const slice = report.houses.slice(i, i + proseCols).map(makeHouseCard);
    atoms.push({
      html: `<div style="margin-bottom:10px;">${equalHeightCardGridHtml(slice, proseCols, 10, 10)}</div>`,
    });
  }

  // 8. Prominent Yogas
  atoms.push({
    keepWithNext: true,
    html: subHeadingHtml(copy.s3.yogasHeading, headingFont, isMl, 6),
  });

  const makeYogaCard = (y: PremiumHoroscopeReport['yogas'][number]): EqualCardSpec => ({
    bg: '#faf6f0',
    borderColor: '#e6dac2',
    accentLeftColor: '#b5843c',
    padding: '11px 13px',
    contentHtml: `
      <table style="width:100%;border-collapse:collapse;margin-bottom:5px;">
        <tr>
          <td style="font-family:${headingFont};font-size:13.2px;font-weight:700;color:#2c241b;vertical-align:top;padding:0 6px 0 0;line-height:1.3;letter-spacing:0;">${esc(y.name)}</td>
          <td style="text-align:right;vertical-align:top;padding:0;">${pillHtml(y.category, 'gold')}</td>
        </tr>
      </table>
      <div style="font-size:10px;color:#8a5e1f;font-weight:600;margin-bottom:4px;line-height:1.35;">${esc(y.formation)}</div>
      <p style="${proseStyle}">${esc(y.explanation)}</p>
    `,
  });

  for (let i = 0; i < report.yogas.length; i += proseCols) {
    const slice = report.yogas.slice(i, i + proseCols).map(makeYogaCard);
    atoms.push({
      html: `<div style="margin-bottom:10px;">${equalHeightCardGridHtml(slice, proseCols, 10, 10)}</div>`,
    });
  }

  // 9. Dosha Analysis & Meaning
  atoms.push({
    keepWithNext: true,
    html: `
      ${subHeadingHtml(copy.s3.doshasHeading, headingFont, isMl, 6)}
      <p style="${proseStyle}margin-bottom:10px;">${esc(copy.s3.doshasIntro)}</p>
    `,
  });

  const sevVariant = (sev: 'clear' | 'mild' | 'present') =>
    sev === 'clear' ? 'green' : sev === 'mild' ? 'amber' : 'red';

  const makeDoshaCard = (d: PremiumHoroscopeReport['doshas'][number]): EqualCardSpec => ({
    bg: '#fffdf9',
    borderColor: '#e6dac2',
    padding: '12px 14px',
    contentHtml: `
      <div style="border-bottom:1px solid #f0e8d8;padding-bottom:6px;margin-bottom:7px;">
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="font-family:${headingFont};font-size:13.2px;font-weight:700;color:#2c241b;vertical-align:middle;padding:0 6px 0 0;letter-spacing:0;">${esc(d.name)}</td>
            <td style="text-align:right;vertical-align:middle;padding:0;">${pillHtml(d.status, sevVariant(d.severity))}</td>
          </tr>
        </table>
      </div>
      <p style="${proseStyle}margin-bottom:5px;"><strong style="color:#8a5e1f;">${esc(copy.s3.findingLabel)}</strong> ${esc(d.summary)}</p>
      <p style="${proseStyle}margin-bottom:5px;"><strong style="color:#8a5e1f;">${esc(copy.s3.meaningLabel)}</strong> ${esc(d.meaning)}</p>
      <p style="${proseStyle}"><strong style="color:#8a5e1f;">${esc(copy.s3.guidanceLabel)}</strong> ${esc(d.guidance)}</p>
    `,
  });

  for (let i = 0; i < report.doshas.length; i += proseCols) {
    const slice = report.doshas.slice(i, i + proseCols).map(makeDoshaCard);
    atoms.push({
      html: `<div style="margin-bottom:10px;">${equalHeightCardGridHtml(slice, proseCols, 10, 10)}</div>`,
    });
  }

  // 10. Section 04: Career & Finances
  atoms.push({
    startNewPage: true,
    keepWithNext: true,
    html: sectionHeaderHtml('04', copy.s4.eyebrow, copy.s4.title, headingFont, isMl),
  });

  const careerSpec: EqualCardSpec = {
    bg: '#fffdf9',
    borderColor: '#e6dac2',
    padding: '14px 16px',
    contentHtml: `
      ${subHeadingHtml(copy.s4.careerHeading, headingFont, isMl, 0)}
      <p style="${proseStyle}margin-bottom:8px;">${esc(report.career.overview)}</p>
      <div style="font-size:9.5px;font-weight:700;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '0.6px'};color:#8a785f;margin-bottom:5px;">${esc(copy.s4.strengthsLabel)}</div>
      ${bulletTableHtml(report.career.strengths.map((s) => esc(s)), proseStyle, 8)}
      <div style="font-size:9.5px;font-weight:700;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '0.6px'};color:#8a785f;margin-bottom:5px;">${esc(copy.s4.directionsLabel)}</div>
      <div style="margin-bottom:8px;line-height:2;">${report.career.suitableDirections.map((d) => `<span style="margin-right:4px;">${pillHtml(d, 'gold', true)}</span>`).join('')}</div>
      <p style="${proseStyle}margin-bottom:5px;"><strong style="color:#8a5e1f;">${esc(copy.s4.businessLabel)}</strong> ${esc(report.career.businessVsEmployment)}</p>
      <p style="${proseStyle}"><strong style="color:#8a5e1f;">${esc(copy.s4.timingLabel)}</strong> ${esc(report.career.opportunityTiming)}</p>
    `,
  };

  const financeSpec: EqualCardSpec = {
    bg: '#fffdf9',
    borderColor: '#e6dac2',
    padding: '14px 16px',
    contentHtml: `
      ${subHeadingHtml(copy.s4.financeHeading, headingFont, isMl, 0)}
      <p style="${proseStyle}margin-bottom:8px;">${esc(report.finance.overview)}</p>
      ${bulletTableHtml(
        [
          `<strong style="color:#2c241b;">${esc(copy.s4.wealthLabel)}</strong> ${esc(report.finance.wealthIndicators)}`,
          `<strong style="color:#2c241b;">${esc(copy.s4.savingsLabel)}</strong> ${esc(report.finance.savingsTendencies)}`,
          `<strong style="color:#2c241b;">${esc(copy.s4.investmentLabel)}</strong> ${esc(report.finance.investmentOutlook)}`,
          `<strong style="color:#2c241b;">${esc(copy.s4.periodsLabel)}</strong> ${esc(report.finance.majorPeriods)}`,
        ],
        proseStyle
      )}
    `,
  };

  if (proseCols === 2) {
    atoms.push({ html: `<div style="margin-bottom:14px;">${equalHeightCardGridHtml([careerSpec, financeSpec], 2, 12, 10)}</div>` });
  } else {
    atoms.push({ html: `<div style="margin-bottom:10px;">${equalHeightCardGridHtml([careerSpec], 1, 0, 0)}</div>` });
    atoms.push({ html: `<div style="margin-bottom:14px;">${equalHeightCardGridHtml([financeSpec], 1, 0, 0)}</div>` });
  }

  // 11. Section 05: Relationships & Family
  atoms.push({
    keepWithNext: true,
    html: sectionHeaderHtml('05', copy.s5.eyebrow, copy.s5.title, headingFont, isMl),
  });

  const relSpec: EqualCardSpec = {
    bg: '#fffdf9',
    borderColor: '#e6dac2',
    padding: '14px 16px',
    contentHtml: `
      ${subHeadingHtml(copy.s5.marriageHeading, headingFont, isMl, 0)}
      <p style="${proseStyle}margin-bottom:7px;">${esc(report.relationships.overview)}</p>
      ${bulletTableHtml(
        [
          `<strong style="color:#2c241b;">${esc(copy.s5.compatLabel)}</strong> ${esc(report.relationships.compatibilityThemes)}`,
          `<strong style="color:#2c241b;">${esc(copy.s5.dynamicsLabel)}</strong> ${esc(report.relationships.partnershipDynamics)}`,
          `<strong style="color:#2c241b;">${esc(copy.s5.relGuidanceLabel)}</strong> ${esc(report.relationships.guidance)}`,
        ],
        proseStyle
      )}
    `,
  };

  const famSpec: EqualCardSpec = {
    bg: '#fffdf9',
    borderColor: '#e6dac2',
    padding: '14px 16px',
    contentHtml: `
      ${subHeadingHtml(copy.s5.familyHeading, headingFont, isMl, 0)}
      <p style="${proseStyle}margin-bottom:7px;">${esc(report.family.overview)}</p>
      ${bulletTableHtml(
        [
          `<strong style="color:#2c241b;">${esc(copy.s5.domesticLabel)}</strong> ${esc(report.family.domesticHarmony)}`,
          `<strong style="color:#2c241b;">${esc(copy.s5.childrenLabel)}</strong> ${esc(report.family.childrenObservations)}`,
        ],
        proseStyle
      )}
    `,
  };

  if (proseCols === 2) {
    atoms.push({ html: `<div style="margin-bottom:14px;">${equalHeightCardGridHtml([relSpec, famSpec], 2, 12, 10)}</div>` });
  } else {
    atoms.push({ html: `<div style="margin-bottom:10px;">${equalHeightCardGridHtml([relSpec], 1, 0, 0)}</div>` });
    atoms.push({ html: `<div style="margin-bottom:14px;">${equalHeightCardGridHtml([famSpec], 1, 0, 0)}</div>` });
  }

  // 12. Section 06: Health & Education
  atoms.push({
    keepWithNext: true,
    html: sectionHeaderHtml('06', copy.s6.eyebrow, copy.s6.title, headingFont, isMl),
  });

  const healthSpec: EqualCardSpec = {
    bg: '#fffdf9',
    borderColor: '#e6dac2',
    padding: '14px 16px',
    contentHtml: `
      ${subHeadingHtml(copy.s6.healthHeading, headingFont, isMl, 0)}
      <p style="${proseStyle}margin-bottom:7px;">${esc(report.health.overview)}</p>
      ${bulletTableHtml(
        [
          `<strong style="color:#2c241b;">${esc(copy.s6.constitutionLabel)}</strong> ${esc(report.health.constitutionalProfile)}`,
          `<strong style="color:#2c241b;">${esc(copy.s6.indicatorsLabel)}</strong> ${esc(report.health.areasToMind)}`,
          `<strong style="color:#2c241b;">${esc(copy.s6.mindfulPeriodsLabel)}</strong> ${esc(report.health.mindfulPeriods)}`,
        ],
        proseStyle,
        8
      )}
      <div style="background:#faf6f0;border:1px dashed #d4be96;border-radius:6px;padding:8px 10px;font-size:10px;color:#6b5e4c;line-height:1.5;text-align:justify;text-align-last:left;">
        <strong>${esc(copy.s6.wellnessNoteLabel)}</strong> ${esc(report.health.wellnessNote)}
      </div>
    `,
  };

  const eduSpec: EqualCardSpec = {
    bg: '#fffdf9',
    borderColor: '#e6dac2',
    padding: '14px 16px',
    contentHtml: `
      ${subHeadingHtml(copy.s6.eduHeading, headingFont, isMl, 0)}
      <p style="${proseStyle}margin-bottom:7px;">${esc(report.education.overview)}</p>
      ${bulletTableHtml(
        [
          `<strong style="color:#2c241b;">${esc(copy.s6.learningLabel)}</strong> ${esc(report.education.learningStrengths)}`,
          `<strong style="color:#2c241b;">${esc(copy.s6.higherEduLabel)}</strong> ${esc(report.education.higherEducation)}`,
          `<strong style="color:#2c241b;">${esc(copy.s6.skillsLabel)}</strong> ${esc(report.education.skillDevelopment)}`,
        ],
        proseStyle
      )}
    `,
  };

  if (proseCols === 2) {
    atoms.push({ html: `<div style="margin-bottom:14px;">${equalHeightCardGridHtml([healthSpec, eduSpec], 2, 12, 10)}</div>` });
  } else {
    atoms.push({ html: `<div style="margin-bottom:10px;">${equalHeightCardGridHtml([healthSpec], 1, 0, 0)}</div>` });
    atoms.push({ html: `<div style="margin-bottom:14px;">${equalHeightCardGridHtml([eduSpec], 1, 0, 0)}</div>` });
  }

  // 13. Section 07: Vimshottari Dasha
  atoms.push({
    startNewPage: true,
    keepWithNext: true,
    html: sectionHeaderHtml('07', copy.s7.eyebrow, copy.s7.title(report.dasha.system), headingFont, isMl),
  });

  // Note: Inside the padded dasha highlight box (padding 12px -> inner width 692px), use explicit percentage table
  const dashaCards = [
    infoCardSpec(copy.s7.currentMd, `${report.dasha.currentMahadasha.lord} (${report.dasha.currentMahadasha.sanskritName})`, isMl, `${report.dasha.currentMahadasha.startDate} – ${report.dasha.currentMahadasha.endDate}`, true),
    infoCardSpec(copy.s7.currentAd, `${report.dasha.currentAntardasha.lord} (${report.dasha.currentAntardasha.sanskritName})`, isMl, `${report.dasha.currentAntardasha.startDate} – ${report.dasha.currentAntardasha.endDate}`, true),
    infoCardSpec(copy.s7.remaining, report.dasha.remainingPeriod.mahadashaRemaining, isMl, `${copy.s7.adLeft}: ${report.dasha.remainingPeriod.antardashaRemaining}`, true),
    infoCardSpec(copy.s7.nextMd, `${report.dasha.nextMahadasha.lord} (${report.dasha.nextMahadasha.sanskritName})`, isMl, `${copy.s7.beginsPrefix} ${report.dasha.nextMahadasha.startDate}`, true),
  ];
  const dashaSummaryRow = dashaCards
    .map((c, idx) => {
      const spacer = idx > 0 ? '<td style="width:8px;padding:0;border:none;"></td>' : '';
      return `${spacer}<td style="width:24%;vertical-align:top;background:#fffdf9;border:1px solid #e5d8be;border-radius:8px;padding:9px 10px;box-sizing:border-box;">${c.contentHtml}</td>`;
    })
    .join('');

  atoms.push({
    html: `
      <div style="background:#faf3e4;border:1px solid #dfc89e;border-radius:8px;padding:12px;margin-bottom:12px;box-sizing:border-box;">
        <table style="width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;">
          <tr>${dashaSummaryRow}</tr>
        </table>
        <p style="${proseStyle}margin-top:10px;">
          <strong style="color:#8a5e1f;">${esc(copy.s7.activeThemeLabel)}</strong>
          ${esc(copy.s7.activeThemeBody(report.dasha.currentMahadasha.lord, report.dasha.currentMahadasha.theme, report.dasha.currentAntardasha.lord, report.dasha.currentAntardasha.theme))}
        </p>
      </div>
    `,
  });

  atoms.push({
    html: `
      <div style="margin-bottom:14px;">
        ${subHeadingHtml(copy.s7.timelineHeading, headingFont, isMl, 2)}
        <div style="border:1px solid #e5dec9;border-radius:8px;overflow:hidden;">
          <table style="width:100%;border-collapse:collapse;table-layout:fixed;font-size:10.4px;">
            <colgroup>
              <col style="width:23%;" />
              <col style="width:14%;" />
              <col style="width:14%;" />
              <col style="width:10%;" />
              <col style="width:39%;" />
            </colgroup>
            <thead>
              <tr style="background:#faf3e4;color:#8a5e1f;font-size:9.2px;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '0.5px'};">
                ${copy.s7.cols.map((c) => `<th style="padding:8px 7px;text-align:left;border-bottom:2px solid #e5d4b3;font-weight:700;">${esc(c)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${report.dasha.timeline
                .map((t, idx) => {
                  const bdr = idx === report.dasha.timeline.length - 1 ? '' : 'border-bottom:1px solid #f0e8d8;';
                  return `
                <tr style="${t.isCurrent ? 'background:#fdf6e7;font-weight:600;' : ''}">
                  <td style="padding:7px 7px;${bdr}vertical-align:middle;">
                    <strong>${esc(t.lord)}</strong> <span style="color:#8a785f;font-size:9.6px;">(${esc(t.sanskritName)})</span>
                    ${t.isCurrent ? `<div style="margin-top:3px;">${pillHtml(copy.s7.currentBadge, 'gold')}</div>` : ''}
                  </td>
                  <td style="padding:7px 7px;${bdr}vertical-align:middle;white-space:nowrap;">${esc(t.startDate)}</td>
                  <td style="padding:7px 7px;${bdr}vertical-align:middle;white-space:nowrap;">${esc(t.endDate)}</td>
                  <td style="padding:7px 7px;${bdr}vertical-align:middle;white-space:nowrap;">${t.durationYears} ${esc(copy.s7.yearsUnit)}</td>
                  <td style="padding:7px 7px;${bdr}vertical-align:middle;color:#4a4238;line-height:1.45;">${esc(t.theme)}</td>
                </tr>
              `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `,
  });

  // 14. Section 08: Transits, Favourable Elements & Panchang
  atoms.push({
    startNewPage: true,
    keepWithNext: true,
    html: sectionHeaderHtml('08', copy.s8.eyebrow, copy.s8.title, headingFont, isMl),
  });

  const toneVar = (t: 'Supportive' | 'Balanced' | 'Mindful') =>
    t === 'Supportive' ? 'green' : t === 'Mindful' ? 'amber' : 'gold';

  atoms.push({
    html: `
      <div style="margin-bottom:14px;">
        ${subHeadingHtml(copy.s8.transitsHeading(report.transits.asOfDate), headingFont, isMl, 0)}
        <p style="${proseStyle}margin-bottom:9px;">${esc(report.transits.overview)}</p>
        <div style="border:1px solid #e5dec9;border-radius:8px;overflow:hidden;">
          <table style="width:100%;border-collapse:collapse;table-layout:fixed;font-size:10.3px;">
            <colgroup>
              <col style="width:13%;" />
              <col style="width:18%;" />
              <col style="width:12%;" />
              <col style="width:14%;" />
              <col style="width:43%;" />
            </colgroup>
            <thead>
              <tr style="background:#faf3e4;color:#8a5e1f;font-size:9px;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '0.5px'};">
                ${copy.s8.transitCols.map((c) => `<th style="padding:8px 7px;text-align:left;border-bottom:2px solid #e5d4b3;font-weight:700;">${esc(c)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${report.transits.items
                .map((t, idx) => {
                  const bdr = idx === report.transits.items.length - 1 ? '' : 'border-bottom:1px solid #f0e8d8;';
                  return `
                <tr>
                  <td style="padding:7px 7px;${bdr}vertical-align:middle;"><strong>${esc(t.planet)}${t.isRetrograde ? ' (R)' : ''}</strong></td>
                  <td style="padding:7px 7px;${bdr}vertical-align:middle;">${esc(t.vedicSign)} (${esc(t.currentSign)})</td>
                  <td style="padding:7px 7px;${bdr}vertical-align:middle;">${esc(copy.s8.houseFromMoon(t.houseFromMoon))}</td>
                  <td style="padding:7px 7px;${bdr}vertical-align:middle;">${pillHtml(copy.s8.tones[t.tone], toneVar(t.tone))}</td>
                  <td style="padding:7px 7px;${bdr}vertical-align:middle;color:#4a4238;line-height:1.45;">${esc(t.impact)}</td>
                </tr>
              `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `,
  });

  const kvRow = (k: string, v: string, last = false) => `
    <tr>
      <td style="width:44%;padding:7px 8px 7px 0;${last ? '' : 'border-bottom:1px solid #eee5d5;'}font-size:10.8px;color:#7c6d58;vertical-align:top;">${esc(k)}</td>
      <td style="width:56%;padding:7px 0 7px 8px;${last ? '' : 'border-bottom:1px solid #eee5d5;'}font-size:10.8px;font-weight:600;color:#2c241b;text-align:right;vertical-align:top;word-break:break-word;">${esc(v)}</td>
    </tr>
  `;

  const favSpec: EqualCardSpec = {
    bg: '#fffdf9',
    borderColor: '#e6dac2',
    padding: '13px 15px',
    contentHtml: `
      ${subHeadingHtml(copy.s8.favourableHeading, headingFont, isMl, 0)}
      <table style="width:100%;border-collapse:collapse;table-layout:fixed;">
        ${kvRow(copy.s8.luckyColours, report.favourable.luckyColours.join(', '))}
        ${kvRow(copy.s8.luckyNumbers, report.favourable.luckyNumbers.join(', '))}
        ${kvRow(copy.s8.luckyDays, report.favourable.luckyDays.join(', '))}
        ${kvRow(copy.s8.favourableDirs, report.favourable.favourableDirections.join(', '))}
        ${kvRow(copy.s8.birthStone, report.favourable.birthStone)}
        ${kvRow(copy.s8.rulingDeity, report.favourable.rulingDeity, true)}
      </table>
    `,
  };

  const panchangSpec: EqualCardSpec = {
    bg: '#fffdf9',
    borderColor: '#e6dac2',
    padding: '13px 15px',
    contentHtml: `
      ${subHeadingHtml(copy.s8.panchangHeading, headingFont, isMl, 0)}
      <div style="font-size:9.8px;color:#7c6d58;margin-bottom:6px;line-height:1.4;">${esc(report.todayPanchang.dateFormatted)} &bull; ${esc(report.todayPanchang.weekday)} &bull; ${esc(report.todayPanchang.location)}</div>
      <table style="width:100%;border-collapse:collapse;table-layout:fixed;">
        ${kvRow(copy.s8.tithi, report.todayPanchang.tithi)}
        ${kvRow(copy.s8.nakshatra, `${report.todayPanchang.nakshatra} (${report.todayPanchang.nakshatraLord})`)}
        ${kvRow(copy.s8.yoga, report.todayPanchang.yoga)}
        ${kvRow(copy.s8.karana, report.todayPanchang.karana)}
        ${kvRow(copy.s8.sunrise, report.todayPanchang.sunrise)}
        ${kvRow(copy.s8.sunset, report.todayPanchang.sunset, true)}
      </table>
    `,
  };

  atoms.push({
    html: `<div style="margin-bottom:14px;">${equalHeightCardGridHtml([favSpec, panchangSpec], 2, 12, 10)}</div>`,
  });

  // 15. Section 09: General Guidance (granular atoms for balanced page breaks)
  atoms.push({
    startNewPage: true,
    keepWithNext: true,
    html: `
      ${sectionHeaderHtml('09', copy.s9.eyebrow, copy.s9.title, headingFont, isMl)}
      <p style="${proseStyle}margin-bottom:10px;">${esc(report.generalGuidance.opening)}</p>
    `,
  });

  report.generalGuidance.pillars.forEach((p) => {
    atoms.push({
      html: accentCardHtml(
        `
          <div style="font-family:${headingFont};font-size:13.4px;font-weight:700;color:#9c6c26;margin-bottom:4px;letter-spacing:0;">${esc(p.title)}</div>
          <p style="${proseStyle}">${esc(p.advice)}</p>
        `,
        { bg: '#faf6f0', borderColor: '#e5d8be', accentColor: '#b5843c', accentSide: 'left', padding: '11px 14px', marginBottom: 9 }
      ),
    });
  });

  atoms.push({
    html: `<p style="${proseStyle}font-style:italic;color:#6b5e4c;margin:2px 0 14px;">${esc(report.generalGuidance.closing)}</p>`,
  });

  // 16. Section 10: Consult an Expert, About Punyam & Disclaimer
  atoms.push({
    keepWithNext: true,
    html: sectionHeaderHtml('10', copy.s10.eyebrow, copy.s10.title, headingFont, isMl),
  });

  atoms.push({
    html: `
      <div style="background:#b5843c;color:#ffffff;border-radius:10px;padding:22px 26px;text-align:center;margin-bottom:12px;">
        <div style="font-family:${headingFont};font-size:${isMl ? '18px' : '20px'};font-weight:700;color:#ffffff;margin-bottom:8px;letter-spacing:0;">${esc(copy.s10.ctaHeading)}</div>
        <div style="font-size:12px;line-height:1.65;color:#fffaf0;max-width:560px;margin:0 auto 14px;">&ldquo;${esc(copy.s10.ctaQuote)}&rdquo;</div>
        <div style="display:inline-block;background:#ffffff;color:#8a5e1f;font-weight:700;font-size:11px;letter-spacing:${isMl ? '0' : '0.6px'};text-transform:${isMl ? 'none' : 'uppercase'};padding:9px 22px;border-radius:6px;">${esc(copy.s10.ctaButton)}</div>
      </div>
    `,
  });

  atoms.push({
    html: `
      <div style="background:#faf6f0;border:1px solid #e5dec9;border-radius:8px;padding:13px 16px;margin-bottom:10px;">
        ${subHeadingHtml(copy.s10.aboutHeading, headingFont, isMl, 0)}
        <p style="${proseStyle}">${esc(copy.s10.aboutText)}</p>
      </div>
    `,
  });

  atoms.push({
    html: `
      <div style="background:#f7f5f0;border:1px solid #e5e0d5;border-radius:8px;padding:12px 15px;font-size:10.3px;color:#6b6359;line-height:1.58;text-align:justify;text-align-last:left;letter-spacing:0;">
        <strong style="color:#4a4238;">${esc(copy.s10.disclaimerLabel)}</strong> ${esc(copy.s10.disclaimerText)} ${esc(copy.s10.reportIdLabel)} <strong style="color:#4a4238;">${esc(report.meta.reportId)}</strong>.
      </div>
    `,
  });

  return atoms;
}

function wrapInteriorPageHtml(
  innerHtml: string,
  report: PremiumHoroscopeReport,
  lang: ReportLanguage,
  pageNumber: number,
  totalPages: number,
  bodyFont: string
): string {
  const copy = REPORT_UI_COPY[lang];
  const isMl = lang === 'ml';
  const customerName = (report.customer.name || '').trim() || (isMl ? 'ജാതകൻ' : 'Valued Seeker');
  const pageLabel = isMl ? `പേജ് ${pageNumber} / ${totalPages}` : `Page ${pageNumber} of ${totalPages}`;

  return `
    <div style="width:${PAGE_W}px;height:${PAGE_H}px;background:#ffffff;box-sizing:border-box;font-family:${bodyFont};color:#2c241b;overflow:hidden;">
      <table style="width:${PAGE_W}px;height:${PAGE_H}px;border-collapse:collapse;table-layout:fixed;">
        <!-- Top Gold Accent Strip -->
        <tr>
          <td style="height:4px;background:#b5843c;padding:0;"></td>
        </tr>
        <!-- Running Header -->
        <tr>
          <td style="height:42px;padding:14px ${PAD_X}px 6px;vertical-align:top;">
            <table style="width:100%;border-collapse:collapse;border-bottom:1px solid #e3d5b8;">
              <tr>
                <td style="padding-bottom:7px;font-size:9.5px;font-weight:700;text-transform:${isMl ? 'none' : 'uppercase'};letter-spacing:${isMl ? '0' : '0.9px'};color:#9c6c26;">
                  ${esc(copy.cover.title)}
                </td>
                <td style="padding-bottom:7px;font-size:9.5px;font-weight:600;color:#5c5346;text-align:right;">
                  ${esc(customerName)} &bull; ${esc(report.meta.reportId)}
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <!-- Main Page Content -->
        <tr>
          <td style="padding:8px ${PAD_X}px 8px;vertical-align:top;">
            ${innerHtml}
          </td>
        </tr>
        <!-- Running Footer -->
        <tr>
          <td style="height:40px;padding:0 ${PAD_X}px 18px;vertical-align:bottom;">
            <table style="width:100%;border-collapse:collapse;border-top:1px solid #e3d5b8;">
              <tr>
                <td style="padding-top:7px;font-size:9.5px;color:#7c6d58;">
                  ${esc(copy.cover.preparedFor)}: <strong style="color:#4a4238;">${esc(customerName)}</strong>
                </td>
                <td style="padding-top:7px;font-size:9.5px;font-weight:600;color:#9c6c26;text-align:right;">
                  ${esc(pageLabel)}
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>
  `;
}

// ============================================================================
// MAIN PUBLIC EXPORT FUNCTION (EXACT A4 PER-PAGE COMPOSER)
// ============================================================================

export async function exportPremiumHoroscopePdf(
  baseReport: PremiumHoroscopeReport,
  language: ReportLanguage
): Promise<void> {
  if (typeof document === 'undefined') return;

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const localized = localizeHoroscopeReport(baseReport, language);
  const headingFont =
    language === 'ml'
      ? "'Noto Serif Malayalam', 'Noto Sans Malayalam', 'Nirmala UI', Georgia, serif"
      : "'Playfair Display', Georgia, 'Times New Roman', serif";
  const bodyFont =
    language === 'ml'
      ? "'Noto Sans Malayalam', 'Nirmala UI', 'Inter', sans-serif"
      : "'Inter', 'Segoe UI', Arial, sans-serif";

  // Preload Punyam logo + rasterize North/South Kundli charts & QR code via native browser SVG engine
  const [logoDataUrl, qrDataUrl, northPng, southPng] = await Promise.all([
    fetchImageAsDataUrl('/logoo.jpeg'),
    svgMarkupToPngDataUrl(buildQrSvgMarkup(localized.meta.verificationUrl, 144), 144, 144),
    svgMarkupToPngDataUrl(
      buildNorthChartSvgMarkup(localized.ascendant.signIndex, localized.planets, language),
      320,
      320
    ),
    svgMarkupToPngDataUrl(
      buildSouthChartSvgMarkup(
        localized.ascendant.signIndex,
        language === 'ml'
          ? localized.summary.ascendantVedic
          : `${localized.summary.ascendantVedic} (${localized.summary.ascendant})`,
        language === 'ml'
          ? localized.summary.moonSignVedic
          : `${localized.summary.moonSignVedic} (${localized.summary.moonSign})`,
        localized.planets,
        language
      ),
      320,
      320
    ),
  ]);

  const atoms = buildContentAtoms(localized, language, northPng, southPng, headingFont);

  // Off-screen isolated stage for exact DOM height measurement & per-page rendering
  const stage = document.createElement('div');
  stage.setAttribute('data-punyam-pdf-stage', 'true');
  stage.setAttribute('aria-hidden', 'true');
  stage.style.position = 'fixed';
  stage.style.left = '-14000px';
  stage.style.top = '0';
  stage.style.width = `${PAGE_W}px`;
  stage.style.background = '#ffffff';
  stage.style.zIndex = '-1';
  stage.style.pointerEvents = 'none';
  document.body.appendChild(stage);

  try {
    // 1. Measure exact rendered pixel height of every atom at exact 718px content width
    const measureHost = document.createElement('div');
    measureHost.style.width = `${CONTENT_W}px`;
    measureHost.style.fontFamily = bodyFont;
    measureHost.style.color = '#2c241b';
    measureHost.style.boxSizing = 'border-box';
    stage.appendChild(measureHost);

    const heights: number[] = [];
    for (const atom of atoms) {
      const box = document.createElement('div');
      box.style.width = `${CONTENT_W}px`;
      box.style.boxSizing = 'border-box';
      box.style.overflow = 'visible';
      box.innerHTML = atom.html;
      measureHost.appendChild(box);
      heights.push(Math.ceil(box.getBoundingClientRect().height));
    }
    stage.removeChild(measureHost);

    // 2. Pack atoms into discrete A4 pages (zero sliced text lines, zero orphan headings)
    const interiorPages: string[][] = [];
    let currentBucket: string[] = [];
    let currentH = 0;

    for (let i = 0; i < atoms.length; i++) {
      const atom = atoms[i];
      const h = heights[i];
      const nextH = atom.keepWithNext && i + 1 < atoms.length ? heights[i + 1] : 0;
      const needed = h + nextH;

      const mustBreak =
        currentBucket.length > 0 && (atom.startNewPage || currentH + needed > MAX_BODY_H);

      if (mustBreak) {
        interiorPages.push(currentBucket);
        currentBucket = [];
        currentH = 0;
      }

      currentBucket.push(atom.html);
      currentH += h;
    }
    if (currentBucket.length > 0) {
      interiorPages.push(currentBucket);
    }

    const totalPages = 1 + interiorPages.length;

    // 3. Load html2canvas & jsPDF and capture each A4 page cleanly at exact (0,0) coordinates
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import('html2canvas'),
      import('jspdf'),
    ]);

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pageHtmlList: string[] = [
      buildCoverPageHtml(localized, language, logoDataUrl, qrDataUrl, headingFont, bodyFont),
      ...interiorPages.map((chunks, idx) =>
        wrapInteriorPageHtml(chunks.join(''), localized, language, idx + 2, totalPages, bodyFont)
      ),
    ];

    for (let pIdx = 0; pIdx < pageHtmlList.length; pIdx++) {
      stage.innerHTML = pageHtmlList[pIdx];
      const pageEl = stage.firstElementChild as HTMLElement;
      if (!pageEl) continue;

      const canvas = await html2canvas(pageEl, {
        scale: 2,
        width: PAGE_W,
        height: PAGE_H,
        windowWidth: PAGE_W,
        windowHeight: PAGE_H,
        x: 0,
        y: 0,
        scrollX: 0,
        scrollY: 0,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        onclone: (clonedDoc, clonedEl) => {
          // Reset cloned document cleanly so page scroll, sticky headers, or mobile CSS never shift the capture
          clonedDoc.documentElement.style.margin = '0';
          clonedDoc.documentElement.style.padding = '0';
          clonedDoc.documentElement.style.width = `${PAGE_W}px`;
          clonedDoc.documentElement.style.height = `${PAGE_H}px`;
          clonedDoc.documentElement.style.overflow = 'hidden';

          clonedDoc.body.style.margin = '0';
          clonedDoc.body.style.padding = '0';
          clonedDoc.body.style.width = `${PAGE_W}px`;
          clonedDoc.body.style.height = `${PAGE_H}px`;
          clonedDoc.body.style.overflow = 'hidden';
          clonedDoc.body.style.background = '#ffffff';

          const clonedStage = clonedDoc.querySelector('[data-punyam-pdf-stage="true"]') as HTMLElement | null;
          Array.from(clonedDoc.body.children).forEach((child) => {
            if (child !== clonedStage && child instanceof HTMLElement) {
              child.style.display = 'none';
            }
          });

          if (clonedStage) {
            clonedStage.style.position = 'static';
            clonedStage.style.left = '0';
            clonedStage.style.top = '0';
            clonedStage.style.margin = '0';
            clonedStage.style.padding = '0';
            clonedStage.style.width = `${PAGE_W}px`;
            clonedStage.style.height = `${PAGE_H}px`;
            clonedStage.style.zIndex = '1';
          }

          clonedEl.style.margin = '0';
        },
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      if (pIdx > 0) pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
    }

    // Preserve customer name cleanly (including Malayalam / Unicode names)
    const rawName = (baseReport.customer.name || '').trim();
    const safeName = rawName
      .replace(/[\\/:*?"<>|]+/g, '')
      .replace(/\s+/g, '_')
      .replace(/^_+|_+$/g, '');
    const filePrefix = safeName || 'Punyam';
    const langSuffix = language === 'ml' ? 'Malayalam' : 'English';

    pdf.save(`${filePrefix}_Punyam_Vedic_Horoscope_${langSuffix}.pdf`);
  } finally {
    if (stage.parentNode) {
      stage.parentNode.removeChild(stage);
    }
  }
}
