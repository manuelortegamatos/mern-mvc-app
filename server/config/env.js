//env.js
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const ACCESS_SECRET = process.env.JWT_ACCESS;
export const REFRESH_SECRET = process.env.JWT_REFRESH;
//export const PORT = process.env.PORT || 5000;
//export const MONGO_URI = process.env.MONGO_URI; 