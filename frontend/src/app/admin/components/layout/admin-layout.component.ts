import { Component, HostListener } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { ThemeService } from '../../../shared/services/theme.service';
import { AuthService } from '../../../auth/services/auth.service';


@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, IconComponent],
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.css'],
})
export class AdminLayoutComponent {
  menuOpen = false;

  constructor(
    public theme: ThemeService,
    public auth: AuthService,
    private router: Router,
    private authService:AuthService
  ) {}

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu() {
    this.menuOpen = false;
  }

  @HostListener('document:click')
  onDocClick() {
    this.closeMenu();
  }

   logout(): void {
    this.closeMenu();
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
