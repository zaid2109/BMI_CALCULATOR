const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3000;

const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
    console.log(`Request received: ${req.url}`);
    
    // Parse URL to handle query parameters properly
    const parsedUrl = url.parse(req.url);
    
    // Normalize URL to prevent directory traversal attacks
    let filePath = path.normalize(path.join(__dirname, parsedUrl.pathname === '/' ? 'index.html' : parsedUrl.pathname));
    
    // Get file extension
    const extname = path.extname(filePath).toLowerCase();
    
    // Set default content type to plain text
    let contentType = MIME_TYPES[extname] || 'text/plain';
    
    // Check if file exists
    fs.access(filePath, fs.constants.F_OK, (err) => {
        if (err) {
            console.log(`File not found: ${filePath}`);
            // Page not found
            fs.readFile(path.join(__dirname, '404.html'), (err, content) => {
                if (err) {
                    // If even 404.html is not found
                    res.writeHead(404);
                    res.end('404 Not Found');
                    return;
                }
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end(content, 'utf-8');
            });
            return;
        }
        
        // Read file
        fs.readFile(filePath, (err, content) => {
            if (err) {
                if (err.code === 'ENOENT') {
                    // Page not found (should not happen as we already checked)
                    fs.readFile(path.join(__dirname, '404.html'), (err, content) => {
                        if (err) {
                            res.writeHead(404);
                            res.end('404 Not Found');
                            return;
                        }
                        res.writeHead(404, { 'Content-Type': 'text/html' });
                        res.end(content, 'utf-8');
                    });
                } else {
                    // Server error
                    console.error(`Server error: ${err.code}`);
                    res.writeHead(500);
                    res.end(`Server Error: ${err.code}`);
                }
            } else {
                // Success
                res.writeHead(200, { 'Content-Type': contentType });
                res.end(content, 'utf-8');
            }
        });
    });
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
    console.log(`Press Ctrl+C to stop the server`);
});
