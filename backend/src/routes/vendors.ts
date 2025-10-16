import { Router } from "express";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import Vendor from "../models/Vendor";
import VendorWaitlist from "../models/VendorWaitlist";
import { sendVendorOnboardEmail, sendVendorCredentialsEmail } from "../services/email";

const router = Router();

router.post("/register", async (req, res) => {
  try {
    const { businessName, ownerName, email, phone, website, businessAddress, concordiumAddress, avalancheAddress, onboardedBy } = req.body || {};
    if (!businessName || !ownerName || !email) return res.status(400).json({ error: "Missing required fields" });

    const existing = await Vendor.findOne({ email });
    if (existing) {
      return res.status(200).json({ vendor: existing, message: "Vendor already exists" });
    }

    const vendor = await Vendor.create({
      businessName,
      name: ownerName,
      email,
      phone,
      website,
      businessAddress,
      concordiumAddress,
      avalancheAddress,
      status: "active",
      onboardedBy: onboardedBy || "self",
    });

    try {
      await sendVendorOnboardEmail(email, ownerName, businessName);
    } catch (e) {
      console.error("Email error:", e);
    }

    return res.status(201).json({ vendor });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/create-pilot", async (req, res) => {
  try {
    const { waitlistId, businessName, name, email, phone, website } = req.body || {};

    let payload: { businessName: string; name: string; email: string; phone?: string; website?: string } | null = null;

    if (waitlistId) {
      const wl = await VendorWaitlist.findById(waitlistId);
      if (!wl) return res.status(404).json({ error: "Waitlist entry not found" });
      payload = { businessName: wl.businessName, name: wl.name, email: wl.email };
    } else {
      if (!businessName || !name || !email) return res.status(400).json({ error: "Missing required fields" });
      payload = { businessName, name, email, phone, website };
    }

    const existing = await Vendor.findOne({ email: payload.email });
    if (existing && existing.passwordHash) {
      return res.status(200).json({ vendor: existing, message: "Vendor already has credentials" });
    }

    const tempPassword = crypto.randomBytes(8).toString("base64url");
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    const vendor = await Vendor.findOneAndUpdate(
      { email: payload.email },
      { ...payload, status: "active", onboardedBy: "admin", passwordHash, mustChangePassword: true },
      { upsert: true, new: true }
    );

    try {
      await sendVendorCredentialsEmail(payload.email, payload.name, payload.businessName, tempPassword);
    } catch (e) {
      console.error("Email error:", e);
    }

    return res.json({ ok: true, vendor: { id: vendor._id, email: vendor.email } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: "Email and password are required" });
    const vendor = await Vendor.findOne({ email });
    if (!vendor || !vendor.passwordHash) return res.status(404).json({ error: "Vendor not found" });

    const ok = await bcrypt.compare(password, vendor.passwordHash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    const session = Buffer.from(`${vendor._id}:${Date.now()}`).toString("base64");
    return res.json({ ok: true, mustChangePassword: !!vendor.mustChangePassword, vendor: { id: vendor._id, businessName: vendor.businessName, name: vendor.name, email: vendor.email }, session });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/change-password", async (req, res) => {
  try {
    const { email, currentPassword, newPassword } = req.body || {};
    if (!email || !currentPassword || !newPassword) return res.status(400).json({ error: "Missing required fields" });
    const vendor = await Vendor.findOne({ email });
    if (!vendor || !vendor.passwordHash) return res.status(404).json({ error: "Vendor not found" });

    const ok = await bcrypt.compare(currentPassword, vendor.passwordHash);
    if (!ok) return res.status(401).json({ error: "Invalid current password" });

    const hash = await bcrypt.hash(newPassword, 10);
    vendor.passwordHash = hash;
    vendor.mustChangePassword = false;
    await vendor.save();

    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
