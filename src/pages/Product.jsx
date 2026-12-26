import { Link, useParams } from 'react-router-dom';
import { useStore } from '../StoreContext';
import { Cover } from './Card';
import Reviews, { Stars } from './Reviews';
import Description from './Description';

export default function Product() {
  const { id } = useParams();
  const { products, loading, add } = useStore();
  const product = products.find((p) => p.id === id);
  if (loading) return <p>Loading…</p>;
  if (!product) return <p>Product not found. <Link to="/">Back to shop</Link></p>;
  const { title, author, year, category, price, cover } = product;
  return (
    <div className="detail">
      <Cover src={cover} title={title} />
      <div>
        <h1>{title}</h1>
        <p>Author: {author}<br />Category: {category}<br />First published: {year}</p>
        <Stars product={product} />
        <Description product={product} />
        <h2>Rs. {price}</h2>
        <button onClick={() => add(product)}>Add to cart</button> <Link to="/">Back to shop</Link>
        <Reviews id={product.id} />
      </div>
    </div>
  );
}
