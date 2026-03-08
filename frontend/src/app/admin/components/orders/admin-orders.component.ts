import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../../shared/services/api.services';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { Order, OrderStatus } from '../../../shared/models/models';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, IconComponent],
  template: `
    <div class="admin-orders">
      <h2 class="page-title"><app-icon name="orders" [size]="20"></app-icon><span>Gestion des Commandes</span></h2>

      <div class="filters">
        <button 
          class="filter-btn" 
          [class.active]="selectedStatus === ''"
          (click)="filterByStatus('')">
          Toutes ({{ orders.length }})
        </button>
        <button 
          class="filter-btn pending" 
          [class.active]="selectedStatus === 'PENDING'"
          (click)="filterByStatus('PENDING')">
          En attente ({{ countByStatus('PENDING') }})
        </button>
        <button 
          class="filter-btn confirmed" 
          [class.active]="selectedStatus === 'CONFIRMED'"
          (click)="filterByStatus('CONFIRMED')">
          Confirmées ({{ countByStatus('CONFIRMED') }})
        </button>
        <button 
          class="filter-btn shipped" 
          [class.active]="selectedStatus === 'SHIPPED'"
          (click)="filterByStatus('SHIPPED')">
          Expédiées ({{ countByStatus('SHIPPED') }})
        </button>
        <button 
          class="filter-btn delivered" 
          [class.active]="selectedStatus === 'DELIVERED'"
          (click)="filterByStatus('DELIVERED')">
          Livrées ({{ countByStatus('DELIVERED') }})
        </button>
      </div>

      <div class="orders-list">
        <div class="order-card" *ngFor="let order of filteredOrders">
          <div class="order-header">
            <div class="order-id">
              <h3>Commande #{{ order.id }}</h3>
              <p>{{ order.createdAt | date:'dd/MM/yyyy à HH:mm' }}</p>
            </div>
            <div class="order-status">
              <span class="status-badge" [ngClass]="order.status.toLowerCase()">
                {{ getStatusLabel(order.status) }}
              </span>
            </div>
          </div>

          <div class="order-body">
            <div class="order-info">
              <div class="info-item">
                <span class="label">Client ID:</span>
                <span>{{ order.userId }}</span>
              </div>
              <div class="info-item">
                <span class="label">Paiement:</span>
                <span>{{ getPaymentLabel(order.paymentMethod) }}</span>
              </div>
              <div class="info-item">
                <span class="label">Articles:</span>
                <span>{{ order.items.length }}</span>
              </div>
              <div class="info-item total">
                <span class="label">Total:</span>
                <span class="amount">{{ order.totalAmount }} MRU</span>
              </div>
            </div>

            <div class="order-items">
              <h4>Articles:</h4>
              <div class="item" *ngFor="let item of order.items">
                <span>{{ item.productName }}</span>
                <span>x{{ item.quantity }}</span>
                <span>{{ item.subtotal }} MRU</span>
              </div>
            </div>

            <div class="order-actions">
              <select 
                [value]="order.status" 
                (change)="updateStatus(order, $event)"
                class="status-select"
                [disabled]="updating">
                <option value="PENDING">En attente</option>
                <option value="CONFIRMED">Confirmée</option>
                <option value="SHIPPED">Expédiée</option>
                <option value="DELIVERED">Livrée</option>
                <option value="CANCELLED">Annulée</option>
              </select>
            </div>
          </div>
        </div>

        <p class="no-data" *ngIf="filteredOrders.length === 0">Aucune commande trouvée</p>
      </div>
    </div>
  `,
  styles: [`
    .admin-orders { padding: 20px; }
    h2 { color: #2c3e50; margin-bottom: 30px; }
    h4 { color: #2c3e50; margin-bottom: 10px; font-size: 1em; }

    .filters { display: flex; gap: 10px; margin-bottom: 30px; flex-wrap: wrap; }
    .filter-btn { padding: 10px 20px; border: 2px solid #ddd; background: white; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s; }
    .filter-btn:hover, .filter-btn.active { background: #667eea; color: white; border-color: #667eea; }
    .filter-btn.pending.active { background: #ffc107; border-color: #ffc107; color: #333; }
    .filter-btn.confirmed.active { background: #17a2b8; border-color: #17a2b8; }
    .filter-btn.shipped.active { background: #28a745; border-color: #28a745; }
    .filter-btn.delivered.active { background: #28a745; border-color: #28a745; }

    .orders-list { display: flex; flex-direction: column; gap: 20px; }

    .order-card { background: white; border-radius: 12px; padding: 25px; box-shadow: 0 2px 10px rgba(0,0,0,0.08); }

    .order-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #f5f5f5; }
    .order-id h3 { color: #2c3e50; margin-bottom: 5px; }
    .order-id p { color: #999; font-size: 0.9em; }

    .status-badge { padding: 8px 16px; border-radius: 20px; font-weight: 600; font-size: 0.9em; }
    .status-badge.pending { background: #fff3cd; color: #856404; }
    .status-badge.confirmed { background: #d1ecf1; color: #0c5460; }
    .status-badge.shipped { background: #d4edda; color: #155724; }
    .status-badge.delivered { background: #28a745; color: white; }
    .status-badge.cancelled { background: #f8d7da; color: #721c24; }

    .order-info { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 20px; }
    .info-item { display: flex; flex-direction: column; gap: 5px; }
    .info-item .label { color: #999; font-size: 0.85em; }
    .info-item.total .amount { font-size: 1.3em; font-weight: 700; color: #667eea; }

    .order-items { background: #f9f9f9; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
    .item { display: grid; grid-template-columns: 2fr auto auto; gap: 15px; padding: 8px 0; border-bottom: 1px solid #eee; }
    .item:last-child { border-bottom: none; }

    .order-actions { display: flex; gap: 10px; }
    .status-select { flex: 1; padding: 10px; border: 2px solid #ddd; border-radius: 8px; font-weight: 600; cursor: pointer; }
    .status-select:disabled { opacity: 0.6; cursor: not-allowed; }

    .no-data { text-align: center; padding: 60px 20px; color: #999; font-size: 1.2em; }

    @media (max-width: 768px) {
      .order-info { grid-template-columns: 1fr 1fr; }
      .item { grid-template-columns: 1fr; }
    }
  `]
})
export class AdminOrdersComponent implements OnInit {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  selectedStatus = '';
  updating = false;

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.orderService.getAllOrders().subscribe({
      next: (orders) => {
        this.orders = orders;
        this.filteredOrders = orders;
      }
    });
  }

  filterByStatus(status: string): void {
    this.selectedStatus = status;
    if (status) {
      this.filteredOrders = this.orders.filter(o => o.status === status);
    } else {
      this.filteredOrders = this.orders;
    }
  }

  countByStatus(status: string): number {
    return this.orders.filter(o => o.status === status).length;
  }

  updateStatus(order: Order, event: any): void {
    const newStatus = event.target.value as OrderStatus;
    
    if (!confirm(`Changer le statut de la commande #${order.id} à "${this.getStatusLabel(newStatus)}" ?`)) {
      event.target.value = order.status;
      return;
    }

    this.updating = true;
    this.orderService.updateOrderStatus(order.id, newStatus).subscribe({
      next: () => {
        this.updating = false;
        this.loadOrders();
        alert('Statut mis à jour !');
      },
      error: () => {
        this.updating = false;
        alert('Erreur lors de la mise à jour');
        event.target.value = order.status;
      }
    });
  }

  getStatusLabel(status: OrderStatus): string {
    const labels: Record<OrderStatus, string> = {
      [OrderStatus.PENDING]: 'En attente',
      [OrderStatus.CONFIRMED]: 'Confirmée',
      [OrderStatus.SHIPPED]: 'Expédiée',
      [OrderStatus.DELIVERED]: 'Livrée',
      [OrderStatus.CANCELLED]: 'Annulée'
    };
    return labels[status] || status;
  }

  getPaymentLabel(method: string): string {
    const labels: Record<string, string> = {
      'WALLET': 'Portefeuille',
      'CREDIT_CARD': 'Carte de crédit',
      'DEBIT_CARD': 'Carte de débit'
    };
    return labels[method] || method;
  }
}
