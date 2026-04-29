import {defineConfig,loadEnv} from 'vite';
import react from '@vitejs/plugin-react';
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Fix __dirname en ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(({ mode }) => {

  const env = loadEnv(mode, __dirname);
  const keyPath = path.resolve(__dirname, "../certs/", env.VITE_SSL_KEY_PATH);
  const certPath = path.resolve(__dirname, "../certs/", env.VITE_SSL_CERT_PATH);

  return {  
    //base: '/',
   root: path.resolve(__dirname),
    plugins: [react()],
    server: { 
      https: {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath),
      },
      port: 5173,
      proxy: {
        '/api':{
          target: env.VITE_API_URL,
          changeOrigin: true,
          secure: false, // Si tu backend usa HTTPS con un certificado autofirmado, esto es necesario(mkcert genera certificados autofirmados)
        },
      },
    },
  };
});

