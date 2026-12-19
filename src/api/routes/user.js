const { isAuth, isAdmin, isOwnerOrAdmin } = require('../../middlewares/isAuth')
const {
  getUserById,
  getUsers,
  deleteUser,
  updateUser,
  toggleSeenSpecies
} = require('../controllers/user')
const User = require('../models/User')

const usersRouter = require('express').Router()

usersRouter.get(
  '/:id',
  isAuth,
  isOwnerOrAdmin({ Model: User, field: '_id' }),
  getUserById
)
usersRouter.get('/', isAdmin, getUsers)
usersRouter.put("/:id/seen-species/:speciesId", isAuth,
  isOwnerOrAdmin({ Model: User, field: '_id' }),
  toggleSeenSpecies);
usersRouter.put('/:id', isAuth, isOwnerOrAdmin({ Model: User, field: '_id' }), updateUser)
usersRouter.delete(
  '/:id',
  isAuth,
  isOwnerOrAdmin({ Model: User, field: '_id' }),
  deleteUser
)

module.exports = usersRouter
