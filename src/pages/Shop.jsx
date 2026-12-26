import { useState } from 'react';
import { categories, useStore } from '../StoreContext';
import Card from './Card';

export default function Shop() {
  const { products, loading, error } = useStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('default');

  const shown = products.filter(
    (p) => (category === 'All' || p.category === category) && `${p.title} ${p.author}`.toLowerCase().includes(query.toLowerCase())
  );
  if (sort !== 'default') shown.sort((a, b) => (sort === 'low' ? a.price - b.price : b.price - a.price));

  return (
    <>
      <section className="hero"><h1>Find your next read</h1><p>Books, novels, magazines and comics in one shop.</p></section>
      <div className="tools">
        <input placeholder="Search title or author" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="default">Sort: default</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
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
