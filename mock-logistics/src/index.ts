import express from 'express';

const app = express();
app.use(express.json());

const PORT = 3001;

app.post('/shipment', (req, res) => {
  console.log('Received shipment request:', req.body);

  // Simulate processing delay
  setTimeout(() => {
    res.json({
      status: 'shipped',
      trackingId: `TRK-${Math.random().toString(36).substring(7).toUpperCase()}`,
      estimatedDelivery: new Date(Date.now() + 86400000 * 3).toISOString() // 3 days
    });
  }, 1000);
});

app.listen(PORT, () => {
  console.log(`Mock Logistics Service running on port ${PORT}`);
});
