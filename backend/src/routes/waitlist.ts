import { Router } from "express";
import VendorWaitlist from "../models/VendorWaitlist";

const router = Router();

router.post("/vendors", async (req, res) => {
  try {
    const { name, email, businessName, businessType, country } = req.body || {};
    if (!name || !email || !businessName || !businessType || !country) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const wl = await VendorWaitlist.create({ name, email, businessName, businessType, country });
    return res.status(201).json({ ok: true, waitlist: { id: wl._id } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/vendors", async (_req, res) => {
  try {
    const items = await VendorWaitlist.find().sort({ createdAt: -1 }).limit(200);
    return res.json({ items });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
