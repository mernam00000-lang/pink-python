import { useState } from 'react';
import { supabase } from './supabase';

export type BagItem = {
  chain: string;
  charms: { id: number; name: string; price: number }[];
};

type Props = {
  cart: BagItem[];
  chainPrice: number;
  onRemove: (index: number) => void;
  onOrdered: () => void;
  onClose: () => void;
};

const field = {
  width: '100%',
  padding: '11px 12px',
  marginTop: 10,
  border: '1px solid #e9d3dd',
  borderRadius: 10,
  font: 'inherit',
  fontSize: 14,
  background: 'white',
  color: '#30252a',
};

export default function Bag({ cart, chainPrice, onRemove, onOrdered, onClose }: Props) {
  const [step, setStep] = useState<'bag' | 'details' | 'done'>('bag');
  const [form, setForm] = useState({ name: '', phone: '', city: '', address: '', notes: '' });
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState({ orderNumber: 0, total: 0, whatsappSent: false });

  const priceOf = (item: BagItem) =>
    chainPrice + item.charms.reduce((sum, charm) => sum + charm.price, 0);
  const total = cart.reduce((sum, item) => sum + priceOf(item), 0);

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((previous) => ({ ...previous, [key]: value }));

  async function placeOrder() {
    setError('');
    const phone = form.phone.replace(/[\s-]/g, '');

    if (!form.name.trim() || !form.city.trim() || !form.address.trim()) {
      return setError('Please fill in your name, city and address.');
    }
    if (!/^01[0125]\d{8}$/.test(phone)) {
      return setError('Enter a valid Egyptian mobile number, e.g. 01012345678.');
    }
    if (!consent) return setError('Please agree to receive your confirmation on WhatsApp.');
    if (!supabase) return setError('Online ordering is not available yet.');

    setSending(true);
    const { data, error: failure } = await supabase.functions.invoke('place-order', {
      body: {
        ...form,
        phone,
        items: cart.map((item) => ({
          chain: item.chain,
          charmIds: item.charms.map((charm) => charm.id),
        })),
      },
    });
    setSending(false);

    if (failure || !data?.orderNumber) {
      return setError('We could not place your order. Please try again.');
    }

    setResult(data);
    setStep('done');
    onOrdered();
  }

  return (
    <div className="cart-overlay" onClick={onClose}>
      <div className="cart-box" onClick={(event) => event.stopPropagation()}>
        <button className="remove" style={{ float: 'right' }} aria-label="Close" onClick={onClose}>
          ×
        </button>

        {step === 'bag' && (
          <>
            <h2>Your Shopping Bag</h2>
            {cart.length === 0 && <p className="empty">Your bag is empty.</p>}
            {cart.map((item, index) => (
              <div key={index} className="summary-row">
                <span>
                  {item.chain} necklace
                  <br />
                  <small>{item.charms.map((charm) => charm.name).join(', ')}</small>
                </span>
                <span style={{ whiteSpace: 'nowrap' }}>
                  EGP {priceOf(item)}{' '}
                  <button className="remove" aria-label="Remove" onClick={() => onRemove(index)}>
                    ×
                  </button>
                </span>
              </div>
            ))}
            {cart.length > 0 && (
              <>
                <p className="total">EGP {total}</p>
                <button className="primary" onClick={() => setStep('details')}>
                  CHECKOUT
                </button>
              </>
            )}
            <button className="secondary" onClick={onClose}>
              Continue shopping
            </button>
          </>
        )}

        {step === 'details' && (
          <>
            <h2>Delivery Details</h2>
            <input style={field} placeholder="Full name" value={form.name} onChange={(e) => set('name')(e.target.value)} />
            <input style={field} placeholder="WhatsApp number (01xxxxxxxxx)" inputMode="tel" value={form.phone} onChange={(e) => set('phone')(e.target.value)} />
            <input style={field} placeholder="City / Governorate" value={form.city} onChange={(e) => set('city')(e.target.value)} />
            <textarea style={field} placeholder="Full address" rows={3} value={form.address} onChange={(e) => set('address')(e.target.value)} />
            <input style={field} placeholder="Notes (optional)" value={form.notes} onChange={(e) => set('notes')(e.target.value)} />

            <p style={{ fontSize: 13 }}>Payment: cash on delivery</p>
            <p className="total">EGP {total}</p>
            <p style={{ fontSize: 11 }}>Delivery fees are not included.</p>

            <label style={{ display: 'flex', gap: 8, fontSize: 12 }}>
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              Send my order confirmation on WhatsApp
            </label>

            {error && <p role="alert" style={{ color: '#b00020', fontSize: 13 }}>{error}</p>}

            <button className="primary" disabled={sending || cart.length === 0} onClick={placeOrder}>
              {sending ? 'PLACING ORDER…' : 'CONFIRM ORDER'}
            </button>
            <button className="secondary" onClick={() => setStep('bag')}>
              Back to bag
            </button>
          </>
        )}

        {step === 'done' && (
          <>
            <h2>Thank you ♡</h2>
            <p>
              Order #{result.orderNumber} is received. Total: EGP {result.total}.
            </p>
            <p style={{ fontSize: 13 }}>
              {result.whatsappSent
                ? 'A confirmation is on its way to your WhatsApp.'
                : 'We could not send the WhatsApp message, but your order is saved.'}
            </p>
            <button className="primary" onClick={onClose}>
              CONTINUE SHOPPING
            </button>
          </>
        )}
      </div>
    </div>
  );
}
