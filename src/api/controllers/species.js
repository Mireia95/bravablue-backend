//importo modelo creado
const { deleteFileCloudinary } = require('../../utils/deleteFileCloudinary')
const Species = require('../models/Species')

//*GET - obtener especies para pintarlas
const getSpecies = async (req, res, next) => {
  try {
    const species = await Species.find().populate('area')
    return res.status(200).json(species)
  } catch (error) {
    next(error)
  }
}

//*GET BY ID - ver detalles de una especie
const getSpeciesById = async (req, res, next) => {
  const id = req.params.id
  try {
    const species = await Species.findById(id).populate('comments').populate("area")
    if (!species) {
      const error = new Error('Species not found')
      error.status = 404
      return next(error)
    }
    return res.status(200).json(species)
  } catch (error) {
    next(error)
  }
}

//*POST - para postearla, solo si eres ADMIN
const createSpecies = async (req, res, next) => {
  try {
    const newSpecies = new Species(req.body)

    if (req.file) {
      newSpecies.image = req.file.path
    }

    const createdSpecies = await newSpecies.save()

    return res.status(201).json({
      message: 'Species created successfully',
      species: createdSpecies
    })
  } catch (error) {
    next(error)
  }
}

//*PUT - actualizar especie, solo si eres ADMIN
const updateSpecies = async (req, res, next) => {
  try {
    const { id } = req.params
    const oldSpecies = await Species.findById(id)

    if (!oldSpecies) {
      const error = new Error('Species not found')
      error.status = 404
      return next(error)
    }

    const modifiedSpecies = new Species(req.body)
    modifiedSpecies._id = id

    //conservo los comments antiguos de la especie, ya que estos datos se gestionan desde otras peticiones: aquí solo conservo los que ya tenía
    modifiedSpecies.comments = oldSpecies.comments

    let oldImageSpecies = null
    if (req.file) {
      oldImageSpecies = oldSpecies.image //si el user actualiza la imagen, guardo la anterior en una variable antes de actualizar la especie, asi podré borrar en Cloudinary la anterior, quedandonos solo con la nueva
      modifiedSpecies.image = req.file.path //guardo la nueva image en req.file.path
    }

    const updatedSpecies = await Species.findByIdAndUpdate(
      id,
      modifiedSpecies,
      {
        new: true
      }
    )

    //elimino la image anterior de Cloudinary
    oldImageSpecies ? deleteFileCloudinary(oldImageSpecies) : null

    return res.status(200).json({
      message: 'Species updated successfully',
      species: updatedSpecies
    })
  } catch (error) {
    next(error)
  }
}

//*DELETE - eliminar especie, solo si eres ADMIN
const deleteSpecies = async (req, res, next) => {
  try {
    const { id } = req.params
    const deletedSpecies = await Species.findByIdAndDelete(id)

    if (!deletedSpecies) {
      const error = new Error('Species not found')
      error.status = 404
      return next(error)
    }

    //elimino imagen en Cloudinary
    deletedSpecies.image ? deleteFileCloudinary(deletedSpecies.image) : null

    return res.status(200).json({
      message: 'Species deleted successfully',
      species: deletedSpecies
    })
  } catch (error) {
    next(error)
  }
}

//*CONTROL - para obtener la lista de opciones en el frontend, en el form de "crear" o "editar" especies, en los datos que requieren <select> (category, season, rarity, activity)
const getSpeciesOptions = async (req, res, next) => {
  try {
    const options = {
      categories: Species.schema.path("category").enumValues,
      rarities: Species.schema.path('rarity').enumValues,
      seasons: Species.schema.path('season').options.type[0].enum,
      activities: Species.schema.path('activity').enumValues
    }
    return res.status(200).json(options);
  } catch (error) {
    next(error)
  }
}


module.exports = {
  getSpecies,
  getSpeciesById,
  updateSpecies,
  createSpecies,
  deleteSpecies,
  getSpeciesOptions
}
