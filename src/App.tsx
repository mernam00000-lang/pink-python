
import { useState } from 'react';

type Charm = {
  id: number;
  name: string;
  image: string;
  price: number;
  category: string;
  x?: number;
  y?: number;
};

const charms: Charm[] = [
  { id: 1, name: 'Garnet', image: '/garnet.png', price: 45, category: 'Red' },
  { id: 2, name: 'Amethyst', image: '/amethyst.png', price: 50, category: 'Purple' },
  { id: 3, name: 'Aquamarine', image: '/aquamarine.png', price: 50, category: 'Blue' },
  { id: 4, name: 'Diamond', image: '/diamond.png', price: 60, category: 'Clear' },
  { id: 5, name: 'Emerald', image: '/emerald.png', price: 55, category: 'Green' },
  { id: 6, name: 'Alexandrite', image: '/alexandrite.png', price: 55, category: 'Purple' },
  { id: 7, name: 'Ruby', image: '/ruby.png', price: 50, category: 'Red' },
  { id: 8, name: 'Peridot', image: '/peridot.png', price: 45, category: 'Green' },
  { id: 9, name: 'Sapphire', image: '/sapphire.png', price: 55, category: 'Blue' },
  { id: 10, name: 'Pink Tourmaline', image: '/pink-tourmaline.png', price: 50, category: 'Pink' },
  { id: 11, name: 'Citrine', image: '/citrine.png', price: 45, category: 'Yellow' },
  { id: 12, name: 'Blue Topaz', image: '/blue-topaz.png', price: 50, category: 'Blue' },
];

const categories = ['All', 'Red', 'Purple', 'Blue', 'Green', 'Pink', 'Clear', 'Yellow'];

function getPathPosition(x: number) {
  const t = (x - 25) / 55;
  const y = 38 + Math.sin(t * Math.PI) * 43;
  return { x, y };
}

