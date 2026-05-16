import express from "express";
import Scan from "../models/Scan.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const scan = await Scan.create(req.body);

    res.json(scan);
  } catch (err) {
    console.log(err);

    res.status(500).json({
      message: err.message,
    });
  }
});

router.get("/", async (req, res) => {
  try {
    const scans = await Scan.find().sort({
      createdAt: -1,
    });

    res.json(scans);
  } catch (err) {
    console.log(err);

    res.status(500).json({
      message: err.message,
    });
  }
});

export default router;