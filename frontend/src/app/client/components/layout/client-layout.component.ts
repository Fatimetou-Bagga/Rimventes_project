import { Component, OnInit } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../auth/services/auth.service';
import { User } from '../../../shared/models/models';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { ThemeService } from '../../../shared/services/theme.service';
import { CartService } from '../../../shared/services/api.services';

@Component({
  selector: 'app-client-layout',
  standalone: true,
  imports: [RouterModule, CommonModule, IconComponent],
  templateUrl: './client-layout.component.html',
  styleUrls: ['./client-layout.component.css']
})
export class ClientLayoutComponent implements OnInit {
  currentUser: User | null = null;
  menuOpen = false;
  cartCount = 0;

  constructor(
    private authService: AuthService,
    private cartService: CartService,
    private router: Router,
    public theme: ThemeService
  ) {}

  ngOnInit(): void {
    this.theme.init();

    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });

    this.authService.loadCurrentUser();

    this.cartService.cartCount$.subscribe(count => (this.cartCount = count));
    this.cartService.refreshCount();
  }

  toggleTheme(): void {
    this.theme.toggle();
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  logout(): void {
    this.closeMenu();
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
