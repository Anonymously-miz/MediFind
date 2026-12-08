import express from "express";
import cors from "cors";
import medicationRoutes from "./routes/medication.routes.js";


const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "MediFind API is running" });
});

app.use("/v1/medications", medicationRoutes);

app.use("/api/orders", orderRoutes);
// app.use("/test/api/orders", testOrder)

export default app;
