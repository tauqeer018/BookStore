import { useEffect, useState } from 'react';

const cache = {};

export default function Description({ product }) {
  const workId = product.id.split('-')[1];
  const [text, setText] = useState('');

  useEffect(() => {
    let active = true;
    cache[workId] ??= fetch(`https://openlibrary.org/works/${workId}.json`)
      .then((res) => (res.ok ? res.json() : {}))
      .then(({ description }) => description?.value ?? description ?? '')
      .catch(() => '');
    cache[workId].then((value) => {
      if (!active) return;
      const clean = value.split(/\r?\n\r?\n|----/)[0].replace(/\[([^\]]+)\](\([^)]*\)|\[[^\]]*\])/g, '$1').replace(/[*_]/g, '');
      setText(clean.length > 160 ? `${clean.slice(0, 157)}...` : clean);
    });
    return () => { active = false; };
  }, [workId]);

  return (
    <div>
      <h4>Description</h4>
      <p className="desc">{text || product.description}</p>
    </div>
  );
}
