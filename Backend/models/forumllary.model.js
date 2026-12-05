
import mongoose from "mongoose";

const forumllarySchema = new mongoose.Schema(
  {
    itemName: {
      type: String,
      required: true,
      trim: true,
    },

    uomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UOM",
      required: true,
    },

    mrpPerUnit: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Forumllary = mongoose.model("Forumllary", forumllarySchema);

export default Forumllary;
