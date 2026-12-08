import express from "express";
import cors from "cors";
import medicationRoutes from "./routes/medication.routes.js";
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import orderRoutes from './routes/order.routes.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.get('/health', (_req, res) => res.json({ status: 'success', data: { ok: true } }));

app.use('/v1/auth', authRoutes);
app.use('/v1/users', userRoutes);
// Paste the orders line from main's app.js here, e.g. app.use('/v1/orders', orderRoutes);

app.use((req, res) => res.status(404).json({ status: 'error', message: 'Route not found' }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ status: 'error', message: err.message || 'Internal server error' });
});

app.use("/v1/medications", medicationRoutes);

app.use("/api/orders", orderRoutes);
// app.use("/test/api/orders", testOrder)

export default app;

