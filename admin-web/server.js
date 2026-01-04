const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 8000;
const ROOT_DIR = __dirname;

// Load environment variables from .env file
function loadEnv() {
  const envPath = path.join(ROOT_DIR, '.env');
  const env = {};
  
  try {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    const lines = envContent.split('\n');
    
    lines.forEach(line => {
      line = line.trim();
      if (line && !line.startsWith('#')) {
        const [key, ...valueParts] = line.split('=');
        const value = valueParts.join('=').trim();
        env[key.trim()] = value;
      }
    });
  } catch (error) {
    console.error('⚠️ Warning: Could not load .env file. Using empty config.');
  }
  
  return env;
}

const ENV_CONFIG = loadEnv();

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url);
  let pathname = parsedUrl.pathname;

  // Default to index.html for root path
  if (pathname === '/') {
    pathname = '/index.html';
  }

  const filePath = path.join(ROOT_DIR, pathname);

  // Security check - prevent directory traversal
  const resolvedPath = path.resolve(filePath);
  if (!resolvedPath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    res.end('403 Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404);
        res.end('404 Not Found');
      } else {
        res.writeHead(500);
        res.end('500 Internal Server Error');
      }
      return;
    }

    if (stats.isDirectory()) {
      // If directory, try to serve index.html
      const indexPath = path.join(filePath, 'index.html');
      fs.stat(indexPath, (err, indexStats) => {
        if (!err && indexStats.isFile()) {
          serveFile(indexPath, res);
        } else {
          res.writeHead(404);
          res.end('404 Not Found');
        }
      });
    } else {
      serveFile(filePath, res);
    }
  });
});

function serveFile(filePath, res) {
  const ext = path.extname(filePath);
  const mimeType = MIME_TYPES[ext] || 'text/plain';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500);
      res.end('500 Internal Server Error');
    } else {
      // For HTML files, inject Firebase config
      if (ext === '.html') {
        let htmlContent = data.toString();
        
        // Create Firebase config script
        const firebaseConfig = {
          VITE_FIREBASE_API_KEY: ENV_CONFIG.VITE_FIREBASE_API_KEY || '',
          VITE_FIREBASE_AUTH_DOMAIN: ENV_CONFIG.VITE_FIREBASE_AUTH_DOMAIN || '',
          VITE_FIREBASE_DATABASE_URL: ENV_CONFIG.VITE_FIREBASE_DATABASE_URL || '',
          VITE_FIREBASE_PROJECT_ID: ENV_CONFIG.VITE_FIREBASE_PROJECT_ID || '',
          VITE_FIREBASE_STORAGE_BUCKET: ENV_CONFIG.VITE_FIREBASE_STORAGE_BUCKET || '',
          VITE_FIREBASE_MESSAGING_SENDER_ID: ENV_CONFIG.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
          VITE_FIREBASE_APP_ID: ENV_CONFIG.VITE_FIREBASE_APP_ID || ''
        };
        
        // Log what we're injecting (sanitize API key for display)
        const displayKey = firebaseConfig.VITE_FIREBASE_API_KEY 
          ? firebaseConfig.VITE_FIREBASE_API_KEY.substring(0, 10) + '...' 
          : 'EMPTY';
        console.error(`📡 Injecting Firebase config (API Key: ${displayKey})`);
        
        const configScript = `<script>
window.firebaseConfig = ${JSON.stringify(firebaseConfig)};
console.log('Firebase config injected into window object');
</script>`;
        
        // Inject config before closing head tag
        htmlContent = htmlContent.replace('</head>', configScript + '</head>');
        
        res.writeHead(200, {
          'Content-Type': mimeType,
          'Cache-Control': 'no-cache'
        });
        res.end(htmlContent);
      } else {
        res.writeHead(200, {
          'Content-Type': mimeType,
          'Cache-Control': 'no-cache'
        });
        res.end(data);
      }
    }
  });
}

server.listen(PORT, () => {
  const configLoaded = ENV_CONFIG.VITE_FIREBASE_API_KEY ? '✅' : '⚠️';
  console.error(`🚀 Nagarik Admin Dashboard server running at http://localhost:${PORT}`);
  console.error(`📁 Serving files from: ${ROOT_DIR}`);
  console.error(`${configLoaded} Firebase Config: ${ENV_CONFIG.VITE_FIREBASE_API_KEY ? 'Loaded' : 'Not loaded - check .env file'}`);
  console.error(`🔄 Hot reload enabled - refresh browser to see changes`);
  console.error(`❌ Press Ctrl+C to stop the server`);
});