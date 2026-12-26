import { Link } from 'react-router-dom';
import { useStore } from '../StoreContext';

export const Cover = ({ src, title }) => (src ? <img src={src} alt={title} /> : <div className="nocover">No cover</div>);

export default function Card({ product }) {
  const { add } = useStore();
  const { id, title, author, category, cover, price } = product;
  return (
    <article className="card">
      <Link to={`/product/${id}`}><Cover src={cover} title={title} /><h3>{title}</h3></Link>
      <small>{category} · {author}</small>
      <strong>Rs. {price}</strong>
      <button onClick={() => add(product)}>Add to cart</button>
    </article>
  );
}
