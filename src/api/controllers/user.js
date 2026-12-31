const { checkTrophies } = require('../../utils/checkTrophies')
const Species = require('../models/Species')
const User = require('../models/User')

const bcrypt = require('bcrypt')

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
    const idUser = req.user.id //id del user que hace la petición

    const existedUser = await User.findById(id)

    if (!existedUser) {
      const error = new Error('User not found')
      error.status = 404
      return next(error)
    }

    //Para evitar errores, paso solo los valores que pueden cambiar con este controller (username, email, role si admin, password)
    //species,trophies, comemnts del user: lo gestiona otro controller. 

    const newUser = {}

    if (req.body.username) {
      newUser.username = req.body.username
    }
    if (req.body.email) {
      newUser.email = req.body.email
    }

    //el role solo lo puede cambiar el admin
    if (req.body.role && req.user.role === 'admin') {
      newUser.role = req.body.role
    }

    //cambio contraseña
    if (req.body.newPassword) {
      //compruebo la longitud antes de hashear (después siempre sería larga)
      if (req.body.newPassword.length < 5) {
        const error = new Error('La contraseña debe tener al menos 5 caracteres')
        error.status = 400
        return next(error)
      }

      if (idUser !== id) {
        const error = new Error('Solo puedes cambiar tu propia contraseña')
        error.status = 403
        return next(error)
      }

      //compruebo que la contraseña actual es correcta
      const isCorrect = await bcrypt.compare(req.body.password || '', existedUser.password)
      if (!isCorrect) {
        const error = new Error('Contraseña actual incorrecta')
        error.status = 400
        return next(error)
      }

      //hasheo la nueva contraseña
      newUser.password = await bcrypt.hash(req.body.newPassword, 10)
    }

    //actualizo el user
    const updatedUser = await User.findByIdAndUpdate(id, newUser, {
      new: true
    })

    updatedUser.password = null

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
