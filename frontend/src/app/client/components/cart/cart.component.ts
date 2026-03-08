import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../../shared/services/api.services';
import { CartResponse, CartItem } from '../../../shared/models/models';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, IconComponent],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {
  cart: CartResponse | null = null;
  updating = false;
  successMessage = '';
  errorMessage = '';
apiBase = 'http://localhost:8080';

  constructor(
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.cartService.getCart().subscribe({
      next: (cart) => (this.cart = cart),
      error: (err) => console.error('Erreur chargement panier:', err)
    });
  }

  updateQuantity(item: CartItem): void {
    if (item.quantity < 1) return;

    this.updating = true;

    this.cartService.updateCartItem(item.id, item.quantity).subscribe({
      next: () => {
        this.updating = false;
        this.loadCart();
        this.showSuccess('Quantité mise à jour');
      },
      error: () => {
        this.updating = false;
        this.showError('Erreur lors de la mise à jour');
      }
    });
  }

  increaseQuantity(item: CartItem): void {
    item.quantity++;
    this.updateQuantity(item);
  }

  decreaseQuantity(item: CartItem): void {
    if (item.quantity > 1) {
      item.quantity--;
      this.updateQuantity(item);
    }
  }

  removeItem(item: CartItem): void {
    if (!confirm('Voulez-vous vraiment retirer cet article ?')) return;

    this.updating = true;

    this.cartService.removeFromCart(item.id).subscribe({
      next: () => {
        this.updating = false;
        this.loadCart();
        this.showSuccess('Article retiré du panier');
      },
      error: () => {
        this.updating = false;
        this.showError('Erreur lors de la suppression');
      }
    });
  }

  clearCart(): void {
    if (!confirm('Voulez-vous vraiment vider le panier ?')) return;

    this.updating = true;

    this.cartService.clearCart().subscribe({
      next: () => {
        this.updating = false;
        this.loadCart();
        this.showSuccess('Panier vidé');
      },
      error: () => {
        this.updating = false;
        this.showError('Erreur');
      }
    });
  }

  goToCheckout(): void {
    this.router.navigate(['/client/checkout']);
  }

  showSuccess(message: string): void {
    this.successMessage = message;
    setTimeout(() => (this.successMessage = ''), 3000);
  }

  showError(message: string): void {
    this.errorMessage = message;
    setTimeout(() => (this.errorMessage = ''), 3000);
  }

  imgUrl(image?: string | null) {
  const img = (image || '').trim();
  if (!img) return 'assets/no-image.png';

  if (img.startsWith('http://') || img.startsWith('https://')) return img;
  if (img.startsWith('/')) return `${this.apiBase}${img}`;
  return `${this.apiBase}/${img}`;
}

onImgError(event: Event) {
  (event.target as HTMLImageElement).src = 'assets/no-image.png';
}
}