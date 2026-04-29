// index.js
import express from "express";
import connectDB from "./config/db.js";
import dotenv from "dotenv";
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

//Cargar la variable de entorno
dotenv.config({ path: './.env' }); 

//Conectar a la base de datos mongo DB
connectDB();

const app = express();
/*
// Middleware para forzar HTTPS en desarrollo
  app.use((req, res, next) => {
    if (!req.secure) {
      return res.status(403).json({ message: `HTTPS is required. https://${req.headers.host}${req.url}` });
    } 
    next();
  });*/

//Configuracion de CORS
app.use(cors({
  origin: [process.env.FRONTEND_URL,"https://127.0.0.1:5173"], // Permitir solo el frontend específico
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
        message: "MERN Stack Server (Backend) operating on port 5000",
        database: "Connected"
    });
});
//This should always be placed after the routes
app.use(notFound);
app.use(errorHandler);

const HTTP_PORT = process.env.HTTP_PORT || 3000;
const HTTPS_PORT = process.env.PORT || 5000;

console.log(`Checking ports - HTTP: ${HTTP_PORT}, HTTPS: ${HTTPS_PORT} (in ${isProduction ? 'Production' : 'Development'} mode) `);

let server;

if (isProduction)  server = http.createServer(app); // En producción, solo HTTP, ya que el proxy (Nginx) manejará HTTPS

else {// En desarrollo, usar HTTPS con certificados autofirmados

  const options = {
    key: fs.readFileSync(path.resolve(__dirname, '../certs/', process.env.SSL_KEY_PATH)),
    cert: fs.readFileSync(path.resolve(__dirname, '../certs/', process.env.SSL_CERT_PATH)),
  };
  
  server = https.createServer(options, app);

  // Redirigir todas las solicitudes HTTP a HTTPS
  http.createServer((req, res) => {
      const host = req.headers.host.split(':')[0];
      res.writeHead(301, { "Location": `https://${host}:${HTTPS_PORT}${req.url}` });
      res.end();
    }).listen(HTTP_PORT, () => {
      console.log(`HTTP to HTTPS redirector running on port ${HTTP_PORT}`);
  });
}
server.listen(HTTPS_PORT, () => {
  console.log(`Server running in ${isProduction ? 'Production (HTTP)' : 'Development (HTTPS)'}`);
});

export default app;