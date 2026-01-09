# CineVault Design System

## 🎨 Color Palette - Cinematic Red Theme

### Primary Colors

```css
--color-primary: #DC2626        /* Red-600 - Main brand color */
--color-primary-dark: #B91C1C   /* Red-700 - Hover states */
--color-primary-light: #EF4444  /* Red-500 - Highlights */
```

### Secondary Colors

```css
--color-secondary: #E11D48      /* Rose-600 - Complementary */
--color-secondary-dark: #BE123C /* Rose-700 - Dark accents */
--color-secondary-light: #F43F5E /* Rose-500 - Light accents */
```

### Accent Colors

```css
--color-accent: #FB923C         /* Orange-400 - Call-to-action */
--color-accent-dark: #F97316    /* Orange-500 - Emphasis */
```

## 🎭 Typography

### Font Families

- **Display**: `Cinzel` - For headings, titles, and branding
- **Body**: `Montserrat` - For paragraphs and general content
- **UI**: `Inter` - For buttons, labels, and interface elements

### Font Sizes

```css
--text-xs: 0.75rem      /* 12px - Small labels */
--text-sm: 0.875rem     /* 14px - Secondary text */
--text-base: 1rem       /* 16px - Body text */
--text-lg: 1.125rem     /* 18px - Large body */
--text-xl: 1.25rem      /* 20px - Small headings */
--text-2xl: 1.5rem      /* 24px - Headings */
--text-3xl: 1.875rem    /* 30px - Large headings */
--text-4xl: 2.25rem     /* 36px - Section titles */
--text-5xl: 3rem        /* 48px - Page titles */
--text-6xl: 3.75rem     /* 60px - Hero text */
```

### Usage Examples

```jsx
<h1 className="font-display text-5xl font-bold text-gradient">
  CineVault
</h1>

<p className="font-body text-base text-gray-300">
  Your personal cinema companion
</p>

<button className="font-ui text-sm font-semibold">
  Get Started
</button>
```

## 🎯 Components

### Buttons

#### Primary Button

```jsx
<button className="btn-primary">Click Me</button>
```

#### Secondary Button

```jsx
<button className="btn-secondary">Learn More</button>
```

#### Custom Button with Tailwind

```jsx
<button className="px-6 py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold rounded-xl hover:from-red-700 hover:to-rose-700 transition-all shadow-red">
  Custom Button
</button>
```

### Cards

```jsx
<div className="card">
  <h3 className="font-display text-2xl mb-4">Card Title</h3>
  <p className="font-body text-gray-300">Card content goes here</p>
</div>
```

### Inputs

```jsx
<input type="text" className="input" placeholder="Enter text..." />
```

### Custom Input with Icon

```jsx
<div className="relative">
  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
  <input
    type="email"
    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 transition-all"
    placeholder="Email"
  />
</div>
```

## 🌈 Gradients

### Primary Gradient

```css
background: linear-gradient(135deg, #dc2626 0%, #e11d48 100%);
```

### Text Gradient

```jsx
<h1 className="text-gradient">Gradient Text</h1>
```

### Usage

```jsx
<div className="bg-gradient-to-r from-red-600 to-rose-600">
  Gradient Background
</div>
```

## 📦 Spacing System

```css
--spacing-xs: 0.25rem   /* 4px */
--spacing-sm: 0.5rem    /* 8px */
--spacing-md: 1rem      /* 16px */
--spacing-lg: 1.5rem    /* 24px */
--spacing-xl: 2rem      /* 32px */
--spacing-2xl: 3rem     /* 48px */
--spacing-3xl: 4rem     /* 64px */
```

## 🎪 Animations

### Available Animations

- `animate-fadeIn` - Fade in from bottom
- `animate-slideInLeft` - Slide from left
- `animate-slideInRight` - Slide from right
- `animate-scaleIn` - Scale up
- `animate-pulse` - Pulsing effect
- `animate-spin` - Rotating

### Usage

```jsx
<div className="animate-fadeIn">Fades in on load</div>
```

### Framer Motion (for scroll animations)

