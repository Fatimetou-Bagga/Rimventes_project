import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { ProductService, CategoryService, CartService } from '../../../shared/services/api.services';
import { Product, Category } from '../../../shared/models/models';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, IconComponent],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.css']
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  categories: Category[] = [];
  selectedCategory = '';
  searchTerm = '';
  toast = {
    visible: false,
    type: 'success' as 'success' | 'error',
    title: '',
    message: '',
    timer: undefined as any,
  };

apiBase = 'http://localhost:8080';

  // mini-toast "Ajouté" (1.5s)
  addedProductId: number | null = null;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
  }

  loadProducts(): void {
    this.productService.getAllProducts().subscribe({
      next: (products) => {
        this.products = products;
        this.filteredProducts = products;
      },
      error: (err) => console.error('Erreur chargement produits:', err)
    });
  }

  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (categories) => (this.categories = categories),
      error: (err) => console.error('Erreur chargement catégories:', err)
    });
  }

  filterByCategory(): void {
    if (this.selectedCategory) {
      this.productService.getProductsByCategory(+this.selectedCategory).subscribe({
        next: (products) => (this.filteredProducts = products),
        error: (err) => console.error('Erreur filtre catégorie:', err)
      });
    } else {
      this.filteredProducts = this.products;
    }
  }

  search(): void {
    if (this.searchTerm.trim()) {
      this.productService.searchProducts(this.searchTerm).subscribe({
        next: (products) => (this.filteredProducts = products),
        error: (err) => console.error('Erreur recherche:', err)
      });
    } else {
      this.filteredProducts = this.products;
    }
  }

  imgUrl(product: Product) {
  const img = (product?.image || '').trim();
  if (!img) return 'assets/no-image.png';

  // URL complète
  if (img.startsWith('http://') || img.startsWith('https://')) return img;

  // chemin /uploads/...
  if (img.startsWith('/')) return `${this.apiBase}${img}`;

  // chemin uploads/...
  return `${this.apiBase}/${img}`;
}

onImgError(event: Event) {
  (event.target as HTMLImageElement).src = 'assets/no-image.png';
}

 

  addToCart(productId: number) {
    this.cartService.addToCart(productId, 1).subscribe({
      next: () => {
         this.cartService.refreshCount();
        this.addedProductId = productId;
        window.setTimeout(() => {
          if (this.addedProductId === productId) this.addedProductId = null;
        }, 1500);
        this.showToast('success', 'Ajouté', 'Produit ajouté au panier.');
      },
      error: (err) => {
        console.error(err);
        this.showToast('error', 'Erreur', "Impossible d'ajouter au panier.");
      },
    });
  }

  showToast(type: 'success' | 'error', title: string, message: string) {
    this.toast.type = type;
    this.toast.title = title;
    this.toast.message = message;
    this.toast.visible = true;

    clearTimeout(this.toast.timer);
    this.toast.timer = setTimeout(() => {
      this.toast.visible = false;
    }, 2200);
  }

  hideToast() {
    this.toast.visible = false;
    clearTimeout(this.toast.timer);
  }
}
