import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { HttpClient } from '@angular/common/http';
import { User } from '../../../shared/models/models';
import { AuthService } from '../../../auth/services/auth.service';

type UserRole = 'USER' | 'ADMIN';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class UsersComponent implements OnInit {
  private apiUrl = 'http://localhost:8080/api/admin/users';

  loading = false;
  error = '';
  success = '';

  query = '';
  users: User[] = [];

  
  confirmOpen = false;
  confirmTarget?: User;

  constructor(private http: HttpClient, public auth: AuthService) {}

  ngOnInit(): void {
    this.load();
  }

  get filtered(): User[] {
    const q = this.query.trim().toLowerCase();
    if (!q) return this.users;
    return this.users.filter(u =>
      String(u.id).includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.firstName || '').toLowerCase().includes(q) ||
      (u.lastName || '').toLowerCase().includes(q)
    );
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.http.get<User[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.users = data || [];
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.error = this.humanError(err);
      }
    });
  }

  changeRole(u: User, role: UserRole): void {
    this.success = '';
    this.error = '';

    this.http.put<User>(`${this.apiUrl}/${u.id}/role`, { role }).subscribe({
      next: (updated) => {
        u.role = (updated as any)?.role ?? role;
        this.success = 'Rôle mis à jour.';
        this.autoClear();
      },
      error: (err) => {
        this.error = this.humanError(err);
      }
    });
  }

  openDelete(u: User): void {
    this.confirmTarget = u;
    this.confirmOpen = true;
  }

  closeDelete(): void {
    this.confirmOpen = false;
    this.confirmTarget = undefined;
  }

  deleteConfirmed(): void {
    if (!this.confirmTarget) return;

    const id = this.confirmTarget.id;
    this.success = '';
    this.error = '';

    this.http.delete<void>(`${this.apiUrl}/${id}`).subscribe({
      next: () => {
        this.users = this.users.filter(x => x.id !== id);
        this.success = 'Utilisateur supprimé.';
        this.autoClear();
        this.closeDelete();
      },
      error: (err) => {
        this.error = this.humanError(err);
        this.closeDelete();
      }
    });
  }

  private autoClear(): void {
    setTimeout(() => (this.success = ''), 2500);
  }

  private humanError(err: any): string {
    if (err?.status === 403) return "Accès refusé (admin requis).";
    if (err?.status === 404) return "Endpoint introuvable. Ajoute les routes backend /api/admin/users.";
    if (err?.status === 0) return "Backend injoignable (vérifie http://localhost:8080).";
    return err?.error?.message || err?.message || 'Erreur serveur.';
  }
}
