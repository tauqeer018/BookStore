import { useState } from 'react';
import { useStore } from '../StoreContext';

const samples = [
  { name: 'Ayesha', stars: 5, text: 'Really enjoyed it, would read again.' },
  { name: 'Bilal', stars: 4, text: 'Good read and worth the price.' },
  { name: 'Hira', stars: 4, text: 'Interesting from start to end.' },
  { name: 'Usman', stars: 3, text: 'Decent, though a bit slow in places.' },
  { name: 'Maryam', stars: 5, text: 'Great pick for a weekend.' },
  { name: 'Zain', stars: 4, text: 'Liked it, the cover looks nice too.' },
];
const samplesFor = (id) => {
  const n = [...id].reduce((s, ch) => s + ch.charCodeAt(0), 0) % samples.length;
  return [samples[n], samples[(n + 1) % samples.length]];
};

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
  const list = [...(reviews[id] ?? []), ...samplesFor(id).map((s) => ({ ...s, sample: true }))];
  const change = ({ target: { name, value } }) => setForm({ ...form, [name]: value });
  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.text.trim()) return;
    addReview(id, { ...form, stars: Number(form.stars) });
    setForm({ name: '', stars: '5', text: '' });
  };

  return (
    <div className="reviews">
      <h4>Reviews ({list.length})</h4>
      {list.map((r, i) => <p key={i}><strong>{r.name}</strong> <span className="stars">{'★'.repeat(r.stars)}</span>{r.sample && <small> · Sample</small>}<br />{r.text}</p>)}
      <details>
      <summary>Write a review</summary>
      <form onSubmit={submit}>
        <input name="name" placeholder="Your name" required value={form.name} onChange={change} />
        <select name="stars" value={form.stars} onChange={change}>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}
        </select>
        <input name="text" placeholder="Your review" required value={form.text} onChange={change} />
        <button>Submit</button>
      </form>
      </details>
    </div>
  );
}
