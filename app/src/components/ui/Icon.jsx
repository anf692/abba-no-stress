// Icon.jsx — Toutes les icônes du site (dessins SVG repris de la maquette).
// Utilisation : <Icon name="sun" size={19} />
// Les icônes sont décoratives (aria-hidden) : le bouton qui les contient porte un aria-label.

const PATHS = {
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',
  menu: 'M4 8h16M4 16h16',
  close: 'M6 6l12 12M18 6 6 18',
  arrowUpRight: 'M7 17 17 7M8 7h9v9',
  arrowUp: 'M12 19V5M6 11l6-6 6 6',
  play: 'M8 5v14l11-7z',
  instagram: 'M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17.5 6.5h.01',
  tiktok: 'M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.5 2.5 4.5 5 4.5',
  facebook: 'M15 3h-2a4 4 0 0 0-4 4v3H7v4h2v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2z',
  snapchat: 'M12 3c2.9 0 5 2.2 5 5v3l1.9.7c.5.2.5.8 0 1l-1.5.7c.5 1.4 1.6 2.5 3.1 3 .3.1.3.5 0 .7-.8.4-1.6.5-2.3.6l-.4 1.3c-1-.2-2.1 0-3 .5-.9.5-1.8.9-2.8.9s-1.9-.4-2.8-.9c-.9-.5-2-.7-3-.5l-.4-1.3c-.7-.1-1.5-.2-2.3-.6-.3-.2-.3-.6 0-.7 1.5-.5 2.6-1.6 3.1-3l-1.5-.7c-.5-.2-.5-.8 0-1L7 11V8c0-2.8 2.1-5 5-5z',
  youtube: 'M6.5 5h11a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-11a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4zM10 9l5 3-5 3z',
}

// Ces icônes sont pleines ; les autres sont dessinées au trait
const FILLED = ['play']

export default function Icon({ name, size = 20, strokeWidth = 1.8 }) {
  const isFilled = FILLED.includes(name)
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={isFilled ? 'currentColor' : 'none'}
      stroke={isFilled ? 'none' : 'currentColor'}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
