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
  const res = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=12&fields=key,title,author_name,cover_i,first_publish_year,ratings_average,ratings_count,first_sentence,subject`);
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

async function loadWithRetry(entry, tries = 3) {
  try {
    return await load(entry);
  } catch (err) {
    if (tries <= 1) throw err;
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return loadWithRetry(entry, tries - 1);
  }
}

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
    Promise.allSettled(Object.entries(categories).map((entry) => loadWithRetry(entry)))
      .then((results) => {
        const items = results.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
        setProducts(items);
        if (!items.length) setError('Products could not be loaded. Please refresh the page.');
      })
      .finally(() => setLoading(false));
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