import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoryService } from '../../../shared/services/api.services';
import { Category } from '../../../shared/models/models';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, IconComponent],
  templateUrl: './admin-categories.component.html',
  styleUrls: ['./admin-categories.component.css']
})
export class AdminCategoriesComponent implements OnInit {
  categories: Category[] = [];
  categoryForm: FormGroup;
  cacheKey = Date.now();

  showAddForm = false;
  editingCategory: Category | null = null;

  selectedFile: File | null = null;
  previewUrl: string | null = null;
  saving = false;

  constructor(
    private fb: FormBuilder,
    private categoryService: CategoryService
  ) {
    this.categoryForm = this.fb.group({
      name: ['', Validators.required],
      description: ['']
    });
  }

  ngOnInit(): void {
    this.loadCategories();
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

    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
      this.previewUrl = null;
    }
    if (this.selectedFile) {
      this.previewUrl = URL.createObjectURL(this.selectedFile);
    }
  }

  clearFile(): void {
    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
    }
    this.previewUrl = null;
    this.selectedFile = null;
  }

  saveCategory(): void {
    if (this.categoryForm.invalid) return;

    this.saving = true;

    const formData = new FormData();
    formData.append('name', this.categoryForm.value.name);
    formData.append('description', this.categoryForm.value.description || '');

    if (this.selectedFile) {
      formData.append('image', this.selectedFile);
    }

    const request = this.editingCategory
      ? this.categoryService.updateCategory(this.editingCategory.id, formData)
      : this.categoryService.createCategory(formData);

    request.subscribe({
      next: () => {
        this.saving = false;
        this.loadCategories();
        this.cancelEdit();
        alert('Catégorie enregistrée !');
      },
      error: (err) => {
        this.saving = false;
        alert('Erreur: ' + (err.error?.message || 'Échec'));
      }
    });
  }

  editCategory(category: Category): void {
    this.editingCategory = category;
    this.showAddForm = true;
    this.clearFile();

    this.categoryForm.patchValue({
      name: category.name,
      description: category.description
    });
  }

  deleteCategory(category: Category): void {
    if (!confirm(`Supprimer "${category.name}" ?`)) return;

    this.categoryService.deleteCategory(category.id).subscribe({
      next: () => {
        this.loadCategories();
        alert('Catégorie supprimée');
      },
      error: () => alert('Erreur lors de la suppression')
    });
  }

  cancelEdit(): void {
    this.showAddForm = false;
    this.editingCategory = null;
    this.clearFile();

    this.categoryForm.reset({
      name: '',
      description: ''
    });
  }

  getCategoryImageUrl(id: number) {
  return `http://localhost:8080/api/categories/${id}/image`;
}

onImgError(event: Event) {
  (event.target as HTMLImageElement).src = 'assets/no-image.png';
}

imgUrl(category: Category) {
  const img = category?.image?.trim();
  if (!img) return 'assets/no-image.png';

  let base = img;
  if (!(img.startsWith('http://') || img.startsWith('https://'))) {
    base = img.startsWith('/') ? `http://localhost:8080${img}` : `http://localhost:8080/${img}`;
  }

  return `${base}?v=${this.cacheKey}`;
}



}
