const express = require('express');

const app = express();
const PORT = 4000;

app.use(express.json());

let vehicles = [
  { id: 1, vehicleName: 'Hyundai Creta', vehicleNumber: 'HR26AB1234', type: 'SUV', price: 1500000 },
  { id: 2, vehicleName: 'Tata Nexon', vehicleNumber: 'MH12CD5678', type: 'SUV', price: 1200000 },
  { id: 3, vehicleName: 'Maruti Swift', vehicleNumber: 'DL8CAF5030', type: 'Hatchback', price: 750000 }
];

function validateVehicle(body, isUpdate = false) {
  const { id, vehicleName, vehicleNumber, type, price } = body;
  if (!isUpdate) {
    if (!id || !vehicleName || !vehicleNumber || !type || price === undefined) {
      return 'Missing required fields: id, vehicleName, vehicleNumber, type, price';
    }
  } else {
    if (!vehicleName || !vehicleNumber || !type || price === undefined) {
      return 'Missing required fields: vehicleName, vehicleNumber, type, price';
    }
  }
  if (typeof price !== 'number' || price <= 0) {
    return 'Price must be a positive number';
  }
  return null;
}

app.get('/vehicles', (req, res) => {
  res.json(vehicles);
});

app.get('/vehicles/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const vehicle = vehicles.find(v => v.id === id);
  if (!vehicle) {
    return res.status(404).json({ error: 'Vehicle not found' });
  }
  res.json(vehicle);
});

app.post('/vehicles', (req, res) => {
  const error = validateVehicle(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  const { id, vehicleName, vehicleNumber, type, price } = req.body;
  if (vehicles.find(v => v.id === id)) {
    return res.status(400).json({ error: 'Vehicle with this ID already exists' });
  }
  const newVehicle = { id, vehicleName, vehicleNumber, type, price };
  vehicles.push(newVehicle);
  res.status(201).json({ message: 'Vehicle added successfully', vehicle: newVehicle });
});

app.put('/vehicles/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = vehicles.findIndex(v => v.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Vehicle not found' });
  }
  const error = validateVehicle(req.body, true);
  if (error) {
    return res.status(400).json({ error });
  }
  const { vehicleName, vehicleNumber, type, price } = req.body;
  vehicles[index] = { id, vehicleName, vehicleNumber, type, price };
  res.json({ message: 'Vehicle updated successfully', vehicle: vehicles[index] });
});

app.delete('/vehicles/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = vehicles.findIndex(v => v.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Vehicle not found' });
  }
  const deleted = vehicles.splice(index, 1)[0];
  res.json({ message: 'Vehicle deleted successfully', vehicle: deleted });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});