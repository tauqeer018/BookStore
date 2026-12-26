import { createContext, useContext, useEffect, useState } from 'react';

export const categories = {
  Books: 'subject:science',
  Novels: 'subject:novels',
  Magazines: 'subject:periodicals',
  Comics: 'subject:"comic books"',
};

const StoreContext = createContext();
export const useStore = () => useContext(StoreContext);

async function load([category, query]) {
  const res = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=12&fields=key,title,author_name,cover_i,first_publish_year,ratings_average,ratings_count,first_sentence,subject`, {
    signal: AbortSignal.timeout(10000), // stop waiting after 10 seconds
  });
  if (!res.ok) throw new Error('Request failed');
  const { docs } = await res.json();
  const describe = (category, author, year, sentence, subject) => {
    const text = sentence?.[0] ??
      `${category} item by ${author ?? 'an unknown author'}${year ? `, first published in ${year}` : ''}.` +
      (subject ? ` Topics: ${subject.slice(0, 3).join(', ')}.` : '');
    return text.length > 120 ? `${text.slice(0, 117)}...` : text;
  };
  return docs.map(({ key, title, author_name, cover_i, first_publish_year, ratings_average, ratings_count, first_sentence, subject }, i) => ({
    id: `${category}-${key.split('/').pop()}`,
    category, title,
    description: describe(category, author_name?.[0], first_publish_year, first_sentence, subject),
    apiRating: ratings_average ?? 0,
    apiCount: ratings_count ?? 0,
    author: author_name?.[0] ?? 'Unknown author',
    year: first_publish_year ?? 'n/a',
    cover: cover_i ? `https://covers.openlibrary.org/b/id/${cover_i}-M.jpg` : null,
    price: 450 + ((i * 7 + category.length) % 12) * 100, // demo price
  }));
}

// Saved books, shown for a category only if its API request fails
const backup = [
  ['Books', 'OL1983087W', 'Biology', 'Neil Alexander Campbell', 1987, 581911],
  ['Books', 'OL74128W', 'A Short History of Nearly Everything', 'Bill Bryson', 2003, 12725620],
  ['Novels', 'OL46390W', 'The Foundation Trilogy', 'Isaac Asimov', 1950, 6502517],
  ['Novels', 'OL21745884W', 'Project Hail Mary', 'Andy Weir', 2021, 11200092],
  ['Magazines', 'saved1', 'National Geographic', 'National Geographic Society', 1888],
  ['Magazines', 'saved2', 'Time', 'Time Inc.', 1923],
  ['Comics', 'saved3', 'Watchmen', 'Alan Moore', 1986],
  ['Comics', 'saved4', 'Maus', 'Art Spiegelman', 1986],
].map(([category, key, title, author, year, coverId], i) => ({
  id: `${category}-${key}`,
  category, title, author, year,
  description: `${category} item by ${author}, first published in ${year}.`,
  apiRating: 0,
  apiCount: 0,
  cover: coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : null,
  price: 500 + i * 100, // demo price
}));

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cart')) ?? []; } catch { return []; }
  });

  const [reviews, setReviews] = useState(() => {
    try { return JSON.parse(localStorage.getItem('reviews')) ?? {}; } catch { return {}; }
  });
  useEffect(() => { localStorage.setItem('reviews', JSON.stringify(reviews)); }, [reviews]);

  const addReview = (id, review) => setReviews((all) => ({ ...all, [id]: [review, ...(all[id] ?? [])] }));
  const ratingOf = ({ id, apiRating, apiCount }) => {
    const mine = reviews[id] ?? [];
    const count = apiCount + mine.length;
    const sum = mine.reduce((s, r) => s + r.stars, apiRating * apiCount);
    return { average: count ? sum / count : 0, count };
  };

  useEffect(() => {
    const entries = Object.entries(categories);
    Promise.allSettled(entries.map(load)).then((results) => {
      const items = results.flatMap((r, i) =>
        r.status === 'fulfilled' ? r.value : backup.filter((b) => b.category === entries[i][0])
      );
      setProducts(items);
      if (results.some((r) => r.status === 'rejected'))
        setError('Some live data could not be loaded. Showing saved books for those categories.');
      setLoading(false);
    });
  }, []);

  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)); }, [cart]);

  const add = (product) =>
    setCart((items) =>
      items.find((x) => x.id === product.id)
        ? items.map((x) => (x.id === product.id ? { ...x, qty: x.qty + 1 } : x))
        : [...items, { ...product, qty: 1 }]
    );
  const changeQty = (id, step) =>
    setCart((items) => items.map((x) => (x.id === id ? { ...x, qty: x.qty + step } : x)).filter((x) => x.qty > 0));
  const clear = () => setCart([]);
  const count = cart.reduce((n, x) => n + x.qty, 0);
  const total = cart.reduce((n, x) => n + x.qty * x.price, 0);

  return <StoreContext.Provider value={{ reviews, addReview, ratingOf, products, loading, error, cart, add, changeQty, clear, count, total }}>{children}</StoreContext.Provider>;
}
