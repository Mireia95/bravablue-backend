require('dotenv').config();
const mongoose = require('mongoose');
const Species = require('../api/models/Species');
const { sizes } = require('../data/speciesSize');



const updateSizes = async () => {
  try {
    await mongoose.connect(process.env.DB_URL)

    const allSpecies = await Species.find();
    let updated = 0;

    for (const species of allSpecies) {
      const size = sizes[species.name.trim()];

      if (!size) {
        console.log(`Sin talla: ${species.name}`);
        continue;
      }

      // $set solo cambia size, el resto de la especie no se toca
      await Species.updateOne({ _id: species._id }, { $set: { size } });
      updated++;
    }

    console.log(`${updated} de ${allSpecies.length} especies actualizadas`);
  } catch (error) {
    console.error('Error actualizando las tallas:', error.message);
  } finally {
    await mongoose.disconnect();
  }
};

updateSizes();