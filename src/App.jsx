import { Link, NavLink, Route, Routes } from 'react-router-dom';
import Shop from './pages/Shop';
import Product from './pages/Product';
import Cart from './pages/Cart';
import { useStore } from './StoreContext';

export default function App() {
  const { count } = useStore();
  return (
    <>
      <header className="top">
        <Link to="/" className="logo">📚 BookNest</Link>
        <nav><NavLink to="/" end>Shop</NavLink><NavLink to="/cart">Cart ({count})</NavLink></nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Shop />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="*" element={<p>Page not found. <Link to="/">Go to shop</Link></p>} />
        </Routes>
      </main>
    </>
  );
}
