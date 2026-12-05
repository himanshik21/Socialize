import { param, validationResult } from "express-validator";
import { ApiError } from "../utils/ApiError.js";

// validate([rules]) -> middleware array that rejects with 400 + [{field,message}]
export const validate = (rules) => [
  ...rules,
  (req, res, next) => {
    const result = validationResult(req);
    if (result.isEmpty()) return next();
    const errors = result
      .array({ onlyFirstError: true })
      .map((e) => ({ field: e.path, message: e.msg }));
    return next(new ApiError(400, errors[0].message, "", errors));
  },
];

export const idParam = (name = "id") => param(name).isMongoId().withMessage("Invalid id");
