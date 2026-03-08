export const ADMIN_ROUTES = [
  {
    path: '',
    loadComponent: () =>
      import('./components/layout/admin-layout.component').then(
        (m) => m.AdminLayoutComponent
      ),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./components/dashboard/dashboard.component').then(
            (m) => m.DashboardComponent
          ),
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./components/products/admin-products.component').then(
            (m) => m.AdminProductsComponent
          ),
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./components/categories/admin-categories.component').then(
            (m) => m.AdminCategoriesComponent
          ),
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('./components/orders/admin-orders.component').then(
            (m) => m.AdminOrdersComponent
          ),
      },
     
      {
        path: 'users',
        loadComponent: () =>
          import('./components/users/users.component').then((m) => m.UsersComponent),
      },
      { path: '**', redirectTo: '' },
    ],
  },
];
