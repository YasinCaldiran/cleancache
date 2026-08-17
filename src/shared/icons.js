

const icons = {
  
  refresh: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M3.5 10A6.5 6.5 0 1 0 10 3.5a6.5 6.5 0 0 0-4.5 1.8L3.5 3.5"/>
    <polyline points="3.5 3.5 3.5 7.5 7.5 7.5"/>
  </svg>`,

  
  hardRefresh: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M3.5 10A6.5 6.5 0 1 0 10 3.5a6.5 6.5 0 0 0-4.5 1.8L3.5 3.5"/>
    <polyline points="3.5 3.5 3.5 7.5 7.5 7.5"/>
    <path d="M10 7l-1.5 3h3L10 13" stroke-width="1.5"/>
  </svg>`,

  
  broom: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M4 16l4-4 7-8a1.414 1.414 0 0 0-2-2L5 9l-4 4 3 3z"/>
    <path d="M4 16l-1 2h4l-3-2z"/>
  </svg>`,

  
  trash: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="4 6 16 6"/>
    <path d="M7 6V4h6v2"/>
    <path d="M5 6l1 11a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-11"/>
    <line x1="10" y1="10" x2="10" y2="14"/>
    <line x1="7.5" y1="10" x2="7.8" y2="14"/>
    <line x1="12.5" y1="10" x2="12.2" y2="14"/>
  </svg>`,

  
  database: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <ellipse cx="10" cy="5" rx="7" ry="2.5"/>
    <path d="M3 5v4c0 1.38 3.13 2.5 7 2.5S17 10.38 17 9V5"/>
    <path d="M3 9v4c0 1.38 3.13 2.5 7 2.5S17 14.38 17 13V9"/>
  </svg>`,

  
  cookie: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="10" cy="10" r="7"/>
    <circle cx="8" cy="8" r="1" fill="currentColor"/>
    <circle cx="12" cy="11" r="1" fill="currentColor"/>
    <circle cx="9" cy="13" r="1" fill="currentColor"/>
    <path d="M13 6a1 1 0 0 1 1-1"/>
  </svg>`,

  
  shield: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M10 2L4 5v5c0 4 3 7 6 8 3-1 6-4 6-8V5l-6-3z"/>
  </svg>`,

  
  browser: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="2" y="3" width="16" height="14" rx="2"/>
    <line x1="2" y1="7" x2="18" y2="7"/>
    <circle cx="5" cy="5" r="0.75" fill="currentColor"/>
    <circle cx="8" cy="5" r="0.75" fill="currentColor"/>
  </svg>`,

  
  history: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M3.5 10A6.5 6.5 0 1 0 10 3.5a6.5 6.5 0 0 0-4.5 1.8L3.5 3.5"/>
    <polyline points="3.5 3.5 3.5 7.5 7.5 7.5"/>
    <polyline points="10 7 10 10 12.5 12.5"/>
  </svg>`,

  
  download: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M10 3v9"/>
    <polyline points="6 9 10 13 14 9"/>
    <path d="M3 15h14a1 1 0 0 1 0 2H3a1 1 0 0 1 0-2z"/>
  </svg>`,

  
  settings: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="10" cy="10" r="2.5"/>
    <path d="M10 2.5a1 1 0 0 1 .97.76l.33 1.32a5.5 5.5 0 0 1 1.19.69l1.3-.38a1 1 0 0 1 1.18.49l.5.87a1 1 0 0 1-.22 1.24l-1.01.85a5.5 5.5 0 0 1 0 1.36l1.01.85a1 1 0 0 1 .22 1.24l-.5.87a1 1 0 0 1-1.18.49l-1.3-.38a5.5 5.5 0 0 1-1.19.69l-.33 1.32A1 1 0 0 1 10 17.5a1 1 0 0 1-.97-.76l-.33-1.32a5.5 5.5 0 0 1-1.19-.69l-1.3.38a1 1 0 0 1-1.18-.49l-.5-.87a1 1 0 0 1 .22-1.24l1.01-.85a5.5 5.5 0 0 1 0-1.36l-1.01-.85a1 1 0 0 1-.22-1.24l.5-.87a1 1 0 0 1 1.18-.49l1.3.38a5.5 5.5 0 0 1 1.19-.69l.33-1.32A1 1 0 0 1 10 2.5z"/>
  </svg>`,

  
  moon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M17 11a7 7 0 1 1-8-8 5 5 0 0 0 8 8z"/>
  </svg>`,

  
  sun: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="10" cy="10" r="3.5"/>
    <line x1="10" y1="2" x2="10" y2="4"/>
    <line x1="10" y1="16" x2="10" y2="18"/>
    <line x1="2" y1="10" x2="4" y2="10"/>
    <line x1="16" y1="10" x2="18" y2="10"/>
    <line x1="4.1" y1="4.1" x2="5.5" y2="5.5"/>
    <line x1="14.5" y1="14.5" x2="15.9" y2="15.9"/>
    <line x1="4.1" y1="15.9" x2="5.5" y2="14.5"/>
    <line x1="14.5" y1="5.5" x2="15.9" y2="4.1"/>
  </svg>`,

  
  monitor: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="2" y="3" width="16" height="11" rx="2"/>
    <line x1="7" y1="17" x2="13" y2="17"/>
    <line x1="10" y1="14" x2="10" y2="17"/>
  </svg>`,

  
  warning: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M10 3L2 17h16L10 3z"/>
    <line x1="10" y1="10" x2="10" y2="13"/>
    <circle cx="10" cy="15.5" r="0.5" fill="currentColor"/>
  </svg>`,

  
  check: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="4 10 8 14 16 6"/>
  </svg>`,

  
  x: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <line x1="5" y1="5" x2="15" y2="15"/>
    <line x1="15" y1="5" x2="5" y2="15"/>
  </svg>`,

  
  chevronRight: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="7 4 13 10 7 16"/>
  </svg>`,

  
  chevronDown: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="4 7 10 13 16 7"/>
  </svg>`,

  
  chevronUp: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="4 13 10 7 16 13"/>
  </svg>`,

  
  plus: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
    <line x1="10" y1="4" x2="10" y2="16"/>
    <line x1="4" y1="10" x2="16" y2="10"/>
  </svg>`,

  
  info: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="10" cy="10" r="8"/>
    <line x1="10" y1="9" x2="10" y2="14"/>
    <circle cx="10" cy="6.5" r="0.5" fill="currentColor"/>
  </svg>`,

  
  lock: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="4" y="9" width="12" height="9" rx="1.5"/>
    <path d="M7 9V6a3 3 0 0 1 6 0v3"/>
  </svg>`,

  
  bolt: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M11 2L4 11h7l-2 7 9-10h-7l2-6z"/>
  </svg>`,

  
  serviceWorker: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="5 7 2 10 5 13"/>
    <polyline points="15 7 18 10 15 13"/>
    <line x1="12" y1="4" x2="8" y2="16"/>
  </svg>`,

  
  export: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M13 8V4H7v4l-3 0 6 6 6-6-3 0z"/>
    <rect x="3" y="15" width="14" height="2" rx="1"/>
  </svg>`,

  
  import: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M7 12V16h6v-4l3 0-6-6-6 6 3 0z"/>
    <rect x="3" y="3" width="14" height="2" rx="1"/>
  </svg>`,
};

export function icon(name) {
  return icons[name] ?? icons.info;
}

export function iconNames() {
  return Object.keys(icons);
}

export function iconEl(name, label) {
  const span = document.createElement('span');
  span.className = 'sr-icon';
  if (label) span.setAttribute('aria-label', label);
  span.innerHTML = icon(name);
  return span;
}
