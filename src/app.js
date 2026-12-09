
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import orderRoutes from './routes/order.routes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "MediFind API is running" });
});

app.use('/v1/auth', authRoutes);
app.use('/v1/users', userRoutes);
app.use("/v1/medications", medicationRoutes);
app.use("/api/pharmacies", pharmacyRoutes);
app.use("/v1/orders", orderRoutes);



export default app;