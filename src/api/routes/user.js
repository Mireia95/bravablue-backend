const { isAuth, isAdmin, isOwnerOrAdmin } = require('../../middlewares/isAuth')
const {
  getUserById,
  getUsers,
  deleteUser,
  updateUser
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
usersRouter.put('/:id', isAuth, updateUser)
usersRouter.delete(
  '/:id',
  isAuth,
  isOwnerOrAdmin({ Model: User, field: '_id' }),
  deleteUser
)

module.exports = usersRouter
