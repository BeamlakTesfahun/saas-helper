import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "./config/dbConnection.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import followUpRoutes from "./routes/followUpRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// db connection
await connectDB();

// routes
app.use("/api/tickets", ticketRoutes);
app.use("/api", followUpRoutes);

// start server
const PORT = process.env.PORT || 8080;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on port ${PORT}`);
});
