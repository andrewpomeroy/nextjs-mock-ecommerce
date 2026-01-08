import { Category, Product } from '@/types';

export const categories: Category[] = [
  {
    id: 'electronics',
    name: 'Electronics',
    slug: 'electronics',
    description: 'Latest gadgets and electronic devices',
    imageUrl: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500&h=300&fit=crop'
  },
  {
    id: 'clothing',
    name: 'Clothing',
    slug: 'clothing',
    description: 'Fashion and apparel for all occasions',
    imageUrl: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=500&h=300&fit=crop'
  },
  {
    id: 'home',
    name: 'Home & Garden',
    slug: 'home-garden',
    description: 'Everything for your home and garden',
    imageUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500&h=300&fit=crop'
  },
  {
    id: 'books',
    name: 'Books',
    slug: 'books',
    description: 'Books for every reader',
    imageUrl: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500&h=300&fit=crop'
  }
];

export const products: Product[] = [
  // Electronics
  {
    id: 'iphone-15-pro',
    name: 'iPhone 15 Pro',
    slug: 'iphone-15-pro',
    description: 'The most advanced iPhone ever, featuring the powerful A17 Pro chip, titanium design, and Pro camera system.',
    price: 999.99,
    originalPrice: 1099.99,
    imageUrl: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1512054502232-10a0a035d6d2?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1574944985070-8f3ebc6b2290?w=500&h=500&fit=crop'
    ],
    categoryId: 'electronics',
    inStock: true,
    stockCount: 25,
    rating: 4.8,
    reviewCount: 1247,
    features: ['A17 Pro chip', 'Pro camera system', 'Titanium design', '5G capable'],
    specifications: {
      'Screen Size': '6.1 inches',
      'Storage': '128GB',
      'Color': 'Natural Titanium',
      'Weight': '187g'
    }
  },
  {
    id: 'macbook-air-m3',
    name: 'MacBook Air M3',
    slug: 'macbook-air-m3',
    description: 'Supercharged by the M3 chip, the redesigned MacBook Air combines incredible performance with all-day battery life.',
    price: 1199.99,
    imageUrl: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=500&fit=crop'
    ],
    categoryId: 'electronics',
    inStock: true,
    stockCount: 15,
    rating: 4.9,
    reviewCount: 892,
    features: ['M3 chip', '13.6-inch display', '18-hour battery life', 'MagSafe charging'],
    specifications: {
      'Processor': 'Apple M3',
      'Memory': '8GB',
      'Storage': '256GB SSD',
      'Display': '13.6-inch Liquid Retina'
    }
  },
  {
    id: 'sony-wh1000xm5',
    name: 'Sony WH-1000XM5 Headphones',
    slug: 'sony-wh1000xm5',
    description: 'Industry-leading noise canceling headphones with premium sound quality and all-day comfort.',
    price: 349.99,
    originalPrice: 399.99,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500&h=500&fit=crop'
    ],
    categoryId: 'electronics',
    inStock: true,
    stockCount: 42,
    rating: 4.7,
    reviewCount: 2156,
    features: ['Active Noise Canceling', '30-hour battery', 'Quick charge', 'Multi-point connection'],
    specifications: {
      'Type': 'Over-ear',
      'Battery Life': '30 hours',
      'Wireless': 'Bluetooth 5.2',
      'Weight': '250g'
    }
  },

  // Clothing
  {
    id: 'leather-jacket',
    name: 'Premium Leather Jacket',
    slug: 'premium-leather-jacket',
    description: 'Handcrafted genuine leather jacket with timeless style and superior quality.',
    price: 299.99,
    imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=500&h=500&fit=crop'
    ],
    categoryId: 'clothing',
    inStock: true,
    stockCount: 8,
    rating: 4.6,
    reviewCount: 324,
    features: ['Genuine leather', 'Multiple pockets', 'Adjustable fit', 'Water resistant'],
    specifications: {
      'Material': '100% Genuine Leather',
      'Sizes': 'S, M, L, XL, XXL',
      'Color': 'Black',
      'Care': 'Professional clean only'
    }
  },
  {
    id: 'cotton-hoodie',
    name: 'Organic Cotton Hoodie',
    slug: 'organic-cotton-hoodie',
    description: 'Comfortable and sustainable hoodie made from 100% organic cotton.',
    price: 79.99,
    originalPrice: 99.99,
    imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=500&h=500&fit=crop'
    ],
    categoryId: 'clothing',
    inStock: true,
    stockCount: 35,
    rating: 4.4,
    reviewCount: 567,
    features: ['100% organic cotton', 'Kangaroo pocket', 'Drawstring hood', 'Machine washable'],
    specifications: {
      'Material': '100% Organic Cotton',
      'Fit': 'Regular',
      'Sizes': 'XS, S, M, L, XL',
      'Colors': 'Gray, Navy, Black'
    }
  },
  {
    id: 'running-shoes',
    name: 'Performance Running Shoes',
    slug: 'performance-running-shoes',
    description: 'High-performance running shoes designed for comfort and speed.',
    price: 159.99,
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1465453869711-7e174808ace9?w=500&h=500&fit=crop'
    ],
    categoryId: 'clothing',
    inStock: true,
    stockCount: 22,
    rating: 4.5,
    reviewCount: 789,
    features: ['Responsive cushioning', 'Breathable mesh', 'Durable outsole', 'Lightweight design'],
    specifications: {
      'Upper Material': 'Synthetic mesh',
      'Sole': 'Rubber',
      'Sizes': '6-13 US',
      'Weight': '290g (size 9)'
    }
  },

  // Home & Garden
  {
    id: 'coffee-maker',
    name: 'Premium Coffee Maker',
    slug: 'premium-coffee-maker',
    description: 'Professional-grade coffee maker for the perfect cup every time.',
    price: 249.99,
    imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500&h=500&fit=crop'
    ],
    categoryId: 'home',
    inStock: true,
    stockCount: 12,
    rating: 4.7,
    reviewCount: 445,
    features: ['Programmable timer', '12-cup capacity', 'Auto shut-off', 'Permanent filter'],
    specifications: {
      'Capacity': '12 cups',
      'Power': '1050W',
      'Dimensions': '14" x 10" x 12"',
      'Material': 'Stainless steel'
    }
  },
  {
    id: 'indoor-plant',
    name: 'Monstera Deliciosa',
    slug: 'monstera-deliciosa',
    description: 'Beautiful indoor plant that adds natural beauty to any space.',
    price: 49.99,
    imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=500&h=500&fit=crop'
    ],
    categoryId: 'home',
    inStock: true,
    stockCount: 18,
    rating: 4.3,
    reviewCount: 234,
    features: ['Air purifying', 'Low maintenance', 'Fast growing', 'Pet-friendly option available'],
    specifications: {
      'Height': '2-3 feet',
      'Pot Size': '6 inches',
      'Light': 'Indirect sunlight',
      'Water': 'Weekly'
    }
  },

  // Books
  {
    id: 'javascript-guide',
    name: 'The Complete JavaScript Guide',
    slug: 'javascript-guide',
    description: 'Comprehensive guide to modern JavaScript development and best practices.',
    price: 39.99,
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&h=500&fit=crop'
    ],
    categoryId: 'books',
    inStock: true,
    stockCount: 47,
    rating: 4.8,
    reviewCount: 1567,
    features: ['Updated for ES2023', '500+ pages', 'Code examples', 'Online resources'],
    specifications: {
      'Pages': '524',
      'Publisher': 'Tech Books Inc.',
      'Edition': '3rd Edition',
      'Language': 'English'
    }
  },
  {
    id: 'cooking-masterclass',
    name: 'Culinary Masterclass',
    slug: 'culinary-masterclass',
    description: 'Learn professional cooking techniques from world-renowned chefs.',
    price: 29.99,
    originalPrice: 34.99,
    imageUrl: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500&h=500&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=500&h=500&fit=crop'
    ],
    categoryId: 'books',
    inStock: true,
    stockCount: 33,
    rating: 4.6,
    reviewCount: 892,
    features: ['200+ recipes', 'Step-by-step photos', 'Technique guide', 'Ingredient glossary'],
    specifications: {
      'Pages': '356',
      'Format': 'Hardcover',
      'Dimensions': '9" x 11"',
      'Weight': '2.5 lbs'
    }
  }
];

// Helper functions
export const getProductsByCategory = (categoryId: string): Product[] => {
  return products.filter(product => product.categoryId === categoryId);
};

export const getProductBySlug = (slug: string): Product | undefined => {
  return products.find(product => product.slug === slug);
};

export const getCategoryBySlug = (slug: string): Category | undefined => {
  return categories.find(category => category.slug === slug);
};

export const getFeaturedProducts = (): Product[] => {
  return products.filter(product => product.rating >= 4.5).slice(0, 8);
};

export const getProductById = (id: string): Product | undefined => {
  return products.find(product => product.id === id);
};