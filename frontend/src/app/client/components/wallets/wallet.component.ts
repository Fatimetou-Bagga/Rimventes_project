import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

import { WalletService } from '../../../shared/services/wallet.service';
import { CardService } from '../../../shared/services/api.services'; // selon ton fichier
import { Card } from '../../../shared/models/models';

@Component({
  selector: 'app-wallet',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './wallet.component.html',
  styleUrls: ['./wallet.component.css'],
})
export class WalletComponent implements OnInit {
  balance = 0;
  cards: Card[] = [];
  loading = false;
  message = '';
  error = '';

  form!: FormGroup; //  important (on initialise après)

  constructor(
    private fb: FormBuilder,
    private walletService: WalletService,
    private cardService: CardService
  ) {
    //  init ici (fb existe maintenant)
    this.form = this.fb.group({
      amount: [50, [Validators.required, Validators.min(1)]],
      cardId: [null, [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loadBalance();
    this.loadCards();
  }

  loadBalance(): void {
    this.walletService.getBalance().subscribe({
      next: (res) => (this.balance = Number(res.balance ?? 0)),
      error: () => (this.balance = 0),
    });
  }

  loadCards(): void {
    this.cardService.getUserCards().subscribe({
      next: (cards) => (this.cards = cards ?? []),
      error: () => (this.cards = []),
    });
  }

  setAmount(v: number): void {
    this.form.patchValue({ amount: v });
  }

 submit(): void {
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    return;
  }

  this.loading = true;
  this.message = '';
  this.error = '';

  const { amount, cardId } = this.form.value;

  this.walletService.addFunds({
    amount: Number(amount),
    cardId: Number(cardId),
  }).subscribe({
    next: () => {
      this.message = ' Solde rechargé avec succès';
      this.loading = false;
      this.loadBalance();
    },
    error: (err) => {
      this.loading = false; 

      this.error =
        err?.error?.message ||
        (typeof err?.error === 'string' ? err.error : null) ||
        err?.message ||
        'Une erreur est survenue lors du rechargement du solde';
    },
  });
}


  reset(): void {
    this.form.reset({ amount: 50, cardId: null });
    this.message = '';
    this.error = '';
  }


  isInvalid(name: string): boolean {
    const c = this.form.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }
}
