import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService, CartService } from '../../../shared/services/api.services';
import { Product } from '../../../shared/models/models';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, IconComponent],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css']
})
export class ProductDetailComponent implements OnInit {
  product: Product | null = null;
  quantity = 1;
  adding = false;
  successMessage = '';
  errorMessage = '';
apiBase = 'http://localhost:8080';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.params['id']);
    this.loadProduct(id);
  }

  loadProduct(id: number): void {
    this.productService.getProductById(id).subscribe({
      next: (product) => (this.product = product),
      error: (err) => {
        console.error('Erreur chargement produit:', err);
        this.router.navigate(['/client/products']);
      }
    });
  }

  increaseQuantity(): void {
    if (this.product && this.quantity < this.product.stock) {
      this.quantity++;
    }
  }

  decreaseQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  addToCart(): void {
    if (!this.product) return;

    this.adding = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.cartService.addToCart(this.product.id, this.quantity).subscribe({
      next: () => {
        this.adding = false;
        this.successMessage = `${this.quantity} article(s) ajouté(s) au panier !`;
        setTimeout(() => (this.successMessage = ''), 3000);
      },
      error: (err) => {
        this.adding = false;
        this.errorMessage = err.error?.message || "Erreur lors de l'ajout au panier";
        setTimeout(() => (this.errorMessage = ''), 3000);
      }
    });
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
