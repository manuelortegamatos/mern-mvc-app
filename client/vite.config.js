import {defineConfig,loadEnv} from 'vite';
import react from '@vitejs/plugin-react';
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Fix __dirname en ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function loadHttpsConfig(keyPath, certPath) {
  if (!keyPath || !certPath) return false;
  const resolvedKey = path.resolve(__dirname, '../certs/', keyPath);
  const resolvedCert = path.resolve(__dirname, '../certs/', certPath);
  if (fs.existsSync(resolvedKey) && fs.existsSync(resolvedCert)) {
    try {
      return {
        key: fs.readFileSync(resolvedKey),
        cert: fs.readFileSync(resolvedCert),
      };
    } catch {
      return false;
    }
  }
  return false;
}

export default defineConfig(({ mode }) => {

  const env = loadEnv(mode, __dirname);

  let httpsConfig = false; // Valor por defecto para producción (sin HTTPS)
  const isDev = mode === 'development';

  console.log('Vite mode:', mode);

  if (isDev && env.VITE_DEV_HTTPS === 'true') {
    httpsConfig = loadHttpsConfig(env.VITE_SSL_KEY_PATH, env.VITE_SSL_CERT_PATH);
    if (!httpsConfig) {
      console.warn('HTTPS is enabled for development, but key or cert files are missing or invalid. Falling back to HTTP.');
    }
    else {
      console.log('HTTPS configuration loaded successfully for development.');
    }
    
  }else if (!isDev && env.VITE_DEV_HTTPS  === 'true') {
    httpsConfig = loadHttpsConfig(env.VITE_SSL_KEY_PATH, env.VITE_SSL_CERT_PATH);
    if (!httpsConfig) {
      console.warn('HTTPS is enabled for production, but key or cert files are missing or invalid. Falling back to HTTP.');
    }
    else {
      console.log('HTTPS configuration loaded successfully for production.');
    }
  } else{
    console.log( `${isDev ? 'Development' : 'Production'} HTTPS is disabled by configuration.`);
  }

  console.log('HTTPS configuration:', httpsConfig ? 'loaded' : 'not loaded, using HTTP');
  console.log('API Proxy Target:', env.VITE_API_URL);
  console.log('Source maps enabled?', isDev ? 'yes' : 'no');
  console.log('Build output directory:', path.resolve(__dirname, 'dist'));
  console.log('Build entry point:', path.resolve(__dirname, 'index.html'));
  console.log('Vite plugins:', ['react']);  
  
    return {  
    //base: '/',
   root: path.resolve(__dirname),
    plugins: [react()],
    server: {
      https: httpsConfig, // Solo habilitar HTTPS si se cargó la configuración correctamente
      port: 5173,
      host: true, // Permitir acceso desde la red local
      allowedHosts: [    
        '.ngrok-free.app',
        '.loca.lt',
        '.trycloudflare.com',
        'all'
      ], // Permitir todos los hosts

      proxy: {
        '/api':{
          target: env.VITE_API_URL,
          changeOrigin: true,
          secure: false, // Permitir certificados auto-firmados en desarrollo
        }
      },
    },
      build: {  
        outDir: 'dist',
        rollupOptions: {
          input: path.resolve(__dirname, 'index.html'),
        },
        sourcemap: isDev, // Solo generar sourcemaps en desarrollo
      },
    };
});



