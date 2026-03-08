import { Injectable } from '@angular/core';

export type ThemeMode = 'light' | 'dark';


@Injectable({ providedIn: 'root' })
export class ThemeService {
  private key = 'rimventes_theme';
  private modes: ThemeMode[] = ['light', 'dark'];

  get current(): ThemeMode {
    const saved = (localStorage.getItem(this.key) as ThemeMode | null) ?? 'light';
    return this.modes.includes(saved) ? saved : 'light';
  }

  init(): void {
    this.apply(this.current);
  }

  toggle(): ThemeMode {
    const next: ThemeMode = this.current === 'dark' ? 'light' : 'dark';
    this.apply(next);
    return next;
  }

  apply(mode: ThemeMode): void {
    localStorage.setItem(this.key, mode);
    const root = document.documentElement;
    root.classList.remove('theme-light', 'theme-dark');
    root.classList.add(`theme-${mode}`);
  }
}
