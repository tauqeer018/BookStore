import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../StoreContext';

export default function Cart() {
  const { cart, changeQty, clear, total } = useStore();
  const [form, setForm] = useState({ name: '', phone: '', address: '' });
  const [done, setDone] = useState('');
  const change = ({ target: { name, value } }) => setForm({ ...form, [name]: value });
  const submit = (e) => {
    e.preventDefault();
    setDone(`Thank you ${form.name}! Your demo order of Rs. ${total} is placed.`);
    clear();
  };

  if (done) return <p>{done} <Link to="/">Continue shopping</Link></p>;
  if (!cart.length) return <p>Your cart is empty. <Link to="/">Browse products</Link></p>;
  return (
    <>
      <h1>Your cart</h1>
      {cart.map(({ id, title, price, qty }) => (
        <div className="row" key={id}>
          <span>{title} (Rs. {price})</span>
          <span><button className="ghost" onClick={() => changeQty(id, -1)}>−</button> {qty} <button className="ghost" onClick={() => changeQty(id, 1)}>+</button></span>
        </div>
      ))}
      <h2>Total: Rs. {total}</h2>
      <form className="checkout" onSubmit={submit}>
        <input name="name" placeholder="Full name" required value={form.name} onChange={change} />
        <input name="phone" type="tel" placeholder="Phone number" required value={form.phone} onChange={change} />
        <input name="address" placeholder="Delivery address" required value={form.address} onChange={change} />
        <button>Place order</button>
      </form>
    </>
  );
}
