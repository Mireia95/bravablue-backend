require('dotenv').config();

const express = require('express');

const { connectDB } = require('./src/config/db');
const mainRouter = require('./src/api/routes/main');
const { connectCloudinary } = require('./src/config/cloudinary.js');
const cors = require('cors');
const app = express();

//puerto para trabajar en local (en Vercel no se usa: Vercel usa la app exportada)
const PORT = 3000;

connectDB(); //conectamos a la BBDD
connectCloudinary(); //conectamos a Cloudinary

app.use(cors());

app.use(express.json()); //para procesar datos en formato json
app.use('/api/v1', mainRouter);

//ruta no encontrada
app.use((req, res, next) => {
  const error = new Error('route not found');
  error.status = 404;
  next(error);
});

//ruta general de error
app.use((err, req, res, next) => {
  console.error('ERROR: ', err);
  return res.status(err.status || 500).json({ message: err.message || 'Unexpected error' });
});

//levanto servidor en local
//quitar cuando despliegues o ignorar
app.listen(PORT, () => {
  console.log('http://localhost:3000');
});

//si despliego en Vercel exporto app
module.exports = app;