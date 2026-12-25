
import { useEffect, useState } from 'react';

type Charm = {
  id: number;
  name: string;
  image: string;
  price: number;
  category: string;
  x?: number;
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

// Chain layer position, in % of the neck photo
const CHAIN_BOX = { left: 15.0, top: 26.1, width: 73.1, height: 40.8, rotate: 0.5 };
// How far a charm can move along the chain (% of the photo width)
const MIN_X = CHAIN_BOX.left + 4;
const MAX_X = CHAIN_BOX.left + CHAIN_BOX.width - 4;
const CENTER_X = CHAIN_BOX.left + CHAIN_BOX.width / 2;

const chainFilters: Record<string, string> = {
  Gold: 'none',
  Silver: 'grayscale(1) brightness(1.15)',
};

export default function App() {
  const [chain, setChain] = useState('Gold');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState<Charm[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<{ chain: string; charms: Charm[] }[]>([]);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);

  const chainPrice = 180;
  const [zoom, setZoom] = useState(1);

  // Reads the transparent chain image and stores the height of the chain in every column
  const [chainPath, setChainPath] = useState<(number | null)[]>([]);

  useEffect(() => {
    const image = new Image();
    image.onload = () => {
      const width = 500;
      const height = Math.round((image.height / image.width) * width);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) return;
      context.drawImage(image, 0, 0, width, height);
      const pixels = context.getImageData(0, 0, width, height).data;

      setChainPath(
        Array.from({ length: width }, (_, column) => {
          let sum = 0;
          let count = 0;
          for (let row = 0; row < height; row++) {
            if (pixels[(row * width + column) * 4 + 3] > 100) {
              sum += row;
              count++;
            }
          }
          return count ? sum / count / height : null;
        })
      );
    };
    image.src = '/gold-chain.png';
  }, []);

  // All points of the chain, turned by the same angle as the image
  function getChainPoints() {
    // Turn every point of the chain by the same angle as the image
    const angle = (CHAIN_BOX.rotate * Math.PI) / 180;
    const centerX = CHAIN_BOX.left + CHAIN_BOX.width / 2;
    const centerY = CHAIN_BOX.top + CHAIN_BOX.height / 2;
    const points: { x: number; y: number }[] = [];

    chainPath.forEach((value, column) => {
      if (value === null) return;

      // The photo is 3:2, so vertical distances are scaled before turning
      const dx = CHAIN_BOX.left + (column / chainPath.length) * CHAIN_BOX.width - centerX;
      const dy = (CHAIN_BOX.top + value * CHAIN_BOX.height - centerY) / 1.5;

      points.push({
        x: centerX + dx * Math.cos(angle) - dy * Math.sin(angle),
        y: centerY + (dx * Math.sin(angle) + dy * Math.cos(angle)) * 1.5,
      });
    });

    return points;
  }

  const chainPoints = getChainPoints();

  // Returns the point on the chain closest to the requested x
  function getChainPoint(x: number) {
    let best: { x: number; y: number } | null = null;
    for (const point of chainPoints) {
      if (!best || Math.abs(point.x - x) < Math.abs(best.x - x)) best = point;
    }
    return best;
  }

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

      return updated.map((item, index) => ({
        ...item,
        x:
          count === 1
            ? CENTER_X
            : MIN_X + 6 + (index / (count - 1)) * (MAX_X - MIN_X - 12),
      }));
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
    const x = Math.max(MIN_X, Math.min(MAX_X, rawX));

    setSelected((previous) =>
      previous.map((item, i) => (i === index ? { ...item, x } : item))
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
        .charm-grid { display:grid; grid-template-columns:repeat(5, minmax(0, 1fr)); gap:4px; }
        .layout .panel:first-child { padding:22px 10px; }
        .charm { border:1px solid #f0e2e8; border-radius:10px; background:#fffafd; padding:6px 0; text-align:center; color:#634858; }
        .charm:hover { border-color:#c97999; background:#fff3f8; }
        .charm-image { display:block; width:100%; height:46px; object-fit:contain; margin:0 auto 4px; }
        .charm-name { display:block; font-size:8px; line-height:1.2; overflow-wrap:anywhere; font-weight:bold; }
        .price { display:block; color:#ad6482; font-size:9px; margin-top:3px; }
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

            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, margin: '8px 0' }}>
              <button
                className="chain-btn"
                aria-label="Zoom out"
                onClick={() => setZoom((value) => Math.max(1, value - 0.25))}
              >
                −
              </button>
              <span style={{ fontSize: 12, minWidth: 40 }}>{Math.round(zoom * 100)}%</span>
              <button
                className="chain-btn"
                aria-label="Zoom in"
                onClick={() => setZoom((value) => Math.min(2.5, value + 0.25))}
              >
                +
              </button>
            </div>

            <div style={{ width: '100%', maxWidth: 440, margin: '0 auto', overflow: 'hidden', borderRadius: 14 }}>
            <div
              className="necklace"
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '440px',
                aspectRatio: '3 / 2',
                margin: '0 auto',
                transform: `scale(${zoom})`,
                transformOrigin: '50% 35%',
                overflow: 'hidden',
                borderRadius: 14,
                touchAction: 'manipulation',
              }}
            >
              <img
                src="/neck-model.png"
                alt="Model neck"
                draggable={false}
                style={{ display: 'block', width: '100%', height: '100%', pointerEvents: 'none' }}
              />
              {chain === 'Invisible' ? (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
                >
                  <polyline
                    points={chainPoints.map((point) => `${point.x},${point.y}`).join(' ')}
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.15)"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              ) : (
                <img
                src="/gold-chain.png"
                alt={`${chain} chain`}
                draggable={false}
                style={{
                  position: 'absolute',
                  left: `${CHAIN_BOX.left}%`,
                  top: `${CHAIN_BOX.top}%`,
                  width: `${CHAIN_BOX.width}%`,
                  height: `${CHAIN_BOX.height}%`,
                  filter: chainFilters[chain],
                  transform: `rotate(${CHAIN_BOX.rotate}deg)`,
                  pointerEvents: 'none',
                }}
              />
              )}

              {selected.map((charm, index) => {
                const position = getChainPoint(charm.x ?? CENTER_X);
                if (!position) return null;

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
                      transform: 'translate(-50%, -11%)',
                      width: '14px',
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
                        display: 'block',
                        width: '100%',
                        pointerEvents: 'none',
                      }}
                    />
                  </div>
                );
              })}
            </div>
            </div>

            <div className="chain-options">
              {['Silver', 'Gold', 'Invisible'].map((item) => (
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