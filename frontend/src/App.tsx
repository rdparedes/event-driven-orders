import { useState } from 'react';
import axios from 'axios';
import './index.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface Item {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

const MOCK_ITEMS: Item[] = [
  { id: 'item-1', name: 'Wireless Headphones', price: 199.99, quantity: 1 },
  { id: 'item-2', name: 'Mechanical Keyboard', price: 149.5, quantity: 1 },
  { id: 'item-3', name: 'USB-C Cable', price: 19.99, quantity: 2 },
];

const MOCK_USER = {
  id: 'user-123',
  name: 'Rob Developer',
  address: '123 Event Driven Lane, Tech City, TC 90210',
  email: 'rob@example.com',
};

function App() {
  const [status, setStatus] = useState<
    'idle' | 'loading' | 'success' | 'error'
  >('idle');
  const [orderId, setOrderId] = useState<string | null>(null);
  const [orderAlreadyExists, setOrderAlreadyExists] = useState<boolean>(false);
  // Message ID simulates a unique purchase flow. Refreshes on page refresh.
  const [messageId] = useState<string>(crypto.randomUUID());

  const calculateTotal = () => {
    return MOCK_ITEMS.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    ).toFixed(2);
  };

  const handlePurchase = async () => {
    setStatus('loading');
    try {
      const orderPayload = {
        messageId,
        userId: MOCK_USER.id,
        user: MOCK_USER,
        items: MOCK_ITEMS,
        totalAmount: parseFloat(calculateTotal()),
        createdAt: new Date().toISOString(),
      };

      const response = await axios.post(`${API_URL}/orders`, orderPayload);
      setOrderId(response.data.orderId || 'unknown');
      setOrderAlreadyExists(response.data.isDuplicate || false);
      setStatus('success');
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return (
    <div className="container">
      <header>
        <h1>Checkout</h1>
        <p className="subtitle">Event Driven Orders Demo</p>
        <p className="message-id">Message ID: {messageId}</p>
      </header>

      <main className="checkout-grid">
        <section className="card cart-summary">
          <h2>Your Cart</h2>
          <ul className="item-list">
            {MOCK_ITEMS.map((item) => (
              <li key={item.id} className="item-row">
                <div>
                  <span className="item-name">{item.name}</span>
                  <span className="item-qty">x{item.quantity}</span>
                </div>
                <span className="item-price">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
          <div className="total-row">
            <span>Total</span>
            <span className="total-amount">${calculateTotal()}</span>
          </div>
        </section>

        <section className="card shipping-info">
          <h2>Shipping To</h2>
          <div className="user-details">
            <p>
              <strong>{MOCK_USER.name}</strong>
            </p>
            <p>{MOCK_USER.address}</p>
            <p>{MOCK_USER.email}</p>
          </div>
        </section>

        <section className="actions">
          {status === 'success' ? (
            <div
              className={
                orderAlreadyExists
                  ? 'success-message duplicate'
                  : 'success-message'
              }
            >
              <h3>
                {orderAlreadyExists
                  ? 'Order Already Exists'
                  : '🎉 Order Placed!'}
              </h3>
              <p>Order ID: {orderId}</p>
              <button
                onClick={() => setStatus('idle')}
                className="btn secondary"
              >
                Place Another Order
              </button>
            </div>
          ) : (
            <button
              onClick={handlePurchase}
              disabled={status === 'loading'}
              className="btn primary purchase-btn"
            >
              {status === 'loading' ? 'Processing...' : 'Confirm Purchase'}
            </button>
          )}

          {status === 'error' && (
            <p className="error-message">
              Failed to place order. Connection refused?
            </p>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
