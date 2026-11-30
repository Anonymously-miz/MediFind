import express from "express";
import cors from "cors";
import testRoutes from "./routes/test.routes.js";
import testModelRoutes from "./routes/testModel.routes.js"

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "MediFind API is running" });
});

app.use("/api/test", testRoutes, testModelRoutes);
// app.use("api/test", testModelRoutes)

export default app;