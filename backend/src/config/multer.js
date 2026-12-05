import { LIMITS } from "../constants.js";
import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "./cloudinary.js";
import { ApiError } from "../utils/ApiError.js";

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "socialize",
    allowed_formats: ["jpg", "png", "jpeg", "webp", "gif"],
  },
});

const upload = multer({
  storage,
  limits: { fileSize: LIMITS.imageMB * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype?.startsWith("image/")) return cb(null, true);
    cb(new ApiError(400, "Only image files are allowed"));
  },
});

export default upload;
