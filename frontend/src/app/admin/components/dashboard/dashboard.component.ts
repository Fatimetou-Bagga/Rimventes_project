import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OrderService, ProductService, CategoryService } from '../../../shared/services/api.services';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, IconComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  stats = {
    totalOrders: 0,
    pendingOrders: 0,
    totalProducts: 0,
    totalCategories: 0,
    totalRevenue: 0
  };

  recentOrders: any[] = [];

  constructor(
    private orderService: OrderService,
    private productService: ProductService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    this.loadStats();
    this.loadRecentOrders();
  }

  loadStats(): void {
    this.orderService.getAllOrders().subscribe({
      next: (orders) => {
        this.stats.totalOrders = orders.length;
        this.stats.pendingOrders = orders.filter(o => String(o.status) === 'PENDING').length;
        this.stats.totalRevenue = orders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
      },
      error: (err) => console.error('Erreur stats commandes:', err)
    });

    this.productService.getAllProducts().subscribe({
      next: (products) => (this.stats.totalProducts = products.length),
      error: (err) => console.error('Erreur stats produits:', err)
    });

    this.categoryService.getAllCategories().subscribe({
      next: (categories) => (this.stats.totalCategories = categories.length),
      error: (err) => console.error('Erreur stats catégories:', err)
    });
  }

  loadRecentOrders(): void {
    this.orderService.getAllOrders().subscribe({
      next: (orders) => {
        this.recentOrders = orders.slice(0, 5);
      },
      error: (err) => console.error('Erreur commandes récentes:', err)
    });
  }
}
