const express = require("express");
const { body, param, query, validationResult } = require("express-validator");
const { Category, Asset } = require("../models");

const router = express.Router();

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  next();
};

router.get(
  "/",
  [query("isActive").optional().isBoolean()],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const filter = {};
      if (req.query.isActive !== undefined) {
        filter.isActive = req.query.isActive === "true";
      }

      const categories = await Category.find(filter).sort({ name: 1 });
      res.json({ success: true, data: categories });
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/:id",
  [param("id").isMongoId()],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const category = await Category.findById(req.params.id);

      if (!category) {
        return res
          .status(404)
          .json({ success: false, error: "Category not found" });
      }

      res.json({ success: true, data: category });
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/:id/assets",
  [param("id").isMongoId()],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const assets = await Asset.find({ category: req.params.id }).populate(
        "assignedTo",
        "firstName lastName email",
      );

      res.json({ success: true, data: assets });
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/:id/stats",
  [param("id").isMongoId()],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const stats = await Asset.aggregate([
        {
          $match: {
            category: require("mongoose").Types.ObjectId(req.params.id),
          },
        },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]);

      const totalValue = await Asset.aggregate([
        {
          $match: {
            category: require("mongoose").Types.ObjectId(req.params.id),
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$purchasePrice" },
          },
        },
      ]);

      res.json({
        success: true,
        data: {
          byStatus: stats,
          totalAssets: stats.reduce((acc, curr) => acc + curr.count, 0),
          totalValue: totalValue[0]?.total || 0,
        },
      });
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  "/",
  [
    body("name").trim().notEmpty().withMessage("Category name is required"),
    body("description").optional().trim(),
    body("icon").optional().trim(),
  ],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const category = await Category.create(req.body);
      res.status(201).json({ success: true, data: category });
    } catch (error) {
      next(error);
    }
  },
);

router.put(
  "/:id",
  [
    param("id").isMongoId(),
    body("name").optional().trim().notEmpty(),
    body("description").optional().trim(),
    body("icon").optional().trim(),
    body("isActive").optional().isBoolean(),
  ],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const category = await Category.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true },
      );

      if (!category) {
        return res
          .status(404)
          .json({ success: false, error: "Category not found" });
      }

      res.json({ success: true, data: category });
    } catch (error) {
      next(error);
    }
  },
);

router.delete(
  "/:id",
  [param("id").isMongoId()],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const assetsInCategory = await Asset.countDocuments({
        category: req.params.id,
      });
      if (assetsInCategory > 0) {
        return res.status(400).json({
          success: false,
          error:
            "Cannot delete category with existing assets. Please reassign or delete assets first.",
        });
      }

      const category = await Category.findByIdAndDelete(req.params.id);

      if (!category) {
        return res
          .status(404)
          .json({ success: false, error: "Category not found" });
      }

      res.json({ success: true, message: "Category deleted successfully" });
    } catch (error) {
      next(error);
    }
  },
);

module.exports = router;
