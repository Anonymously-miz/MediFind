import express from "express";
import cors from "cors";
import orderRoutes from "./routes/order.routes.js"
// import testOrder from "../tests/order.test.js"

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "MediFind API is running" });
});
app.use("/api/orders", orderRoutes);
// app.use("/test/api/orders", testOrder)


export default app;