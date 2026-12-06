const express = require('express');
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');

const app = express();

app.use(express.json({ limit: '100kb' }));

app.get('/health', (_req, res) => res.json({ status: 'success', data: { ok: true } }));

app.use('/v1/auth', authRoutes);
app.use('/v1/users', userRoutes);
// Other teams mount their routers here: /v1/medications, /v1/pharmacies, /v1/search, /v1/orders

app.use((req, res) => res.status(404).json({ status: 'error', message: 'Route not found' }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ status: 'error', message: err.message || 'Internal server error' });
});

module.exports = app;