import { useState } from 'react';
import { useStore } from '../StoreContext';

export function Stars({ product }) {
  const { ratingOf } = useStore();
  const { average, count } = ratingOf(product);
  if (!count) return <small>No rating yet</small>;
  const full = Math.round(average);
  return <div><span className="stars">{'★'.repeat(full)}{'☆'.repeat(5 - full)}</span> <small>{average.toFixed(1)} ({count})</small></div>;
}

export default function Reviews({ id }) {
  const { reviews, addReview } = useStore();
  const [form, setForm] = useState({ name: '', stars: '5', text: '' });
  const list = reviews[id] ?? [];
  const change = ({ target: { name, value } }) => setForm({ ...form, [name]: value });
  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.text.trim()) return;
    addReview(id, { ...form, stars: Number(form.stars) });
    setForm({ name: '', stars: '5', text: '' });
  };

  return (
    <details className="reviews">
      <summary>Reviews ({list.length})</summary>
      {list.length === 0 && <p><small>No reviews yet. Be the first.</small></p>}
      {list.map((r, i) => <p key={i}><strong>{r.name}</strong> <span className="stars">{'★'.repeat(r.stars)}</span><br />{r.text}</p>)}
      <form onSubmit={submit}>
        <input name="name" placeholder="Your name" required value={form.name} onChange={change} />
        <select name="stars" value={form.stars} onChange={change}>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}
        </select>
        <input name="text" placeholder="Your review" required value={form.text} onChange={change} />
        <button>Submit</button>
      </form>
    </details>
  );
}
