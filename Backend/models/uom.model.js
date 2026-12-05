
import mongoose from "mongoose";

const uomSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const UOM = mongoose.model("UOM", uomSchema);

export default UOM;
