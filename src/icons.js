// Small, consistent inline icon set. Every control is paired with a visible text label.
const paths = {
  map: '<path d="M3 6.5 8 4l8 3 5-2.5v13L16 20l-8-3-5 2.5z"/><path d="M8 4v13m8-10v13"/>',
  diary: '<path d="M5 4.5h14v16H5z"/><path d="M8 4.5v16M11 9h5m-5 4h5m-5 4h4"/>',
  evidence: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M8 10h5m-2.5-2.5v5"/>',
  deduction: '<path d="M4 5h6v6H4zM14 13h6v6h-6z"/><path d="m10 8 4 5M10 13l4-5M7 11v4h7"/><circle cx="7" cy="18" r="2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.7 2.9-.2-.1a1.7 1.7 0 0 0-1.8-.1 1.7 1.7 0 0 0-.9 1.5v.2H9.8v-.2a1.7 1.7 0 0 0-.9-1.5 1.7 1.7 0 0 0-1.8.1l-.2.1-1.7-2.9.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.4-1H4v-3.4h.2a1.7 1.7 0 0 0 1.4-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.7-2.9.2.1a1.7 1.7 0 0 0 1.8.1 1.7 1.7 0 0 0 .9-1.5v-.2h5.4v.2a1.7 1.7 0 0 0 .9 1.5 1.7 1.7 0 0 0 1.8-.1l.2-.1 1.7 2.9-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.4 1h.2V14h-.2a1.7 1.7 0 0 0-1.4 1z"/>',
  home: '<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-6h6v6"/>',
  hint: '<path d="M9 18h6m-5 3h4m-2-20a7 7 0 0 0-4 12.7c.8.6 1.3 1.4 1.5 2.3h5c.2-.9.7-1.7 1.5-2.3A7 7 0 0 0 12 1z"/>',
  house: '<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-6h6v6"/>',
  flower: '<path d="M12 12c-4-1-6-4-4-7 2-2 4 0 4 3 0-3 2-5 4-3 2 3 0 6-4 7z"/><path d="M12 12c-1 4-4 6-7 4-2-2 0-4 3-4-3 0-5-2-3-4 3-2 6 0 7 4zm0 0c4-1 6-4 4-7-2-2-4 0-4 3 0-3-2-5-4-3-2 3 0 6 4 7z"/><path d="M12 12c1 4 4 6 7 4 2-2 0-4-3-4 3 0 5-2 3-4-3-2-6 0-7 4zM12 15v7"/>',
  lab: '<path d="M9 3h6m-5 0v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7 15h10"/>',
  animal: '<path d="M5 13c-1-3 0-6 3-6 2 0 3 2 4 2s2-2 4-2c3 0 4 3 3 6l-2 6H7z"/><path d="M8 7 6 4m10 3 2-3M9 13h.1M15 13h.1"/>',
  gate: '<path d="M4 21V6l8-3 8 3v15M4 10h16M7 10v11m5-11v11m5-11v11"/><path d="M2 21h20"/>',
  needle: '<path d="m4 20 13-13m-2-2 4 4m-3-6 4 4M3 21l5-1-4-4z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0m0-12a3 3 0 0 1 0 6m1 1a5 5 0 0 1 5 5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  note: '<path d="M5 3h14v18H5z"/><path d="M8 8h8m-8 4h8m-8 4h5"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>'
};

export function icon(name, size = 19) {
  const body = paths[name] || paths.info;
  return `<svg class="ui-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}

export function locationIcon(locationId) {
  if (locationId.includes('nursery')) return icon('flower', 18);
  if (locationId.includes('laboratory')) return icon('lab', 18);
  if (locationId.includes('shed')) return icon('animal', 18);
  if (locationId.includes('tailoring')) return icon('needle', 18);
  if (locationId.includes('gate')) return icon('gate', 18);
  if (locationId.includes('quarters')) return icon('home', 18);
  return icon('house', 18);
}
