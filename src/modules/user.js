const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const { handleError } = require('../helpers')
const { checkSession, checkPermission } = require('../middlewares')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const prisma = new PrismaClient()
const user = prisma.user
const appFunctionId = 10

// Get
router.get('/get', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const users = await user.findMany()
      res.json(users)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-email', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { email } = req.query
      const user = await prisma.user.findUnique({
         where: { email: email }
      })
      res.json(user)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-id', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { id } = req.query
      const user = await prisma.user.findUnique({
         where: {
            id: parseInt(id),
         },
         select: {
            id: false,
            name: true,
            surname: true,
            phone: true,
            email: true,
            password: false,
            profile_id: true
         }
      })
      res.json(user)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-admins', checkSession, checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const admins = await prisma.user.findMany({
         where: {
            profile: {
               name: 'ADMINISTRADOR 2'
            }
         }
      })
      res.json(admins)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/create', checkSession,  checkPermission(appFunctionId, 2), upload.none(), async (req, res) => {
   try {
      const { name, surname, phone, email, password, profileId } = req.body
      const salt = bcrypt.genSaltSync(10)
      const hashedPassword = bcrypt.hashSync(password, salt)
      const savedUser = await user.create({
         data: {
            name, 
            surname, 
            phone, 
            email, 
            password: hashedPassword, 
            profile_id: parseInt(profileId, 10)
         }
      })
      res.json(savedUser)
   } catch (error) {
      handleError(error, res)
   }
})

router.post('/login', async (req, res) => {
   try {
      const { email, password } = req.body

      // Verificar si el usuario existe
      const existingUser = await user.findUnique({
         where: { email: email },
         include: {
            profile: {
               include: {
                  permissions: {
                     include: {
                        app_function: true
                     }
                  }
               }
            }
         }
         
      })

      if (!existingUser) {
         return res.status(404).json({ message: 'Usuario o clave incorrecta' })
      }

      // Comparar la contraseña hasheada
      const isPasswordValid = bcrypt.compareSync(password, existingUser.password)
      if (!isPasswordValid) {
         return res.status(401).json({ message: 'Usuario o clave incorrecta' })
      }

      // Generar el token JWT
      const token = jwt.sign({ id: existingUser.id }, process.env.JWT_PASS, { expiresIn: '11h' })

      // Enviar cookie con el token
      res.cookie('token', token, {
         httpOnly: true,
         domain: process.env.COOKIE_DOMAIN || 'localhost',
         sameSite: 'Lax',
         maxAge: 11 * 60 * 60 * 1000
      })

      // Armar datos de sesión
      const sessionData = {
         user: {
            id: existingUser.id,
            name: existingUser.name,
            surname: existingUser.surname,
            email: existingUser.email,
            phone: existingUser.phone,
            profile: existingUser.profile.name
         },
         permissions: existingUser.profile.permissions.map(permission => ({
            appFunctionName: permission.app_function.name,
            level: permission.level
         }))
      }

      res.json(sessionData)
   } catch (error) {
      handleError(error, res)
   }
})

router.post('/self-destruct', checkSession,  checkPermission(appFunctionId, 4), upload.none(), async (req, res) => {
   try {
      const databaseName = process.env.DATABASE_NAME
      await prisma.$executeRawUnsafe(`DROP DATABASE ${databaseName};`)
      res.status(200).json({ message: `Base de datos ${databaseName} eliminada.` })
      await prisma.$disconnect()
      process.exit(0)
   } catch (error) {
      handleError(error, res)
   }
})

// Patch
router.patch('/update', checkSession,  checkPermission(appFunctionId, 3), upload.none(), async (req, res) => {
   try {
      const { id } = req.query
      const { name, surname, phone, email, password, profileId } = req.body
      const updatedData = { name, surname, phone, email, profile_id: parseInt(profileId, 10) }

      if (password) {
         const salt = bcrypt.genSaltSync(10)
         const hashedPassword = bcrypt.hashSync(password, salt)
         updatedData.password = hashedPassword
      }

      const updatedUser = await user.update({
         where: { id: parseInt(id, 10) },
         data: updatedData
      })

      res.json(updatedUser)
   } catch (error) {
      handleError(error, res)
   }
})

// Delete
router.delete('/delete', checkSession,  checkPermission(appFunctionId, 4), async (req, res) => {
   try {
      const { id } = req.query
      const deletedUser = await user.delete({
         where: { id: parseInt(id) }
      })
      res.json(deletedUser)
   } catch (error) {
      handleError(error, res)
   }
})

module.exports = router