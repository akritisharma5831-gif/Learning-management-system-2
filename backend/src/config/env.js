import { configDotenv } from "dotenv"

configDotenv({quiet:true})

export const ENV = {
    MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/lms',
    PORT: process.env.PORT || 3000,
    JWT_SECRET: process.env.JWT_SECRET || 'fallback_secret_for_dev_1234567890',
    ADMIN: process.env.ADMIN,
    CLOUD_NAME: process.env.CLOUD_NAME,
    CLOUD_API_KEY: process.env.CLOUD_API_KEY,
    CLOUD_API_SECRET: process.env.CLOUD_API_SECRET,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    STRIPE_PUBLISHABLE_KEY: process.env.STRIPE_PUBLISHABLE_KEY,
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
    CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:3000'
}