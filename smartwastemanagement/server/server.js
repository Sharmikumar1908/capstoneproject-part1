
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const User = require("./models/User");
const WasteReport = require("./models/WasteReport");

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch((err) => console.log(err));

// User Registration
app.post("/api/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            name,
            email,
            password: hashedPassword
        });

        await user.save();

        res.status(201).json({
            message: "Registration successful"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// User Login
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        // Support old plain-text and new bcrypt passwords
        const isMatch = user.password.startsWith("$2")
            ? await bcrypt.compare(password, user.password)
            : password === user.password;

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        // Upgrade old plain-text password after successful login
        if (!user.password.startsWith("$2")) {
            user.password = await bcrypt.hash(password, 10);
            await user.save();
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login successful",
            token,
            role: user.role
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Authentication Check
function checkLogin(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: "Login required"
        });
    }

    const token = authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : authHeader;

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid token"
        });
    }
}

// Submit Waste Report
app.post("/api/reports", checkLogin, async (req, res) => {
    try {
        const report = new WasteReport({
            ...req.body,
            reportedBy: req.user.id
        });

        await report.save();

        res.status(201).json({
            message: "Report submitted successfully",
            report
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// View Waste Reports
app.get("/api/reports", checkLogin, async (req, res) => {
    try {
        let reports;

        if (req.user.role === "Admin") {
            reports = await WasteReport.find()
                .populate("reportedBy", "name email");
        } else {
            reports = await WasteReport.find({
                reportedBy: req.user.id
            });
        }

        res.json(reports);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update Waste Report Status - Admin Only
app.put("/api/reports/:id", checkLogin, async (req, res) => {
    try {
        if (req.user.role !== "Admin") {
            return res.status(403).json({
                message: "Admin access only"
            });
        }

        const report = await WasteReport.findById(req.params.id);

        if (!report) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        const allowedStatuses = [
            "Reported",
            "In Progress",
            "Collected"
        ];

        if (!allowedStatuses.includes(req.body.status)) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        if (
            (report.status === "Reported" &&
                req.body.status !== "In Progress") ||
            (report.status === "In Progress" &&
                req.body.status !== "Collected") ||
            report.status === "Collected"
        ) {
            return res.status(400).json({
                message: "Invalid status transition"
            });
        }

        report.status = req.body.status;
        await report.save();

        res.json({
            message: "Status updated successfully",
            report
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete Waste Report
app.delete("/api/reports/:id", checkLogin, async (req, res) => {
    try {
        const report = await WasteReport.findById(req.params.id);

        if (!report) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        if (
            req.user.role !== "Admin" &&
            report.reportedBy.toString() !== req.user.id
        ) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        if (
            req.user.role !== "Admin" &&
            report.status !== "Reported"
        ) {
            return res.status(400).json({
                message: "You can delete only Reported reports"
            });
        }

        await WasteReport.findByIdAndDelete(req.params.id);

        res.json({
            message: "Report deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Dashboard Counts - Admin Only
app.get("/api/admin/counts", checkLogin, async (req, res) => {
    try {
        if (req.user.role !== "Admin") {
            return res.status(403).json({
                message: "Admin access only"
            });
        }

        const reported = await WasteReport.countDocuments({
            status: "Reported"
        });

        const inProgress = await WasteReport.countDocuments({
            status: "In Progress"
        });

        const collected = await WasteReport.countDocuments({
            status: "Collected"
        });

        res.json({
            reported,
            inProgress,
            collected
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
