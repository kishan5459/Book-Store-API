import { config as conf } from "dotenv"

conf()

const _config = {
  port: process.env.PORT,
  databaseUrl: process.env.MONGO_ATLAS_CONNECTION_STRING,
  env: process.env.NODE_ENV,
  jwtSecret: process.env.JWT_SECRET,
  cloudinaryCloud: process.env.CLOUDINARY_CLOUD,
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY,
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET,
  jwtAuthHeaderFieldName: process.env.JWT_AUTH_HEADER_FIELD_NAME,
  frontendDomain: process.env.FRONTEND_DOMAIN
}

export const config = Object.freeze(_config)