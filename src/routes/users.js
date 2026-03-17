const express = require("express");
const { body, param, query, validationResult } = require("express-validator");
const { User, Asset } = require("../models");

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
  [
    query("page").optional().isInt({ min: 1 }),
    query("limit").optional().isInt({ min: 1, max: 100 }),
    query("role").optional().isIn(["admin", "manager", "user"]),
    query("isActive").optional().isBoolean(),
    query("search").optional().trim(),
  ],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;

      const filter = {};
      if (req.query.role) filter.role = req.query.role;
      if (req.query.isActive !== undefined)
        filter.isActive = req.query.isActive === "true";
      if (req.query.search) {
        filter.$or = [
          { firstName: { $regex: req.query.search, $options: "i" } },
          { lastName: { $regex: req.query.search, $options: "i" } },
          { email: { $regex: req.query.search, $options: "i" } },
          { employeeId: { $regex: req.query.search, $options: "i" } },
        ];
      }

      const [users, total] = await Promise.all([
        User.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
        User.countDocuments(filter),
      ]);

      res.json({
        success: true,
        data: users,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      });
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
      const user = await User.findById(req.params.id);

      if (!user) {
        return res
          .status(404)
          .json({ success: false, error: "User not found" });
      }

      res.json({ success: true, data: user });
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
      const assets = await Asset.find({ assignedTo: req.params.id }).populate(
        "category",
        "name",
      );

      res.json({ success: true, data: assets });
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  "/",
  [
    body("firstName").trim().notEmpty().withMessage("First name is required"),
    body("lastName").trim().notEmpty().withMessage("Last name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("employeeId").trim().notEmpty().withMessage("Employee ID is required"),
    body("role").optional().isIn(["admin", "manager", "user"]),
    body("department").optional().trim(),
    body("phone").optional().trim(),
    body("location").optional().trim(),
  ],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const user = await User.create(req.body);
      res.status(201).json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  },
);

router.put(
  "/:id",
  [
    param("id").isMongoId(),
    body("firstName").optional().trim().notEmpty(),
    body("lastName").optional().trim().notEmpty(),
    body("email").optional().isEmail(),
    body("role").optional().isIn(["admin", "manager", "user"]),
    body("isActive").optional().isBoolean(),
  ],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const user = await User.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });

      if (!user) {
        return res
          .status(404)
          .json({ success: false, error: "User not found" });
      }

      res.json({ success: true, data: user });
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
      const assignedAssets = await Asset.countDocuments({
        assignedTo: req.params.id,
      });
      if (assignedAssets > 0) {
        return res.status(400).json({
          success: false,
          error:
            "Cannot delete user with assigned assets. Please unassign assets first.",
        });
      }

      const user = await User.findByIdAndDelete(req.params.id);

      if (!user) {
        return res
          .status(404)
          .json({ success: false, error: "User not found" });
      }

      res.json({ success: true, message: "User deleted successfully" });
    } catch (error) {
      next(error);
    }
  },
);

module.exports = router;
