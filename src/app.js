import express from "express";
import cors from "cors";
import orderRoutes from "./routes/order.routes.js"
import testOrder from "./routes/test.order.routes.js"

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "MediFind API is running" });
});
app.use("/v1/orders", orderRoutes);



export default app;