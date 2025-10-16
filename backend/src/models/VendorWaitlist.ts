import mongoose, { Schema, Document } from "mongoose";

export interface IVendorWaitlist extends Document {
  name: string;
  email: string;
  businessName: string;
  businessType: string;
  country: "Singapore" | "Dubai";
}

const VendorWaitlistSchema = new Schema<IVendorWaitlist>({
  name: { type: String, required: true },
  email: { type: String, required: true, index: true },
  businessName: { type: String, required: true },
  businessType: { type: String, required: true },
  country: { type: String, enum: ["Singapore", "Dubai"], required: true },
}, { timestamps: true });

export default mongoose.models.VendorWaitlist || mongoose.model<IVendorWaitlist>("VendorWaitlist", VendorWaitlistSchema);
