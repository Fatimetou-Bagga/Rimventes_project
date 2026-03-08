import { Component, Input, numberAttribute } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

/**
 * Simple inline SVG icon component (no external lib).
 * Usage: <app-icon name="cart" [size]="20"></app-icon>
 */
@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="i" [style.width.px]="size" [style.height.px]="size" [innerHTML]="svg"></span>
  `,
  styles: [`
    .i { display: inline-flex; align-items: center; justify-content: center; line-height: 0; }
    .i :is(svg) { width: 100%; height: 100%; }
  `]
})
export class IconComponent {
  @Input() name: IconName = 'dot';
  // permet d'utiliser size="18" (string) OU [size]="18" (number)
  @Input({ transform: numberAttribute }) size = 18;

  constructor(private sanitizer: DomSanitizer) {}

  get svg(): SafeHtml {
    const raw = ICONS[this.name] ?? ICONS['dot'];
    // Angular sanitize supprime souvent les balises <svg> dans [innerHTML],
    // donc on marque explicitement le contenu comme sûr.
    return this.sanitizer.bypassSecurityTrustHtml(raw);
  }
}

export type IconName =
  | 'dot' | 'brand' | 'search'
  | 'cart' | 'cartPlus'
  | 'orders'
  | 'user' | 'shield'
  | 'wallet' | 'card'
  | 'box' | 'tag' | 'chart'
  | 'phone' | 'mail' | 'clock'
  | 'check' | 'x' | 'arrowLeft'
  | 'sun' | 'moon' | 'logout'
  | 'trash' | 'plus' | 'edit' | 'upload'| 'file';

// NOTE: keep this list in sync with ICONS below.

const stroke = 'currentColor';
const common = `fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"`;

