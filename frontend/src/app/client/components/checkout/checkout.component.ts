import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { CartService, OrderService, CardService } from '../../../shared/services/api.services';
import { CartResponse, Card, User } from '../../../shared/models/models';
import { AuthService } from '../../../auth/services/auth.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, IconComponent],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css']
})
export class CheckoutComponent implements OnInit {
  cart: CartResponse | null = null;
  cards: Card[] = [];
  currentUser: User | null = null;

  checkoutForm: FormGroup;

  processing = false;
  errorMessage = '';

  orderSuccess = false;
  orderId = 0;
  orderAmount = 0;
  orderDate: Date = new Date();
  paymentMethod = '';

  constructor(
    private fb: FormBuilder,
    private cartService: CartService,
    private orderService: OrderService,
    private cardService: CardService,
    private authService: AuthService,
    private router: Router
  ) {
    this.checkoutForm = this.fb.group({
      paymentMethod: ['WALLET', Validators.required],
      selectedCardId: [null] 
    });
  }

  get paymentMethodCtrl() {
    return this.checkoutForm.get('paymentMethod')!;
  }

  get selectedCardCtrl() {
    return this.checkoutForm.get('selectedCardId')!;
  }

  ngOnInit(): void {
    this.loadCart();
    this.loadCards();
    this.loadCurrentUser();
  }

  loadCart(): void {
    this.cartService.getCart().subscribe({
      next: (cart) => {
        if (!cart || cart.items.length === 0) {
          this.router.navigate(['/client/cart']);
          return;
        }
        this.cart = cart;
      },
      error: () => this.router.navigate(['/client/cart'])
    });
  }

  loadCards(): void {
    this.cardService.getUserCards().subscribe({
      next: (cards) => {
        this.cards = cards || [];
        if (this.cards.length > 0 && this.selectedCardCtrl.value === null) {
          this.selectedCardCtrl.setValue(this.cards[0].id);
        }
      },
      error: () => {
        this.cards = [];
      }
    });
  }

  loadCurrentUser(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });

    this.authService.loadCurrentUser();
  }

  selectPaymentMethod(method: 'WALLET' | 'CREDIT_CARD'): void {
    this.paymentMethodCtrl.setValue(method);
    this.errorMessage = '';

    if (method === 'WALLET') {
      this.selectedCardCtrl.setValue(null);
    }

    if (method === 'CREDIT_CARD' && this.cards.length > 0 && this.selectedCardCtrl.value === null) {
      this.selectedCardCtrl.setValue(this.cards[0].id);
    }
  }

  selectCard(cardId: number): void {
    this.selectedCardCtrl.setValue(cardId);
  }

  hasSufficientBalance(): boolean {
    if (!this.cart || !this.currentUser) return false;
    return (this.currentUser.walletBalance || 0) >= (this.cart.total || 0);
  }

  canConfirmOrder(): boolean {
    if (!this.cart) return false;

    const method = this.paymentMethodCtrl.value;

    if (method === 'WALLET') return this.hasSufficientBalance();
    if (method === 'CREDIT_CARD') return this.selectedCardCtrl.value !== null;

    return false;
  }

  confirmOrder(): void {
    if (!this.canConfirmOrder() || !this.cart) return;

    this.processing = true;
    this.errorMessage = '';

    const method = this.paymentMethodCtrl.value;
    const cardId = method === 'CREDIT_CARD' ? this.selectedCardCtrl.value : undefined;

    this.orderService.createOrder(method, cardId).subscribe({
      next: (order) => {
        this.processing = false;
        this.orderSuccess = true;

        this.orderId = order.id;
        this.orderAmount = order.totalAmount;
        this.paymentMethod = order.paymentMethod;
        this.orderDate = new Date();

        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      error: (err) => {
        this.processing = false;
        this.errorMessage = err?.error?.message || 'Erreur lors de la confirmation de commande';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  getPaymentMethodLabel(method: string): string {
    const labels: Record<string, string> = {
      WALLET: 'Portefeuille RIMVentes',
      CREDIT_CARD: 'Carte bancaire'
    };
    return labels[method] || method;
  }
}
