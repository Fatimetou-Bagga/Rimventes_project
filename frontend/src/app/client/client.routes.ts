import { Routes } from '@angular/router';

export const CLIENT_ROUTES: Routes = [
  {
    path: '',
loadComponent: () => import('./components/layout/client-layout.component').then(m => m.ClientLayoutComponent),
    children: [
      {
        path: 'products',
        loadComponent: () => import('./components/products/products.component').then(m => m.ProductsComponent)
      },
      {
        path: 'products/:id',
        loadComponent: () => import('./components/product-detail/product-detail.component').then(m => m.ProductDetailComponent)
      },
      {
        path: 'cart',
        loadComponent: () => import('./components/cart/cart.component').then(m => m.CartComponent)
      },
      {
        path: 'orders',
        loadComponent: () => import('./components/orders/orders.component').then(m => m.OrdersComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./components/profile/profile.component').then(m => m.ProfileComponent)
      },
      {
        path: 'cards',
        loadComponent: () => import('./components/cards/cards.component').then(m => m.CardsComponent)
      },
       {
        path: 'checkout',
        loadComponent: () => import('./components/checkout/checkout.component').then(m => m.CheckoutComponent)
      },
       {
  path: 'wallet',
  loadComponent: () => import('./components/wallets/wallet.component').then(m => m.WalletComponent)
},
      {
        path: '',
        redirectTo: 'products',
        pathMatch: 'full'
      },
     

    ]
  }
];
