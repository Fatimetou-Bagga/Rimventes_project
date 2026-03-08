import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../auth/services/auth.service';
import { User } from '../../../shared/models/models';
import { Router } from '@angular/router';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule,IconComponent],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  profileForm: FormGroup;
  currentUser: User | null = null;
  updating = false;
  successMessage = '';
  errorMessage = '';
  stats = {
    totalOrders: 0,
    totalSpent: 0
  };

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.profileForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      phone: ['', [Validators.pattern(/^[0-9]{8,15}$/)]],
      address: ['']
    });
  }

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.currentUser = user;
        this.profileForm.patchValue({
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          address: user.address
        });
      }
    });

    this.authService.loadCurrentUser();
    this.loadStats();
  }

  updateProfile(): void {
    if (this.profileForm.invalid) return;

    this.updating = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.authService.updateProfile(this.profileForm.value).subscribe({
      next: () => {
        this.updating = false;
        this.successMessage = 'Profil mis à jour avec succès !';
        this.authService.loadCurrentUser();
        setTimeout(() => (this.successMessage = ''), 3000);
      },
      error: (err) => {
        this.updating = false;
        this.errorMessage = err.error?.message || 'Erreur lors de la mise à jour';
        setTimeout(() => (this.errorMessage = ''), 3000);
      }
    });
  }

  loadStats(): void {
    this.stats = {
      totalOrders: 5,
      totalSpent: 2450
    };
  }

  viewWalletHistory(): void {
    this.router.navigate(['/client/wallet']);
  }
}
