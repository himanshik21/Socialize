import cloudinary from "cloudinary";
import { env } from "./env.js";

cloudinary.v2.config(env.CLOUDINARY);

export default cloudinary.v2;
