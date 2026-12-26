
export const adminNavigation = [
  {
    title: "Dashboard",
    items: [
      {
        label: "Overview",
        href: "/admin",
        icon: "dashboard",
        enabled: true,
      },
    ],
  },
  {
    title: "Store Management",
    items: [
      {
        label: "Products",
        href: "/admin/products",
        icon: "products",
        enabled: true,
      },
      {
        label: "Orders",
        href: "/admin/orders",
        icon: "orders",
        enabled: true,
      },
      {
        label: "Coupons",
        href: "/admin/coupons",
        icon: "coupons",
        enabled: true,
      },
      {
        label: "Customers",
        href: "/admin/users",
        icon: "users",
        enabled: true,
      },
      {
        label: "Categories",
        href: "/admin/categories",
        icon: "categories",
        enabled: true,
      },
    ],
  },
  {
    title: "Reports & Settings",
    items: [
      {
        label: "Analytics",
        href: "/admin/analytics",
        icon: "analytics",
        enabled: true,
      },
      {
        label: "Settings",
        href: "/admin/setting",
        icon: "settings",
        enabled: true,
      },
    ],
  },
];
