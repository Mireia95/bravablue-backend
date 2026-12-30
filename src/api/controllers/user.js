const { checkTrophies } = require('../../utils/checkTrophies')
const { deleteFileCloudinary } = require('../../utils/deleteFileCloudinary')
const Species = require('../models/Species')
const User = require('../models/User')

//*GET
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find()
    return res.status(200).json(users)
  } catch (error) {
    next(error)
  }
}

//*GET BY ID
const getUserById = async (req, res, next) => {
  try {
    const id = req.params.id
    const idUser = req.user.id
    //permission: admin || logged user que busca a si mismo
    if (req.user.role !== 'admin') {
      if (idUser !== id) {
        const error = new Error('Permission denied')
        error.status = 403
        return next(error)
      }
    }

    const user = await User.findById(id);

    if (!user) {
      const error = new Error('User not found')
      error.status = 404
      return next(error)
    }

    user.password = null;
    return res.status(200).json(user)
  } catch (error) {
    next(error)
  }
}

//*PUT
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params
    const oldUser = await User.findById(id)

    if (!oldUser) {
      const error = new Error('User not found')
      error.status = 404
      return next(error)
    }

    const modifiedUser = new User(req.body)
    modifiedUser._id = id

    //conservo datos antiguos del user, ya que estos datos se gestionan desde otras peticiones: aquí solo conservo los que ya tenía
    modifiedUser.seenSpecies = oldUser.seenSpecies
    modifiedUser.comments = oldUser.comments
    modifiedUser.trophies = oldUser.trophies

    const updatedUser = await User.findByIdAndUpdate(id, modifiedUser, {
      new: true
    })

    updatedUser.password = null;

    return res.status(200).json({
      message: 'User updated successfully',
      user: updatedUser
    })
  } catch (error) {
    next(error)
  }
}

//*UPDATE SEEN SPECIES
const toggleSeenSpecies = async (req, res, next) => {
  try {
    const { id, speciesId } = req.params

    const species = await Species.findById(speciesId)
    if (!species) {
      const error = new Error('Species not found')
      error.status = 404
      return next(error)
    }

    const user = await User.findById(id)
    if (!user) {
      const error = new Error('User not found')
      error.status = 404
      return next(error)
    }

    //chequeo si ya tiene marcada la especie, si es asi la desmarcaremos
    let alreadySeen = false
    user.seenSpecies.forEach((id) => {
      if (id.toString() === speciesId) {
        alreadySeen = true
      }
    })

    //si ya la ha visto la quito, si no la añado
    let modifiedUser
    if (alreadySeen) {
      modifiedUser = { $pull: { seenSpecies: speciesId } }
    } else {
      modifiedUser = { $addToSet: { seenSpecies: speciesId } }
    }

    let updatedUser = await User.findByIdAndUpdate(id, modifiedUser, {
      new: true
    })

    //chequeo trofeos nuevos que puede haber ganado el user
    let newTrophies = []
    if (!alreadySeen) {
      newTrophies = await checkTrophies({ user: updatedUser })
      //si ha desbloqueado alguno, los guardo en el user
      if (newTrophies.length > 0) {
        const newTrophyIds = newTrophies.map((trophy) => trophy._id)
        const addTrophies = { $addToSet: { trophies: { $each: newTrophyIds } } } //añado cada trofeo del array newTrophyIds
        updatedUser = await User.findByIdAndUpdate(id, addTrophies, { new: true })
      }
    }

    updatedUser.password = null;

    return res.status(200).json({
      message: 'User updated successfully',
      user: updatedUser,
      newTrophies: newTrophies
    })


  } catch (error) {
    next(error)
  }
}

//*DELETE
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params

    const deletedUser = await User.findByIdAndDelete(id)

    if (!deletedUser) {
      const error = new Error('User not found')
      error.status = 404
      return next(error)
    }


    return res.status(200).json({
      message: 'User deleted successfully',
      user: deletedUser
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  getUsers,
  getUserById,
  updateUser,
  toggleSeenSpecies,
  deleteUser
}
