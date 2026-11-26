// DompetKeluarga — charts drawn as inline SVG, no libraries, no network.
// Both charts take plain numbers in and return an SVG string.

import { categoryColor } from './data.js';

// Donut chart: one ring segment per category, sized by its share of the
// month's spending. Returns the SVG markup for the given entries, where
// each entry is { name, amount }.
export function donutChart(entries) {
  const total = entries.reduce((sum, e) => sum + e.amount, 0) || 1;
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const segments = entries
    .filter((e) => e.amount > 0)
    .map((e) => {
      const frac = e.amount / total;
      const len = Math.max(frac * circumference - 2, 1);
      const svg = `<circle cx="90" cy="90" r="${radius}" fill="none" stroke="${categoryColor(e.name)}" stroke-width="30" stroke-dasharray="${len.toFixed(2)} ${circumference.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" />`;
      offset += frac * circumference;
      return svg;
    })
    .join('');
  const totalLabel = '$' + Math.round(total).toLocaleString('en-US');
  return `<svg width="180" height="180" viewBox="0 0 180 180" role="presentation">
    <circle cx="90" cy="90" r="${radius}" fill="none" stroke="#edf1ee" stroke-width="30" />
    ${segments}
    <text x="90" y="80" text-anchor="middle" font-size="19" font-weight="800" fill="#153f30">${totalLabel}</text>
    <text x="90" y="99" text-anchor="middle" font-size="12" fill="#5d6d64">spent in</text>
    <text x="90" y="115" text-anchor="middle" font-size="12" fill="#5d6d64">November</text>
  </svg>`;
}

// Monthly bar chart: one bar per month from the family's transactions,
// plus a dashed horizontal line for the $6,800 monthly income.
// months is [{ label, spent }] in order; income is the dashed-line value.
export function monthlyBarChart(months, income) {
  const width = 880;
  const height = 340;
  const padLeft = 64;
  const padBottom = 36;
  const padTop = 26;
  const plotW = width - padLeft - 16;
  const plotH = height - padTop - padBottom;
  const maxValue = Math.max(income * 1.12, ...months.map((m) => m.spent));
  const y = (v) => padTop + plotH - (v / maxValue) * plotH;
  const slot = plotW / months.length;
  const barW = Math.min(64, slot * 0.58);

  const gridlines = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const value = maxValue * f;
    const gy = y(value);
    return `<line x1="${padLeft}" y1="${gy}" x2="${width - 16}" y2="${gy}" stroke="#e6ebe7" stroke-width="1" />
      <text x="${padLeft - 8}" y="${gy + 4}" text-anchor="end" font-size="12" fill="#5d6d64">$${Math.round(value).toLocaleString('en-US')}</text>`;
  }).join('');

  const bars = months.map((m, i) => {
    const cx = padLeft + slot * i + slot / 2;
    const top = y(m.spent);
    return `<rect x="${(cx - barW / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${barW}" height="${(padTop + plotH - top).toFixed(1)}" rx="5" fill="#1f5c46" />
      <text x="${cx.toFixed(1)}" y="${(top - 8).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#153f30">$${Math.round(m.spent).toLocaleString('en-US')}</text>
      <text x="${cx.toFixed(1)}" y="${height - 12}" text-anchor="middle" font-size="13" fill="#22302a">${m.label}</text>`;
  }).join('');

  const incomeY = y(income);
  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="presentation">
    ${gridlines}
    ${bars}
    <line x1="${padLeft}" y1="${incomeY.toFixed(1)}" x2="${width - 16}" y2="${incomeY.toFixed(1)}" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="9 6" />
    <text x="${width - 20}" y="${(incomeY - 8).toFixed(1)}" text-anchor="end" font-size="12" font-weight="700" fill="#c0392b">Income $6,800</text>
  </svg>`;
}
