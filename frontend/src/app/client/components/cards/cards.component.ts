import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CardService } from '../../../shared/services/api.services';
import { Card } from '../../../shared/models/models';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-cards',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule,IconComponent],
  templateUrl: './cards.component.html',
  styleUrls: ['./cards.component.css']
})
export class CardsComponent implements OnInit {
  cards: Card[] = [];
  cardForm: FormGroup;

  adding = false;
  deleting = false;

  successMessage = '';
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private cardService: CardService
  ) {
    this.cardForm = this.fb.group({
      cardNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{16}$/)]],
      cardHolderName: ['', Validators.required],
      expiryDate: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/[0-9]{2}$/)]],
      cvv: ['', [Validators.required, Validators.pattern(/^[0-9]{3,4}$/)]]
    });
  }

  ngOnInit(): void {
    this.loadCards();
  }

  loadCards(): void {
    this.cardService.getUserCards().subscribe({
      next: (cards) => (this.cards = cards),
      error: (err) => console.error('Erreur chargement cartes:', err)
    });
  }

  addCard(): void {
    if (this.cardForm.invalid) return;

    this.adding = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.cardService.addCard(this.cardForm.value).subscribe({
      next: () => {
        this.adding = false;
        this.successMessage = 'Carte ajoutée avec succès !';
        this.cardForm.reset();
        this.loadCards();
        setTimeout(() => (this.successMessage = ''), 3000);
      },
      error: (err) => {
        this.adding = false;
        this.errorMessage = err.error?.message || "Erreur lors de l'ajout de la carte";
        setTimeout(() => (this.errorMessage = ''), 3000);
      }
    });
  }

  deleteCard(card: Card): void {
    if (!confirm('Voulez-vous vraiment supprimer cette carte ?')) return;

    this.deleting = true;

    this.cardService.deleteCard(card.id).subscribe({
      next: () => {
        this.deleting = false;
        this.loadCards();
        this.showSuccess('Carte supprimée');
      },
      error: () => {
        this.deleting = false;
        this.showError('Erreur lors de la suppression');
      }
    });
  }

  getCardClass(type: string): string {
    // exemple: "AMERICAN_EXPRESS" -> "american_express"
    return type ? type.toLowerCase() : '';
  }

  showSuccess(message: string): void {
    this.successMessage = message;
    setTimeout(() => (this.successMessage = ''), 3000);
  }

  showError(message: string): void {
    this.errorMessage = message;
    setTimeout(() => (this.errorMessage = ''), 3000);
  }
}
