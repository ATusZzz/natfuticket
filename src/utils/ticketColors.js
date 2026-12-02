const palette = [
  { accent: '#A93624', background: '#FAE8E1' },
  { accent: '#A75B00', background: '#FFF1DA' },
  { accent: '#2459B4', background: '#E8F0FF' },
  { accent: '#7041AC', background: '#F0EAFE' },
  { accent: '#087455', background: '#E2F5EC' },
  { accent: '#216D64', background: '#E1F2EF' },
  { accent: '#9B3C48', background: '#FCE9ED' },
  { accent: '#795E18', background: '#F7F1D9' },
];

export function ticketColor(ticketTypeId) {
  const id = String(ticketTypeId ?? '');
  const index = /^\d+$/.test(id)
    ? Math.max(0, Number(id) - 1) % palette.length
    : [...id].reduce((hash, char) => (hash * 31 + char.codePointAt(0)) % palette.length, 0);
  return palette[index];
}
