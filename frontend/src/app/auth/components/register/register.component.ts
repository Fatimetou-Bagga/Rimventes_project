import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

function passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirmPassword = group.get('confirmPassword')?.value;

  if (!password || !confirmPassword) return null; 
  return password === confirmPassword ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2>Inscription - RIMVentes</h2>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">

          <div class="form-row">
            <div class="form-group">
              <label for="firstName">Prénom *</label>
              <input type="text" id="firstName" formControlName="firstName" class="form-control">
              <small class="error" *ngIf="isInvalid('firstName')">
                Le prénom est obligatoire (min 2 caractères).
              </small>
            </div>

            <div class="form-group">
              <label for="lastName">Nom *</label>
              <input type="text" id="lastName" formControlName="lastName" class="form-control">
              <small class="error" *ngIf="isInvalid('lastName')">
                Le nom est obligatoire (min 2 caractères).
              </small>
            </div>
          </div>

          <div class="form-group">
            <label for="email">Email *</label>
            <input type="email" id="email" formControlName="email" class="form-control">
            <small class="error" *ngIf="isInvalid('email')">
              Email invalide.
            </small>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="password">Mot de passe *</label>
              <input type="password" id="password" formControlName="password" class="form-control">
              <small class="error" *ngIf="isInvalid('password')">
                Mot de passe obligatoire (min 6 caractères, 1 lettre + 1 chiffre).
              </small>
            </div>

            <div class="form-group">
              <label for="confirmPassword">Confirmer le mot de passe *</label>
              <input type="password" id="confirmPassword" formControlName="confirmPassword" class="form-control">

              <small class="error"
                     *ngIf="(registerForm.errors?.['passwordMismatch'] && (touched('confirmPassword') || submitted))">
                Les mots de passe ne correspondent pas.
              </small>

              <small class="error" *ngIf="isInvalid('confirmPassword') && !registerForm.errors?.['passwordMismatch']">
                Confirmation obligatoire.
              </small>
            </div>
          </div>

          <div class="form-group">
            <label for="phone">Téléphone (optionnel)</label>
            <input type="tel" id="phone" formControlName="phone" class="form-control" placeholder="Ex: 22223333">
            <small class="error" *ngIf="isInvalid('phone')">
              Téléphone invalide (8 à 15 chiffres).
            </small>
          </div>

          <div class="form-group">
            <label for="address">Adresse (optionnel)</label>
            <textarea id="address" formControlName="address" class="form-control" rows="2"></textarea>
          </div>

          <div class="error-message" *ngIf="errorMessage">{{ errorMessage }}</div>
          <div class="success-message" *ngIf="successMessage">{{ successMessage }}</div>

          <button type="submit" class="btn btn-primary" [disabled]="loading">
            {{ loading ? 'Inscription...' : 'S\\'inscrire' }}
          </button>
        </form>

        <div class="auth-link">
          Déjà un compte ? <a routerLink="/auth/login">Se connecter</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-container { min-height: 100vh; display: flex; align-items: center; justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; }
    .auth-card { background: white; padding: 40px; border-radius: 10px; box-shadow: 0 10px 40px rgba(0,0,0,0.2);
      width: 100%; max-width: 520px; }
    h2 { text-align: center; margin-bottom: 25px; color: #333; }

    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
    .form-group { margin-bottom: 14px; }
    label { display: block; margin-bottom: 6px; color: #555; font-weight: 600; font-size: 14px; }

    .form-control { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px; }
    .form-control:focus { outline: none; border-color: #667eea; }

    small.error { color: #c62828; display: block; margin-top: 6px; font-size: 12.5px; }

    .btn { width: 100%; padding: 12px; border: none; border-radius: 6px; font-size: 16px; font-weight: 700; cursor: pointer; }
    .btn-primary { background: #667eea; color: white; }
    .btn-primary:hover:not(:disabled) { background: #5568d3; }
    .btn:disabled { opacity: 0.6; cursor: not-allowed; }

    .error-message { background: #ffebee; color: #c62828; padding: 10px; border-radius: 6px; margin: 10px 0; }
    .success-message { background: #e8f5e9; color: #2e7d32; padding: 10px; border-radius: 6px; margin: 10px 0; }

    .auth-link { text-align: center; margin-top: 18px; color: #666; }
    .auth-link a { color: #667eea; text-decoration: none; font-weight: 700; }

    @media (max-width: 600px) {
      .form-row { grid-template-columns: 1fr; }
      .auth-card { padding: 25px; }
    }
  `]
})
export class RegisterComponent {
  registerForm: FormGroup;
  loading = false;
  errorMessage = '';
  successMessage = '';
  submitted = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [
        Validators.required,
        Validators.minLength(6),
        // au moins 1 lettre + 1 chiffre
        Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).{6,}$/)
      ]],
      confirmPassword: ['', [Validators.required]],
      phone: ['', [Validators.pattern(/^\d{8,15}$/)]], // optionnel, mais si rempli => doit être valide
      address: ['']
    }, { validators: passwordMatchValidator });
  }

  /** utilitaires template */
  private ctrl(name: string): AbstractControl | null {
    return this.registerForm.get(name);
  }
  touched(name: string): boolean {
    return !!this.ctrl(name)?.touched;
  }
  isInvalid(name: string): boolean {
    const c = this.ctrl(name);
    return !!c && c.invalid && (c.touched || this.submitted);
  }

  onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Marquer tout touché -> affiche toutes les erreurs
    this.registerForm.markAllAsTouched();

    if (this.registerForm.invalid) return;

    this.loading = true;

    //  payload propre (on n'envoie pas confirmPassword)
    const payload = {
      email: this.registerForm.value.email,
      password: this.registerForm.value.password,
      firstName: this.registerForm.value.firstName,
      lastName: this.registerForm.value.lastName,
      phone: this.registerForm.value.phone || null,
      address: this.registerForm.value.address || null
    };

    this.authService.register(payload as any).subscribe({
      next: () => {
        this.loading = false;
        this.successMessage = 'Inscription réussie  Redirection...';

        //  selon ton backend: soit login auto => /client/products
        // sinon => /auth/login
        setTimeout(() => this.router.navigate(['/client/products']), 800);
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = error.error?.message || 'Une erreur est survenue';
      }
    });
  }
}
