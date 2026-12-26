# 📚 BookNest - Online Book Store

A responsive online book store built with React, using live data from the Open Library API.

**Authors:**
- Muhammad Tauqeer Ul Hassan (BCS241100)
- Muhammad Kashif (BCS241102)
- Syed Ali Asad Bukhari (BCS233001)

Capital University of Science and Technology (CUST)

**Repository:** https://github.com/tauqeer018/BookStore

**Live Demo:** https://book-store-eosin-tau.vercel.app/

## Features

- Browse books, novels, magazines and comics
- Search by title or author
- Filter by category and rating
- Sort by price or rating
- Product detail pages with descriptions
- Shopping cart with quantity controls
- Checkout form (demo orders only)
- Star ratings and user reviews
- Cart and reviews saved in the browser (localStorage)
- Responsive design with loading and error states

## Tech Stack

- React 18
- React Router 6
- Context API
- Vite 5
- CSS
- [Open Library API](https://openlibrary.org/developers/api)

## Getting Started

**Prerequisite:** Node.js 18 or later

```bash
git clone https://github.com/tauqeer018/BookStore.git
cd BookStore
npm install
npm run dev
```

Open the local URL shown in the terminal (usually http://localhost:5173).

## Project Structure

```
src/
├── pages/            # Shop, Product, Cart and UI components
├── App.jsx           # Routes and header
├── StoreContext.jsx  # Shared state and API calls
├── main.jsx          # Entry point
└── styles.css        # Styling
```

## Note

Prices and orders are for demonstration only. Reviews marked "Sample" are demo content.