export default function App() {
  const [chain, setChain] = useState('Silver');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState<Charm[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<{ chain: string; charms: Charm[] }[]>([]);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);

  const chainPrice = 180;

  const total =
    chainPrice + selected.reduce((sum, item) => sum + item.price, 0);

  const filtered =
    category === 'All'
      ? charms
      : charms.filter((item) => item.category === category);


      function addCharm(charm: Charm) {
        setSelected((previous) => {
          const updated = [...previous, charm];
          const count = updated.length;
      
          return updated.map((item, index) => {
            const x =
              count === 1
                ? 52.5
                : 25 + (index / (count - 1)) * 55;
      
            const position = getPathPosition(x);
      
            return { ...item, ...position };
          });
        });
      }
      

  function addToCart() {
    if (selected.length === 0) return;

    setCart([...cart, { chain, charms: selected }]);
    setSelected([]);
    setDraggingIndex(null);
    setCartOpen(true);
  }

  function moveCharm(index: number, clientX: number, bounds: DOMRect) {
    const rawX = ((clientX - bounds.left) / bounds.width) * 100;
    const x = Math.max(25, Math.min(80, rawX));
    const position = getPathPosition(x);

    setSelected((previous) =>
      previous.map((item, i) =>
        i === index ? { ...item, ...position } : item
      )
    );
  }

  return (
    <div className="store">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; font-family: Arial, sans-serif; background: #fffafa; color: #30252a; }
        button { cursor: pointer; font: inherit; }
        .store { min-height: 100vh; }
        .topbar { background: #f9dce7; padding: 13px 6%; display:flex; justify-content:space-between; align-items:center; }
        .brand { font-size: 25px; font-weight: 900; letter-spacing: 3px; color:#9d4569; }
        .toplink { border:0; background:transparent; color:#71364f; font-weight:bold; }
        .hero { text-align:center; padding:38px 15px 25px; }
        .eyebrow { color:#bd6e8c; letter-spacing:4px; font-size:11px; font-weight:bold; }
        h1 { font-size: clamp(30px,5vw,48px); margin:12px 0; color:#69374d; }
        .subtitle { color:#987d88; font-size:14px; }
        .layout { display:grid; grid-template-columns:1fr 1.3fr 0.85fr; gap:22px; max-width:1250px; margin:20px auto 60px; padding:0 22px; }
        .panel { background:white; border:1px solid #f1e3e9; border-radius:18px; padding:22px; }
        .panel h2 { font-size:17px; margin:0 0 18px; color:#704157; }
        .categories { display:flex; flex-wrap:wrap; gap:7px; margin-bottom:18px; }
        .cat { border:1px solid #efd8e2; background:white; color:#8d6878; padding:8px 11px; border-radius:20px; font-size:12px; }
        .cat.active { background:#a84f73; color:white; border-color:#a84f73; }
        .charm-grid { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
        .charm { border:1px solid #f0e2e8; border-radius:13px; background:#fffafd; padding:13px 7px; text-align:center; color:#634858; }
        .charm:hover { border-color:#c97999; background:#fff3f8; }
        .charm-image { display:block; width:100%; height:100px; object-fit:contain; margin:0 auto 8px; }
        .charm-name { display:block; font-size:12px; font-weight:bold; }
        .price { display:block; color:#ad6482; font-size:12px; margin-top:5px; }
        .preview { background:#fcebf1; border-radius:18px; padding:25px 18px; text-align:center; min-height:430px; display:flex; flex-direction:column; justify-content:space-between; }
        .preview-label { font-size:11px; letter-spacing:3px; color:#a56880; font-weight:bold; }
        .necklace { width:30%; max-width:440px; margin:10px auto; }
        .chain-options { display:flex; justify-content:center; gap:9px; flex-wrap:wrap; }
        .chain-btn { border:1px solid #e6cbd6; border-radius:20px; background:white; padding:9px 14px; color:#765365; font-size:12px; }
        .chain-btn.active { background:#a84f73; color:white; border-color:#a84f73; }
        .summary-row { display:flex; justify-content:space-between; gap:10px; padding:12px 0; border-bottom:1px solid #f3e8ed; font-size:13px; }
        .total { font-size:23px; font-weight:bold; color:#9e4b6d; }
        .primary { background:#a84f73; color:white; border:0; border-radius:25px; padding:14px 18px; width:100%; font-weight:bold; margin-top:18px; }
        .primary:hover { background:#883c5d; }
        .secondary { background:white; border:1px solid #e9d3dd; color:#946078; border-radius:20px; padding:9px 15px; margin-top:12px; }
        .selected-item { display:flex; justify-content:space-between; align-items:center; font-size:12px; padding:7px 0; border-bottom:1px solid #f5edf0; }
        .selected-stone { width:30px; height:30px; object-fit:contain; vertical-align:middle; margin-right:6px; }
        .remove { border:0; background:transparent; color:#bd6c89; font-size:17px; }
        .empty { color:#b49aa6; font-size:13px; padding:12px 0; }
        .footer { text-align:center; color:#a88d99; padding:20px; font-size:11px; letter-spacing:2px; }
        .cart-overlay { position:fixed; inset:0; background:#0006; display:flex; justify-content:flex-end; z-index:5; }
        .cart-box { background:white; width:min(380px,90vw); height:100%; padding:28px; overflow:auto; }
        @media(max-width:850px) { .layout { grid-template-columns:1fr; max-width:550px; } .preview { min-height:350px; } }
      `}</style>

      <header className="topbar">
        <div className="brand">PINK PYTHON</div>
        <button className="toplink" onClick={() => setCartOpen(true)}>
          BAG ({cart.length})
        </button>
      </header>

      <section className="hero">
        <div className="eyebrow">YOUR STYLE · YOUR STORY</div>
        <h1>Create Your Own Necklace</h1>
        <div className="subtitle">
          Choose your chain, add your favorite charms, make it yours.
        </div>
      </section>

      <main className="layout">
        <section className="panel">
          <h2>01 — Choose Your Charms</h2>

          <div className="categories">
            {categories.map((item) => (
              <button
                key={item}
                className={`cat ${category === item ? 'active' : ''}`}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="charm-grid">
            {filtered.map((charm) => (
              <button
                className="charm"
                key={charm.id}
                onClick={() => addCharm(charm)}
              >
                <img className="charm-image" src={charm.image} alt={charm.name} />
                <span className="charm-name">{charm.name}</span>
                <span className="price">+ EGP {charm.price}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>02 — Your Necklace</h2>

          <div className="preview">
            <div className="preview-label">LIVE PREVIEW</div>

            <div
              className="necklace"
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '440px',
                height: '250px',
                margin: '0 auto',
                overflow: 'hidden',
                touchAction: 'none',
              }}
            >
              <img
                src="https://raw.githubusercontent.com/mernam00000-lang/pink-python/main/chain.webp.png"
                alt="Pink Python Necklace"
                draggable={false}
                style={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  objectPosition: 'center',
                  top: 0,
                  left: 0,
                  zIndex: 1,
                  pointerEvents: 'none',
                }}
              />

              {selected.map((charm, index) => {
                const position =
                  charm.x === undefined
                    ? getPathPosition(25 + (index / 7) * 55)
                    : { x: charm.x, y: charm.y! };

                return (
                  <div
                    key={`${charm.id}-${index}`}
                    onPointerDown={(event) => {
                      event.preventDefault();
                      setDraggingIndex(index);
                      event.currentTarget.setPointerCapture(event.pointerId);
                    }}
                    onPointerMove={(event) => {
                      if (draggingIndex !== index) return;
                      const bounds =
                        event.currentTarget.parentElement!.getBoundingClientRect();
                      moveCharm(index, event.clientX, bounds);
                    }}
                    onPointerUp={() => setDraggingIndex(null)}
                    onPointerCancel={() => setDraggingIndex(null)}
                    style={{
                      position: 'absolute',
                      left: `${position.x}%`,
                      top: `${position.y}%`,
                      transform: 'translate(-50%, -50%)',
                      width: '14px',
                      height: '34px',
                      cursor: draggingIndex === index ? 'grabbing' : 'grab',
                      touchAction: 'none',
                      userSelect: 'none',
                      WebkitUserSelect: 'none',
                      zIndex: 2,
                    }}
                  >
                    <img
                      src={charm.image}
                      alt={charm.name}
                      draggable={false}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        pointerEvents: 'none',
                      }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="chain-options">
              {['Silver', 'Gold', 'Rose Gold'].map((item) => (
                <button
                  key={item}
                  className={`chain-btn ${chain === item ? 'active' : ''}`}
                  onClick={() => setChain(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <div style={{ color: '#987d88', fontSize: 12 }}>
              {selected.length} charm(s) added
            </div>
          </div>

          <h2 style={{ marginTop: 20 }}>Your Charms</h2>

          {selected.length === 0 ? (
            <div className="empty">
              Your necklace is waiting for its charms ♡
            </div>
          ) : (
            selected.map((item, index) => (
              <div className="selected-item" key={`${item.id}-${index}`}>
                <span>
                  <img className="selected-stone" src={item.image} alt={item.name} />
                  {item.name}
                </span>
                <span>
                  EGP {item.price}{' '}
                  <button
                    className="remove"
                    onClick={() =>
                      setSelected((previous) =>
                        previous.filter((_, i) => i !== index)
                      )
                    }
                  >
                    ×
                  </button>
                </span>
              </div>
            ))
          )}

          <button
            className="secondary"
            onClick={() => {
              setSelected([]);
              setDraggingIndex(null);
            }}
          >
            Clear necklace
          </button>
        </section>

        <section className="panel">
          <h2>03 — Your Order</h2>

          <div className="summary-row">
            <span>Chain · {chain}</span>
            <span>EGP {chainPrice}</span>
          </div>

          <div className="summary-row">
            <span>Charms ({selected.length})</span>
            <span>EGP {total - chainPrice}</span>
          </div>

          <div className="summary-row" style={{ border: 0, marginTop: 12 }}>
            <strong>Total</strong>
            <span className="total">EGP {total}</span>
          </div>

          <button
            className="primary"
            onClick={addToCart}
            disabled={selected.length === 0}
            style={{ opacity: selected.length === 0 ? 0.5 : 1 }}
          >
            ADD TO BAG
          </button>

          <p
            style={{
              color: '#ad929e',
              fontSize: 11,
              lineHeight: 1.7,
              textAlign: 'center',
            }}
          >
            Your necklace, your way. Made with love.
          </p>
        </section>
      </main>

      <footer className="footer">PINK PYTHON · MADE TO BE YOURS</footer>

      {cartOpen && (
        <div className="cart-overlay" onClick={() => setCartOpen(false)}>
          <div
            className="cart-box"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="remove"
              style={{ float: 'right' }}
              onClick={() => setCartOpen(false)}
            >
              ×
            </button>

            <h2>Your Shopping Bag</h2>

            {cart.length === 0 ? (
              <p className="empty">Your bag is empty.</p>
            ) : (
              cart.map((item, index) => (
                <div key={index} className="summary-row">
                  <span>
                    {item.chain} necklace · {item.charms.length} charms
                  </span>
                  <span>
                    EGP{' '}
                    {180 +
                      item.charms.reduce((sum, charm) => sum + charm.price, 0)}
                  </span>
                </div>
              ))
            )}

            <p style={{ fontSize: 11, color: '#a88d99' }}>
              This is a preview bag. Online checkout will be connected in a
              later step.
            </p>

            <button className="primary" onClick={() => setCartOpen(false)}>
              CONTINUE SHOPPING
            </button>
          </div>
        </div>
      )}
    </div>
  );
}