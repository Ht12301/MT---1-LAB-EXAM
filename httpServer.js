const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const vehicles = [
  { id: 1, vehicleName: 'Hyundai Creta', vehicleNumber: 'HR26AB1234', type: 'SUV', price: 1500000 },
  { id: 2, vehicleName: 'Tata Nexon', vehicleNumber: 'MH12CD5678', type: 'SUV', price: 1200000 },
  { id: 3, vehicleName: 'Maruti Swift', vehicleNumber: 'DL8CAF5030', type: 'Hatchback', price: 750000 }
];

function parseBody(req, callback) {
  let body = '';
  req.on('data', chunk => body += chunk);
  req.on('end', () => {
    try {
      callback(null, body ? JSON.parse(body) : {});
    } catch (e) {
      callback(e);
    }
  });
}

function sendResponse(res, statusCode, data, contentType = 'application/json') {
  res.writeHead(statusCode, { 'Content-Type': contentType });
  res.end(typeof data === 'string' ? data : JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const { method, url } = req;

  if (url === '/' && method === 'GET') {
    sendResponse(res, 200, '<h1>Welcome to Vehicle Management System</h1><p>Use /vehicles, /about, /info, or POST /add-vehicle</p>', 'text/html');
  }
  else if (url === '/vehicles' && method === 'GET') {
    sendResponse(res, 200, vehicles);
  }
  else if (url === '/about' && method === 'GET') {
    sendResponse(res, 200, { message: 'Vehicle Management Web Application - MT1 Lab Exam', version: '1.0.0' });
  }
  else if (url === '/info' && method === 'GET') {
    const filePath = path.join(__dirname, 'public', 'info.html');
    fs.readFile(filePath, (err, data) => {
      if (err) {
        sendResponse(res, 500, { error: 'Failed to read info.html' });
      } else {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(data);
      }
    });
  }
  else if (url === '/add-vehicle' && method === 'POST') {
    parseBody(req, (err, body) => {
      if (err) {
        sendResponse(res, 400, { error: 'Invalid JSON' });
        return;
      }
      const { id, vehicleName, vehicleNumber, type, price } = body;
      if (!id || !vehicleName || !vehicleNumber || !type || price === undefined) {
        sendResponse(res, 400, { error: 'Missing required fields: id, vehicleName, vehicleNumber, type, price' });
        return;
      }
      if (typeof price !== 'number' || price <= 0) {
        sendResponse(res, 400, { error: 'Price must be a positive number' });
        return;
      }
      vehicles.push({ id, vehicleName, vehicleNumber, type, price });
      sendResponse(res, 200, { message: 'Vehicle added successfully', vehicle: { id, vehicleName, vehicleNumber, type, price } });
    });
  }
  else {
    sendResponse(res, 404, { error: 'Route not found' });
  }
});

server.listen(PORT, () => {
  console.log(`HTTP Server running at http://localhost:${PORT}`);
  console.log('Open the following URLs in your browser:');
  console.log(`  http://localhost:${PORT}/`);
  console.log(`  http://localhost:${PORT}/vehicles`);
  console.log(`  http://localhost:${PORT}/about`);
  console.log(`  http://localhost:${PORT}/info`);
});