```jsx
import { motion } from "framer-motion";

<motion.div
  initial={{ opacity: 0, y: 20 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true }}
  transition={{ duration: 0.6 }}
>
  Animates on scroll
</motion.div>;
```

## 🎨 Shadows

```css
--shadow-red: 0 10px 30px -5px rgba(220, 38, 38, 0.5);
--shadow-red-lg: 0 20px 40px -10px rgba(220, 38, 38, 0.6);
```

### Usage

```jsx
<div className="shadow-red hover:shadow-red-lg transition-all">
  Card with red shadow
</div>
```

## 📐 Border Radius

```css
--radius-sm: 0.375rem   /* 6px */
--radius-md: 0.5rem     /* 8px */
--radius-lg: 0.75rem    /* 12px */
--radius-xl: 1rem       /* 16px */
--radius-2xl: 1.5rem    /* 24px */
--radius-full: 9999px   /* Fully rounded */
```

## 🎬 Common Patterns

### Hero Section

```jsx
<section className="min-h-screen flex items-center justify-center bg-black">
  <div className="text-center">
    <h1 className="font-display text-6xl font-bold text-gradient mb-6">
      Welcome to CineVault
    </h1>
    <p className="font-body text-xl text-gray-300 mb-8">
      Your personal cinema companion
    </p>
    <button className="btn-primary">Get Started</button>
  </div>
</section>
```

### Feature Card

```jsx
<div className="card group">
  <div className="inline-flex p-4 bg-gradient-to-r from-red-600 to-rose-600 rounded-xl mb-6 group-hover:scale-110 transition-transform">
    <Film className="w-8 h-8 text-white" />
  </div>
  <h3 className="font-display text-2xl font-bold mb-4 text-white">
    Feature Title
  </h3>
  <p className="font-body text-gray-400">Feature description goes here</p>
</div>
```

### Form Input Group

```jsx
<div className="space-y-4">
  <div className="relative">
    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
    <input type="text" className="input pl-10" placeholder="Username" />
  </div>
  <button className="btn-primary w-full">Submit</button>
</div>
```

## 🎯 Best Practices

### 1. Always use theme colors

```jsx
// ✅ Good
<div className="bg-red-600">

// ❌ Bad
<div style={{ backgroundColor: '#DC2626' }}>
```

### 2. Use consistent fonts

```jsx
// ✅ Good - Headings
<h1 className="font-display">Title</h1>

// ✅ Good - Body
<p className="font-body">Content</p>

// ✅ Good - UI Elements
<button className="font-ui">Button</button>
```

### 3. Maintain spacing consistency

```jsx
// ✅ Good
<div className="space-y-4">
  <div>Item 1</div>
  <div>Item 2</div>
</div>

// ❌ Bad
<div>
  <div style={{ marginBottom: '13px' }}>Item 1</div>
  <div>Item 2</div>
</div>
```

### 4. Use transitions

```jsx
// ✅ Good
<button className="transition-all hover:scale-105">

// ❌ Bad
<button className="hover:scale-105">
```

## 🎨 Color Usage Guide

### Primary Red (#DC2626)

- Main CTAs
- Important buttons
- Brand elements
- Active states

### Secondary Rose (#E11D48)

- Secondary CTAs
- Gradients with primary
- Accent elements

### Accent Orange (#FB923C)

- Highlights
- Special badges
- Notifications

### Neutrals

- White (#FFFFFF) - Primary text
- Gray-300 (#D1D5DB) - Secondary text
- Gray-400 (#9CA3AF) - Tertiary text
- Gray-500 (#6B7280) - Muted text

## 📱 Responsive Design

### Breakpoints (Tailwind)

- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px
- `2xl`: 1536px

### Usage

```jsx
<div className="text-2xl md:text-4xl lg:text-6xl">Responsive Text</div>
```

## 🚀 Quick Start

1. Import theme in your component:

```jsx
import "../theme.css";
```

2. Use CSS variables:

```jsx
<div style={{ color: "var(--color-primary)" }}>Text</div>
```

3. Or use Tailwind classes with red theme:

```jsx
<div className="bg-red-600 text-white">Content</div>
```

---

**Remember**: Consistency is key! Always use the defined colors, fonts, and spacing from this design system.
