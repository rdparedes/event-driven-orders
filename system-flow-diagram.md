┌─────────────┐
│   Frontend  │
│ (Web / App) │
└──────┬──────┘
	   │ HTTPS
	   ▼
┌───────────────────┐
│  Backend API      │  (Stateless)
│  - Auth           │
│  - Order creation │
│  - Payment        │
└──────┬────────────┘
	   │
	   │ Write / Update
	   ▼
┌───────────────────┐
│  Orders Database  │
│  - Orders         │
│  - Order status   │
└──────┬────────────┘
	   │
	   │ Publish event
	   ▼
┌───────────────────┐
│ Message Queue     │
│ (e.g. SQS / PubSub│
│  Kafka / Rabbit)  │
└──────┬────────────┘
	   │ Consume
	   ▼
┌─────────────────────────┐
│ Fulfillment / Worker    │
│ - Retry logic           │
│ - Idempotency           │
│ - Batching (optional)   │
└──────┬──────────────────┘
	   │ API calls
	   ▼
┌─────────────────────────┐
│ Third-Party Logistics   │
│ Service                 │
└──────┬──────────────────┘
	   │ Ack / Webhook
	   ▼
┌───────────────────┐
│  Backend API      │
│  (or Worker)      │
└──────┬────────────┘
	   │ Update
	   ▼
┌───────────────────┐
│ Orders Database   │
│ status=PROCESSED  │
└───────────────────┘