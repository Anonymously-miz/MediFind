<<<<<<< HEAD
import express from "express";
import cors from "cors";
import orderRoutes from "./routes/order.routes.js"
import testOrder from "./routes/test.order.routes.js"
=======

import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import orderRoutes from './routes/order.routes.js';
>>>>>>> d3e268dbb81f9cfb25bb870a4283ade111bbf13e

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "MediFind API is running" });
});
app.use("/v1/orders", orderRoutes);



export default app;