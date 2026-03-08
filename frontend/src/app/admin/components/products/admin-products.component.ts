import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductService, CategoryService } from '../../../shared/services/api.services';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { Product, Category } from '../../../shared/models/models';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, IconComponent],
  templateUrl: './admin-products.component.html',
  styleUrls: ['./admin-products.component.css']
})
export class AdminProductsComponent implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];

  productForm: FormGroup;

  showAddForm = false;
  editingProduct: Product | null = null;

  selectedFile: File | null = null;
  saving = false;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private categoryService: CategoryService
  ) {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      price: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      categoryId: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
  }

  loadProducts(): void {
    this.productService.getAllProducts().subscribe({
      next: (products) => (this.products = products),
      error: (err) => console.error('Erreur chargement produits:', err)
    });
  }

  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (categories) => (this.categories = categories),
      error: (err) => console.error('Erreur chargement catégories:', err)
    });
  }

  toggleForm(): void {
    this.showAddForm = !this.showAddForm;
    if (!this.showAddForm) this.cancelEdit();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files && input.files.length ? input.files[0] : null;
  }

  saveProduct(): void {
    if (this.productForm.invalid) return;

    this.saving = true;

    const formData = new FormData();
    formData.append('name', this.productForm.value.name);
    formData.append('description', this.productForm.value.description || '');
    formData.append('price', String(this.productForm.value.price));
    formData.append('stock', String(this.productForm.value.stock));
    formData.append('categoryId', String(this.productForm.value.categoryId));

    if (this.selectedFile) {
      formData.append('image', this.selectedFile);
    }

    const request = this.editingProduct
      ? this.productService.updateProduct(this.editingProduct.id, formData)
      : this.productService.createProduct(formData);

    request.subscribe({
      next: () => {
        this.saving = false;
        this.loadProducts();
        this.cancelEdit();
        alert('Produit enregistré !');
      },
      error: (err) => {
        this.saving = false;
        alert('Erreur: ' + (err.error?.message || 'Échec'));
      }
    });
  }

  editProduct(product: Product): void {
    this.editingProduct = product;
    this.showAddForm = true;
    this.selectedFile = null;

    this.productForm.patchValue({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      categoryId: product.category?.id
    });
  }

  deleteProduct(product: Product): void {
    if (!confirm(`Supprimer "${product.name}" ?`)) return;

    this.productService.deleteProduct(product.id).subscribe({
      next: () => {
        this.loadProducts();
        alert('Produit supprimé');
      },
      error: () => alert('Erreur lors de la suppression')
    });
  }

  cancelEdit(): void {
    this.showAddForm = false;
    this.editingProduct = null;
    this.selectedFile = null;
    this.productForm.reset({
      name: '',
      description: '',
      price: 0,
      stock: 0,
      categoryId: ''
    });
  }
}
