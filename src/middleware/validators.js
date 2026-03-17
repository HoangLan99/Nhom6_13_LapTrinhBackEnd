const { body, param, query } = require("express-validator");

const assetValidators = {
  create: [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("assetTag").trim().notEmpty().withMessage("Asset tag is required"),
    body("category").isMongoId().withMessage("Valid category ID is required"),
    body("status")
      .optional()
      .isIn(["available", "assigned", "maintenance", "retired", "lost"]),
    body("purchasePrice").optional().isFloat({ min: 0 }),
    body("purchaseDate").optional().isISO8601(),
    body("warrantyExpiry").optional().isISO8601(),
  ],
  update: [
    param("id").isMongoId(),
    body("name").optional().trim().notEmpty(),
    body("category").optional().isMongoId(),
    body("status")
      .optional()
      .isIn(["available", "assigned", "maintenance", "retired", "lost"]),
    body("purchasePrice").optional().isFloat({ min: 0 }),
    body("purchaseDate").optional().isISO8601(),
    body("warrantyExpiry").optional().isISO8601(),
  ],
};

const userValidators = {
  create: [
    body("firstName").trim().notEmpty().withMessage("First name is required"),
    body("lastName").trim().notEmpty().withMessage("Last name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("employeeId").trim().notEmpty().withMessage("Employee ID is required"),
    body("role").optional().isIn(["admin", "manager", "user"]),
  ],
  update: [
    param("id").isMongoId(),
    body("email").optional().isEmail(),
    body("role").optional().isIn(["admin", "manager", "user"]),
    body("isActive").optional().isBoolean(),
  ],
};

const categoryValidators = {
  create: [
    body("name").trim().notEmpty().withMessage("Category name is required"),
  ],
  update: [
    param("id").isMongoId(),
    body("name").optional().trim().notEmpty(),
    body("isActive").optional().isBoolean(),
  ],
};

module.exports = {
  assetValidators,
  userValidators,
  categoryValidators,
};
