import { useState } from 'react';
import { categories, useStore } from '../StoreContext';
import Card from './Card';

export default function Shop() {
  const { products, loading, error, ratingOf } = useStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('default');
  const [minRating, setMinRating] = useState(0);

  const shown = products.filter(
    (p) => (category === 'All' || p.category === category) && (minRating === 0 || ratingOf(p).average >= minRating) && `${p.title} ${p.author}`.toLowerCase().includes(query.toLowerCase())
  );
  const sorters = {
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    rating: (a, b) => ratingOf(b).average - ratingOf(a).average,
  };
  if (sorters[sort]) shown.sort(sorters[sort]);

  return (
    <>
      <section className="hero"><h1>Find your next read</h1><p>Books, novels, magazines and comics in one shop.</p></section>
      <div className="tools">
        <input placeholder="Search title or author" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="default">Sort: default</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Rating: high to low</option>
        </select>
        <select value={minRating} onChange={(e) => setMinRating(Number(e.target.value))}>
          <option value="0">All ratings</option><option value="4">4★ and above</option><option value="3">3★ and above</option><option value="2">2★ and above</option>
        </select>
      </div>
      <div className="chips">
        {['All', ...Object.keys(categories)].map((c) => <button key={c} className={c === category ? '' : 'ghost'} onClick={() => setCategory(c)}>{c}</button>)}
      </div>
      {loading && <p>Loading products…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && shown.length === 0 && <p>No product found.</p>}
      <div className="grid">{shown.map((p) => <Card key={p.id} product={p} />)}</div>
    </>
  );
}
