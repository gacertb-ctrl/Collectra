require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const morgan = require("morgan");
const http = require("http");
const { Server } = require("socket.io");
const connectDB = require("./config/database");

// Route Imports
const authRoutes = require("./routes/authRoutes");
const customerRoutes = require("./routes/customerRoutes");
const chitRoutes = require("./routes/chitRoutes");
const loanRoutes = require("./routes/loanRoutes");
const collectionRoutes = require("./routes/collectionRoutes");
const agentRoutes = require("./routes/agentRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const reportRoutes = require("./routes/reportRoutes");
const uploadRoutes = require("./routes/uploadRoutes");


// Initialize express app
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" },
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}));
app.use(morgan("dev"));

// Database Connection
connectDB();

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/chits", chitRoutes);
app.use("/api/loans", loanRoutes);
app.use("/api/collections", collectionRoutes);
app.use("/api/agents", agentRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/upload", uploadRoutes);

// Make uploads folder static
const path = require("path");
app.use("/uploads", express.static(path.join(__dirname, "/uploads")));


// Basic Route
app.get("/", (req, res) => {
    res.send("Collectra API is running!");
});

// Socket.io for Realtime
io.on("connection", (socket) => {
    console.log("Client connected via socket.io");
    socket.on("disconnect", () => {
        console.log("Client disconnected");
    });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
