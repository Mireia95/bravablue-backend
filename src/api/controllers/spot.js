//importo modelo creado
const { deleteFileCloudinary } = require('../../utils/deleteFileCloudinary')
const Spot = require('../models/Spot')

//*GET - obtener spots para pintarlos
const getSpots = async (req, res, next) => {
  try {
    const spots = await Spot.find()
    return res.status(200).json(spots)
  } catch (error) {
    next(error)
  }
}

//*POST - para postearlo, solo si eres ADMIN
const createSpot = async (req, res, next) => {
  try {
    const newSpot = new Spot(req.body)

    if (req.file) {
      newSpot.image = req.file.path
    }

    const createdSpot = await newSpot.save()
    return res
      .status(201)
      .json({ message: 'Spot created successfully', spot: createdSpot })
  } catch (error) {
    next(error)
  }
}

//*PUT - actualizar spot, solo si eres ADMIN
const updateSpot = async (req, res, next) => {
  try {
    const { id } = req.params
    const modifiedSpot = new Spot(req.body)
    modifiedSpot._id = id

    let oldSpot = null;

    if (req.file) {
      oldSpot = await Spot.findById(id) //guardo el spot antes de actualizarlo para borrar en Cloudinary su anterior image, quedandonos solo con la nueva
      modifiedSpot.image = req.file.path //guardo la nueva image en req.file.path
    }

    const updatedSpot = await Spot.findByIdAndUpdate(id, modifiedSpot, {
      new: true
    })

    //elimino image anterior de Cloudinary
    oldSpot?.image ? deleteFileCloudinary(oldSpot.image) : null

    return res.status(200).json({ message: 'Spot updated successfully', spot: updatedSpot })
  } catch (error) {
    next(error)
  }
}

//*DELETE - eliminar spot, solo si eres ADMIN
const deleteSpot = async (req, res, next) => {
  try {
    const { id } = req.params
    const deletedSpot = await Spot.findByIdAndDelete(id)

    if (!deletedSpot) {
      const error = new Error('Spot not found')
      error.status = 404
      return next(error)
    }

    //elimino imagen en Cloudinary
    deletedSpot.image ? deleteFileCloudinary(deletedSpot.image) : null

    return res.status(200).json({
      message: 'Spot deleted successfully',
      spot: deletedSpot
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  getSpots,
  createSpot,
  updateSpot,
  deleteSpot
}
