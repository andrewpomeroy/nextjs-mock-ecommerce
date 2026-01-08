# ShopNext - Next.js E-commerce Demo

A modern, responsive e-commerce application built with Next.js 13+, TypeScript, and Tailwind CSS. This demo showcases a complete shopping experience with product listings, categories, detailed product views, and shopping cart functionality.

## 🚀 Features

- **Modern Tech Stack**: Built with Next.js 13+ App Router, TypeScript, and Tailwind CSS
- **Responsive Design**: Fully responsive layout that works on desktop, tablet, and mobile devices
- **Product Catalog**: Browse products across multiple categories (Electronics, Clothing, Books, Home & Garden)
- **Category Pages**: Dedicated pages for each product category with filtering
- **Product Details**: Comprehensive product pages with image galleries, specifications, and reviews
- **Shopping Cart**: Full cart functionality with add/remove items, quantity updates, and totals
- **Mock Data**: Realistic product data with actual product images from Unsplash
- **Accessible**: Built with accessibility best practices and keyboard navigation
- **SEO Friendly**: Proper meta tags and semantic HTML structure

## 📦 What's Included

### Pages
- **Home Page** (`/`) - Hero section, category showcase, and featured products
- **Products Page** (`/products`) - All products with category filtering
- **Category Pages** (`/category/[slug]`) - Products filtered by category
- **Product Detail Pages** (`/product/[slug]`) - Individual product information
- **Shopping Cart** (`/cart`) - Cart management and order summary

### Components
- **Header** - Navigation with cart indicator
- **Footer** - Site links and information
- **ProductCard** - Reusable product display component
- **ProductDetailClient** - Interactive product detail functionality

### Features
- **Cart Context** - Global state management for shopping cart
- **Mock Data** - Comprehensive product and category data
- **TypeScript Types** - Full type safety throughout the application
- **Responsive Images** - Optimized images with Next.js Image component

## 🛒 Product Categories

1. **Electronics** - Smartphones, laptops, headphones
2. **Clothing** - Fashion items, shoes, accessories
3. **Books** - Programming guides, cookbooks, and more
4. **Home & Garden** - Kitchen appliances, plants, home decor

## 🎨 Design Features

- Clean, modern interface with a professional blue and gray color scheme
- Hover effects and smooth transitions
- Card-based layouts for easy browsing
- Mobile-first responsive design
- Custom scrollbars and focus states for better UX

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## 🔧 Technology Stack

- **Framework**: Next.js 13+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **Images**: Next.js Image component with Unsplash placeholder images
- **Icons**: Heroicons (SVG)
- **Font**: Geist Sans & Geist Mono

## 📁 Project Structure

```
src/
├── app/                    # Next.js 13+ App Router pages
│   ├── cart/              # Shopping cart page
│   ├── category/[slug]/   # Dynamic category pages
│   ├── product/[slug]/    # Dynamic product pages
│   ├── products/          # All products page
│   ├── layout.tsx         # Root layout with providers
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles
├── components/            # Reusable UI components
│   ├── Header.tsx         # Navigation header
│   ├── Footer.tsx         # Site footer
│   └── ProductCard.tsx    # Product display card
├── context/               # React Context providers
│   └── CartContext.tsx    # Shopping cart state
├── data/                  # Mock data and utilities
│   └── mockData.ts        # Product and category data
└── types/                 # TypeScript type definitions
    └── index.ts           # Shared types
```

## 🎯 Demo Features

### Homepage
- Hero section with call-to-action
- Category grid with hover effects
- Featured products carousel
- Newsletter signup form

### Product Browsing
- All products with sorting options
- Category-specific product pages
- Responsive product grid
- Pagination placeholder

### Product Details
- Image gallery with thumbnail navigation
- Product information and specifications
- Customer ratings and reviews
- Add to cart with quantity selection

### Shopping Cart
- Add/remove items
- Quantity updates
- Order summary with shipping and tax calculation
- Free shipping threshold indicator
- Responsive cart layout

## 🔮 Future Enhancements

While this is a demo application, here are some features that could be added:

- User authentication and accounts
- Product search and advanced filtering
- Wishlist functionality
- Checkout process with payment integration
- Order history and tracking
- Product reviews and ratings system
- Admin panel for product management
- Real-time inventory updates
- Email notifications

## 📝 Notes

- This is a demonstration application with mock data
- No actual payment processing or checkout functionality
- Product images are sourced from Unsplash
- All product data is static and stored locally

## 🤝 Contributing

This is a demonstration project, but feel free to use it as a starting point for your own e-commerce applications!

---

Built with ❤️ using Next.js and modern web technologies.
