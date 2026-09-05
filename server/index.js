// index.js
import "./config/env.js";

if (!process.env.JWT_ACCESS || !process.env.JWT_REFRESH) {
  throw new Error("JWT secrets are missing in the .env file");
}

import express from "express";
import connectDB from "./config/db.js";
import userRoutes from "./routes/userRoutes.js";
import authRoutes from "./routes/authRoutes.js"
import {notFound, errorHandler } from './middleware/errorMiddleware.js';
import cookieParser from "cookie-parser";
import cors from "cors";
import https from "https";
import http from "http";
import fs from "fs";  
import path from "path";
import { fileURLToPath } from "url";

// Fix __dirname en ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProduction = process.env.NODE_ENV === 'production';

// Configuración de puertos
const HTTPS_PORT = process.env.PORT || 5000;

// 
try {
  await connectDB();
} catch (error) {
  console.error("Error connecting to MongoDB:", error);
  process.exit(1);
}

const app = express();
app.set('trust proxy', true); // Para confiar en los proxies (como Nginx) y detectar correctamente req.secure en producción
/*
// Middleware para forzar HTTPS en desarrollo
  app.use((req, res, next) => {
    if (!req.secure) {
      return res.status(403).json({ message: `HTTPS is required. https://${req.headers.host}${req.url}` });
    } 
    next();
  });*/

//Configuracion de CORS

const allowedOrigins = [process.env.FRONTEND_URL_HTTPS, process.env.FRONTEND_URL_HTTP].filter(Boolean); // Filtra cualquier valor undefined
app.use(cors({
  origin: allowedOrigins.length > 0 ? allowedOrigins : ["http://localhost:5173"], // Permitir solo el frontend específico
  //origin: true, // Permitir cualquier origen (útil para desarrollo, pero en producción deberías especificar tu frontend)
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
  }));

//middleware: usar json para el cuerpo de las peticiones
app.use(express.json()); //parsear json
app.use(express.urlencoded({ extended: true })); // Parsear datos de formularios
app.use(cookieParser()); // Manejar cookies
/*
Register the SMS Routes
All routes defined in smsRoutes will be prefixed with '/api/sms'
*/
//middleware: usar las rutas de usuario
//todas las rutas dentro de userRoutes.js se montaran bajo /api/users
app.use('/api/users',userRoutes); // todas las rutas de usuario van on /api/users
app.use('/api',authRoutes);

//Root route  
app.get('/', (req, res) => {
  res.json({
        status: "success",
        message: `MERN Stack Server (Backend) operating on port ${HTTPS_PORT}`,
        database: "Connected"
    });
});
//This should always be placed after the routes
app.use(notFound);
app.use(errorHandler);

console.log(`Checking ports - HTTP: ${HTTPS_PORT}, HTTPS: ${HTTPS_PORT} (in ${isProduction ? 'Production' : 'Development'} mode) `);

let server;
if (!isProduction) {
  // En desarrollo, usar HTTP simple (sin SSL, sin redirección) 
  server = http.createServer(app);
  server.listen(HTTPS_PORT, () => {
    console.log(`Server running in ${isProduction ? 'Production (HTTP)' : 'Development (HTTP)'} mode on port ${HTTPS_PORT}`);
  });
}

else {// En desarrollo, usar HTTPS con certificados autofirmados

  //Production: Usar HTTPS con certificados reales y redirección HTTP a HTTPS
  if(!process.env.SSL_KEY_PATH || !process.env.SSL_CERT_PATH) {
    console.error("Error: SSL_KEY_PATH and SSL_CERT_PATH environment variables must be set in production mode.");
    process.exit(1);
  }

  const options = {
    key: fs.readFileSync(path.resolve(__dirname, '../certs/', process.env.SSL_KEY_PATH)),
    cert: fs.readFileSync(path.resolve(__dirname, '../certs/', process.env.SSL_CERT_PATH)),
  };
  
  server = https.createServer(options, app);
  server.listen(HTTPS_PORT, () => {
    console.log(`Server running in ${isProduction ? 'Production (HTTPS)' : 'Development (HTTPS)'} mode on port ${HTTPS_PORT}`);
  });

  // Redirigir todas las solicitudes HTTP a HTTPS
  http.createServer((req, res) => {
      const hostname = req.headers.host?.split(':')[0];

      res.writeHead(301, { 
        "Location": `https://${hostname}:${HTTPS_PORT}${req.url}`
       });

      res.end();
    }).listen(HTTPS_PORT, () => {
      console.log(`HTTP to HTTPS redirector running on port ${HTTPS_PORT}`);
  });
}
export default app;