require("dotenv").config({ path: "/home/ubuntu/inventory-backendtest/.env" });

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const app = express();

// ===============================
// BASIC MIDDLEWARE ONLY
// ===============================
app.use(
    cors({
        origin: "*",
        credentials: true,
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(morgan("dev"));

// ===============================
// DATABASE CONNECTION
// ===============================
require("./db/connection");

// ===============================
// ROUTES (NO PERMISSIONS / NO ROLES)
// ===============================

// ⚠️ LOGIN ROUTES
// Login is handled wherever it already exists (NO roles, NO permissions)
// DO NOT add authRoutes unless the file actually exists

// DISPATCH
app.use("/api/dispatch", require("./routes/dispatchRoutes"));
app.use("/api/dispatch-beta", require("./routes/dispatchRoutes"));

// PRODUCTS
app.use("/api/products", require("./routes/productRoutes"));

// INVENTORY
app.use("/api/inventory", require("./routes/inventoryRoutes"));

// BULK UPLOAD
app.use("/api/bulk-upload", require("./routes/bulkUploadRoutes"));

// DAMAGE RECOVERY
app.use("/api/damage-recovery", require("./routes/DamageRouter"));

// RETURNS
app.use("/api/returns", require("./routes/returnRoutes"));

// TIMELINE
app.use("/api/timeline", require("./routes/timelineRoutes"));

// ORDER TRACKING
app.use("/api/order-tracking", require("./routes/orderTrackingRoutes"));

// SELF TRANSFER
app.use("/api/self-transfer", require("./routes/selfTransferRoutes"));

// ===============================
// HEALTH CHECK
// ===============================
app.get("/", (req, res) => {
    res.status(200).json({
        status: "OK",
        service: "Inventory Backend",
        timestamp: new Date().toISOString(),
    });
});

// ===============================
// GLOBAL ERROR HANDLER
// ===============================
app.use((err, req, res, next) => {
    console.error("[SERVER ERROR]", err);
    res.status(500).json({
        success: false,
        error: err.message || "Internal Server Error",
    });
});

// ===============================
// START SERVER
// ===============================
const PORT = process.env.PORT || 5000;
const HOST = "0.0.0.0";

app.listen(PORT, HOST, () => {
    console.log("======================================");
    console.log("🚀 Inventory Backend Started");
    console.log(`🌍 Port: ${PORT}`);
    console.log("======================================");
});