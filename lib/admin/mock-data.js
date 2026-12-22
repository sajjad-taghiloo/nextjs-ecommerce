
export const mockOrders = [
  {
    id: 5001,
    orderNumber: "ORD-5001",
    customer: "James Wilson",
    email: "james.wilson@example.com",
    items: 2,
    total: 189.98,
    payment: "Paid",
    status: "completed",
    date: "2026-12-10",
  },
  {
    id: 5002,
    orderNumber: "ORD-5002",
    customer: "Emily Johnson",
    email: "emily.johnson@example.com",
    items: 3,
    total: 254.97,
    payment: "Paid",
    status: "processing",
    date: "2026-12-12",
  },
  {
    id: 5003,
    orderNumber: "ORD-5003",
    customer: "Michael Brown",
    email: "michael.brown@example.com",
    items: 1,
    total: 129.99,
    payment: "Pending",
    status: "pending",
    date: "2026-12-13",
  },
  {
    id: 5004,
    orderNumber: "ORD-5004",
    customer: "Sophia Davis",
    email: "sophia.davis@example.com",
    items: 2,
    total: 194.98,
    payment: "Paid",
    status: "shipped",
    date: "2026-12-14",
  },
  {
    id: 5005,
    orderNumber: "ORD-5005",
    customer: "Daniel Miller",
    email: "daniel.miller@example.com",
    items: 1,
    total: 69.99,
    payment: "Failed",
    status: "cancelled",
    date: "2026-12-15",
  },
  {
    id: 5006,
    orderNumber: "ORD-5006",
    customer: "Olivia Taylor",
    email: "olivia.taylor@example.com",
    items: 4,
    total: 329.96,
    payment: "Paid",
    status: "completed",
    date: "2026-12-17",
  },
  {
    id: 5007,
    orderNumber: "ORD-5007",
    customer: "William Anderson",
    email: "william.anderson@example.com",
    items: 2,
    total: 144.98,
    payment: "Pending",
    status: "pending",
    date: "2026-12-19",
  },
  {
    id: 5008,
    orderNumber: "ORD-5008",
    customer: "Isabella Thomas",
    email: "isabella.thomas@example.com",
    items: 3,
    total: 214.97,
    payment: "Paid",
    status: "shipped",
    date: "2026-12-20",
  },
];

export const mockOrderItems = {
  5001: [
    {
      name: "Premium Leather Backpack",
      quantity: 1,
      price: 129.99,
    },
    {
      name: "Leather Card Holder",
      quantity: 1,
      price: 59.99,
    },
  ],

  5002: [
    {
      name: "Wireless Headphones",
      quantity: 1,
      price: 159.99,
    },
    {
      name: "Stainless Steel Bottle",
      quantity: 1,
      price: 24.99,
    },
    {
      name: "Everyday Canvas Tote",
      quantity: 1,
      price: 69.99,
    },
  ],

  5003: [
    {
      name: "Premium Leather Backpack",
      quantity: 1,
      price: 129.99,
    },
  ],

  5004: [
    {
      name: "Classic Running Shoes",
      quantity: 1,
      price: 119.99,
    },
    {
      name: "Modern Desk Lamp",
      quantity: 1,
      price: 74.99,
    },
  ],

  5005: [
    {
      name: "Bluetooth Speaker",
      quantity: 1,
      price: 69.99,
    },
  ],

  5006: [
    {
      name: "Wireless Headphones",
      quantity: 1,
      price: 159.99,
    },
    {
      name: "Minimal Ceramic Watch",
      quantity: 1,
      price: 89.99,
    },
    {
      name: "Stainless Steel Bottle",
      quantity: 1,
      price: 24.99,
    },
    {
      name: "Leather Card Holder",
      quantity: 1,
      price: 54.99,
    },
  ],

  5007: [
    {
      name: "Relaxed Fit Hoodie",
      quantity: 1,
      price: 64.99,
    },
    {
      name: "Classic Cotton T-Shirt",
      quantity: 1,
      price: 79.99,
    },
  ],

  5008: [
    {
      name: "Minimal Wall Clock",
      quantity: 1,
      price: 54.99,
    },
    {
      name: "Premium Leather Backpack",
      quantity: 1,
      price: 129.99,
    },
    {
      name: "Stainless Steel Bottle",
      quantity: 1,
      price: 29.99,
    },
  ],
};

// Sample categories
export const mockCategories = [
  {
    id: 1,
    name: "Accessories",
    slug: "accessories",
    description: "Bags, watches and everyday accessories.",
    productCount: 4,
    status: "active",
    createdAt: "2026-12-01",
  },
  {
    id: 2,
    name: "Clothing",
    slug: "clothing",
    description: "Modern everyday clothing.",
    productCount: 2,
    status: "active",
    createdAt: "2026-12-02",
  },
  {
    id: 3,
    name: "Electronics",
    slug: "electronics",
    description: "Electronic devices and accessories.",
    productCount: 2,
    status: "active",
    createdAt: "2026-12-03",
  },
  {
    id: 4,
    name: "Home",
    slug: "home",
    description: "Useful products for your home.",
    productCount: 3,
    status: "active",
    createdAt: "2026-12-04",
  },
  {
    id: 5,
    name: "Shoes",
    slug: "shoes",
    description: "Everyday and sports footwear.",
    productCount: 1,
    status: "active",
    createdAt: "2026-12-05",
  },
];

// Sample users
export const mockUsers = [
  {
    id: 1,
    name: "James Wilson",
    email: "james.wilson@example.com",
    role: "user",
    status: "active",
    orders: 5,
    totalSpent: 589.95,
    createdAt: "2026-11-10",
  },
  {
    id: 2,
    name: "Emily Johnson",
    email: "emily.johnson@example.com",
    role: "user",
    status: "active",
    orders: 8,
    totalSpent: 1249.5,
    createdAt: "2026-11-12",
  },
  {
    id: 3,
    name: "Michael Brown",
    email: "michael.brown@example.com",
    role: "user",
    status: "active",
    orders: 2,
    totalSpent: 259.98,
    createdAt: "2026-11-15",
  },
  {
    id: 4,
    name: "Sophia Davis",
    email: "sophia.davis@example.com",
    role: "user",
    status: "inactive",
    orders: 3,
    totalSpent: 394.97,
    createdAt: "2026-11-18",
  },
  {
    id: 5,
    name: "Daniel Miller",
    email: "daniel.miller@example.com",
    role: "user",
    status: "active",
    orders: 1,
    totalSpent: 69.99,
    createdAt: "2026-11-20",
  },
];
