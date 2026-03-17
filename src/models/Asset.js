const mongoose = require("mongoose");

const assetSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Asset name is required"],
      trim: true,
      maxlength: [100, "Asset name cannot exceed 100 characters"],
    },
    assetTag: {
      type: String,
      required: [true, "Asset tag is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    serialNumber: {
      type: String,
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },
    status: {
      type: String,
      enum: ["available", "assigned", "maintenance", "retired", "lost"],
      default: "available",
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    purchaseDate: {
      type: Date,
    },
    purchasePrice: {
      type: Number,
      min: [0, "Price cannot be negative"],
    },
    vendor: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      maxlength: [500, "Notes cannot exceed 500 characters"],
    },
    warrantyExpiry: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

assetSchema.index({ assetTag: 1 });
assetSchema.index({ status: 1 });
assetSchema.index({ category: 1 });

module.exports = mongoose.model("Asset", assetSchema);
