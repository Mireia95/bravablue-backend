//importo modelo creado
const { deleteFileCloudinary } = require('../../utils/deleteFileCloudinary')
const Trophy = require('../models/Trophy')
const User = require('../models/User')

//*GET - obtener trofeos para pintarlos
const getTrophies = async (req, res, next) => {
  try {
    const trophies = await Trophy.find()
    return res.status(200).json(trophies)
  } catch (error) {
    next(error)
  }
}

//*POST - para postear un trofeo, solo si eres ADMIN
const createTrophy = async (req, res, next) => {
  try {
    const newTrophy = new Trophy(req.body)

    if (req.file) {
      newTrophy.icon = req.file.path
    }

    const createdTrophy = await newTrophy.save()
    return res
      .status(201)
      .json({ message: 'Trophy created successfully', trophy: createdTrophy })
  } catch (error) {
    next(error)
  }
}

//*PUT - actualizar trofeo, solo si eres ADMIN
const updateTrophy = async (req, res, next) => {
  try {
    const { id } = req.params
    const modifiedTrophy = new Trophy(req.body)
    modifiedTrophy._id = id

    let oldTrophy = null;

    if (req.file) {
      oldTrophy = await Trophy.findById(id) //si el user actualiza el icono, guardo el trofeo antes de actualizarlo para borrar en Cloudinary su anterior icon, quedandonos solo con el nuevo
      modifiedTrophy.icon = req.file.path //guardo el nuevo icon en req.file.path
    }

    const updatedTrophy = await Trophy.findByIdAndUpdate(id, modifiedTrophy, {
      new: true
    })

    if (!updatedTrophy) {
      const error = new Error('Trophy not found')
      error.status = 404
      return next(error)
    }

    //elimino icon anterior de Cloudinary
    oldTrophy?.icon ? deleteFileCloudinary(oldTrophy.icon) : null

    return res.status(200).json({ message: 'Trophy updated successfully', trophy: updatedTrophy })
  } catch (error) {
    next(error)
  }
}

//*DELETE - eliminar trofeo, solo si eres ADMIN
const deleteTrophy = async (req, res, next) => {
  try {
    const { id } = req.params
    const deletedTrophy = await Trophy.findByIdAndDelete(id)

    if (!deletedTrophy) {
      const error = new Error('Trophy not found')
      error.status = 404
      return next(error)
    }

    //elimino imagen en Cloudinary
    deletedTrophy.icon ? deleteFileCloudinary(deletedTrophy.icon) : null

    //quito el trofeo de todos los users que lo tengan
    //chequeo todos los users con .updateMany: si user.trophies tiene el id del trofeo que quiero eliminar, se lo quito usando $pull
    await User.updateMany({ trophies: id }, { $pull: { trophies: id } })

    return res.status(200).json({
      message: 'Trophy deleted successfully',
      trophy: deletedTrophy
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  getTrophies,
  createTrophy,
  updateTrophy,
  deleteTrophy
}
