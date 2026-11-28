const dns = require("dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);

require("dotenv").config();

const express = require("express");
const path = require("path");
const fs = require("fs");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const cloudinaryRoutes = require("./routes/cloudinaryRoutes");
const productRoutes = require("./routes/productRoutes");

const app = express();

// Middleware
app.use(express.json());

// Authentication Routes
app.use("/api/auth", authRoutes);

// Cloudinary Routes
app.use("/api/cloudinary", cloudinaryRoutes);

// Product Routes
app.use("/api/products", productRoutes);

// Handle unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({
    message: "API route not found",
  });
});

// Frontend build directory
const frontendPath = path.join(__dirname, "../frontend/dist");
const frontendIndex = path.join(frontendPath, "index.html");

// Serve React frontend if production build exists
if (fs.existsSync(frontendIndex)) {
  app.use(express.static(frontendPath));

  // React Router fallback (Express 5 syntax)
  app.get("/{*splat}", (req, res) => {
    res.sendFile(frontendIndex);
  });
} else {
  // Local backend testing without a frontend build
  app.get("/", (req, res) => {
    res.send("Campus Exchange Hub Backend is Running!");
  });
}

// Start server after connecting to MongoDB
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
