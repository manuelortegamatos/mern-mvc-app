import dotenv from 'dotenv';
dotenv.config();

export const ACCESS_SECRET = process.env.JWT_ACCESS;
export const REFRESH_SECRET = process.env.JWT_REFRESH;

/* prueba rápida
console.log("ACCESS SECRET:", ACCESS_SECRET);
console.log("REFRESH SECRET:", REFRESH_SECRET);
*/