const ICONS: Record<string, string> = {
  dot: `<svg viewBox="0 0 24 24" ${common}><circle cx="12" cy="12" r="2"/></svg>`,

  brand: `<svg viewBox="0 0 24 24" ${common}>
      <path d="M12 2l3 6 7 .9-5 4.7 1.2 7.1L12 17.8 5.8 20.7 7 13.6 2 8.9 9 8z"/>
    </svg>`,

  search: `<svg viewBox="0 0 24 24" ${common}>
      <circle cx="11" cy="11" r="7"/><path d="M20 20l-3.2-3.2"/>
    </svg>`,

  cart: `<svg viewBox="0 0 24 24" ${common}>
      <path d="M6 6h15l-2 9H7L6 6z"/><path d="M6 6l-2-2"/><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/>
    </svg>`,

  cartPlus: `<svg viewBox="0 0 24 24" ${common}>
      <path d="M6 6h15l-2 9H7L6 6z"/><path d="M6 6l-2-2"/><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/>
      <path d="M19 3v6"/><path d="M16 6h6"/>
    </svg>`,

  orders: `<svg viewBox="0 0 24 24" ${common}>
      <path d="M8 3h8l1 3H7l1-3z"/><path d="M7 6v15h10V6"/><path d="M9 10h6"/><path d="M9 14h6"/>
    </svg>`,

  user: `<svg viewBox="0 0 24 24" ${common}>
      <path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="4"/>
    </svg>`,

  shield: `<svg viewBox="0 0 24 24" ${common}>
      <path d="M12 2l8 4v6c0 5-3.4 9.4-8 10-4.6-.6-8-5-8-10V6l8-4z"/>
      <path d="M9.5 12l1.7 1.7L15 10"/>
    </svg>`,

  wallet: `<svg viewBox="0 0 24 24" ${common}>
      <path d="M3 7h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H3z"/>
      <path d="M3 7a3 3 0 0 1 3-3h13"/><path d="M17 12h4"/><circle cx="18.5" cy="12" r="1"/>
    </svg>`,

  card: `<svg viewBox="0 0 24 24" ${common}>
      <rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/><path d="M7 15h4"/>
    </svg>`,

  box: `<svg viewBox="0 0 24 24" ${common}>
      <path d="M21 8l-9 5-9-5"/>
      <path d="M3 8l9-5 9 5v10l-9 5-9-5V8z"/>
      <path d="M12 13v10"/>
    </svg>`,

  tag: `<svg viewBox="0 0 24 24" ${common}>
      <path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/>
      <circle cx="7.5" cy="7.5" r="1.2"/>
    </svg>`,

  chart: `<svg viewBox="0 0 24 24" ${common}>
      <path d="M4 19V5"/><path d="M4 19h16"/>
      <path d="M7 15l3-4 3 2 4-6"/>
      <circle cx="7" cy="15" r="1"/><circle cx="10" cy="11" r="1"/><circle cx="13" cy="13" r="1"/><circle cx="17" cy="7" r="1"/>
    </svg>`,

  phone: `<svg viewBox="0 0 24 24" ${common}>
      <path d="M22 16.5v3a2 2 0 0 1-2.2 2c-9.4-.9-16.9-8.4-17.8-17.8A2 2 0 0 1 4 1.5h3a2 2 0 0 1 2 1.7c.1 1 .3 2 .6 3a2 2 0 0 1-.5 2.1L8 9a16 16 0 0 0 7 7l.7-1.1a2 2 0 0 1 2.1-.5c1 .3 2 .5 3 .6a2 2 0 0 1 1.7 2z"/>
    </svg>`,

  mail: `<svg viewBox="0 0 24 24" ${common}>
      <rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>
    </svg>`,

  clock: `<svg viewBox="0 0 24 24" ${common}>
      <circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/>
    </svg>`,

  check: `<svg viewBox="0 0 24 24" ${common}><path d="M20 6L9 17l-5-5"/></svg>`,

  x: `<svg viewBox="0 0 24 24" ${common}><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>`,

  arrowLeft: `<svg viewBox="0 0 24 24" ${common}><path d="M15 18l-6-6 6-6"/><path d="M9 12h12"/></svg>`,

  sun: `<svg viewBox="0 0 24 24" ${common}>
      <circle cx="12" cy="12" r="4"/>
      <path d="M12 2v2"/><path d="M12 20v2"/><path d="M4.9 4.9l1.4 1.4"/><path d="M17.7 17.7l1.4 1.4"/>
      <path d="M2 12h2"/><path d="M20 12h2"/><path d="M4.9 19.1l1.4-1.4"/><path d="M17.7 6.3l1.4-1.4"/>
    </svg>`,

  moon: `<svg viewBox="0 0 24 24" ${common}>
      <path d="M21 12.8A8.5 8.5 0 0 1 11.2 3a7 7 0 1 0 9.8 9.8z"/>
    </svg>`,

  logout: `<svg viewBox="0 0 24 24" ${common}>
      <path d="M10 17l-1 0a4 4 0 0 1-4-4V11a4 4 0 0 1 4-4h1"/>
      <path d="M15 12H8"/><path d="M15 12l-3-3"/><path d="M15 12l-3 3"/>
      <path d="M19 4h-4a2 2 0 0 0-2 2v3"/><path d="M13 15v3a2 2 0 0 0 2 2h4"/>
    </svg>`,

  edit: `<svg viewBox="0 0 24 24" ${common}>
      <path d="M12 20h9"/>
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4L16.5 3.5z"/>
    </svg>`,

    trash: `<svg viewBox="0 0 24 24" ${common}>
      <path d="M4 7h16"/><path d="M10 11v6"/><path d="M14 11v6"/>
      <path d="M6 7l1 14h10l1-14"/><path d="M9 7V4h6v3"/>
    </svg>`,

  plus: `<svg viewBox="0 0 24 24" ${common}>
      <path d="M12 5v14"/><path d="M5 12h14"/>
    </svg>`,

  upload: `<svg viewBox="0 0 24 24" ${common}>
      <path d="M12 16V4"/>
      <path d="M7 9l5-5 5 5"/>
      <path d="M4 20h16"/>
    </svg>`,
    file: `<svg viewBox="0 0 24 24" ${common}>
  <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/>
  <path d="M14 2v6h6"/>
  <path d="M8 13h8"/><path d="M8 17h8"/>
</svg>`,
};
