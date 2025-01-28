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
const permission = prisma.permission
const appFunction = prisma.appFunction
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
            password: false
         }
      })
      res.json(user)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-admins', checkSession, checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const quotationsFunctionId = 6
      const customersFunctionId = 1

      // Consultar todos los usuarios con sus permisos
      const usersWithPermissions = await prisma.user.findMany({
         include: {
            permissions: {
               include: {
                  app_function: true
               }
            }
         }
      })

      // Para obtener administradores filtrar usuarios con permiso >= 3 en cotizaciones
      const allAdmins = usersWithPermissions.filter(user =>
         user.permissions.some(
            perm => perm.app_function_id === customersFunctionId && perm.level >= 3
         )
      )

      const admins = allAdmins.filter(user =>
         user.permissions.some(
            perm => perm.app_function_id === quotationsFunctionId && perm.level < 3
         )
      )

      const superAdmins = allAdmins.filter(user =>
         user.permissions.some(
            perm => perm.app_function_id === quotationsFunctionId && perm.level >= 3
         )
      )

      // Responder con los dos grupos
      res.json(admins)
   } catch (error) {
      handleError(error, res)
   }
})


// Post
router.post('/create', checkSession,  checkPermission(appFunctionId, 2), upload.none(), async (req, res) => {
   try {
      const { name, surname, phone, email, password } = req.body
      const salt = bcrypt.genSaltSync(10)
      const hashedPassword = bcrypt.hashSync(password, salt)
      const savedUser = await user.create({
         data: {
            name, surname, phone, email, password: hashedPassword
         }
      })
      const appFunctions = await appFunction.findMany()
      for (const appFunction of appFunctions) {
         const level = appFunction.name === 'Usuarios' ? 0 : 1
         await permission.create({
            data: {
               user_id: savedUser.id, app_function_id: appFunction.id, level: level
            }
         })
      }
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
            permissions: {
               include: {
                  app_function: true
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

      // Configurar la cookie segura, inaccesible desde JavaScript
      res.cookie('token', token, {
         httpOnly: true,
         secure: true,
         sameSite: 'Strict',
         maxAge: 11 * 60 * 60 * 1000
      })

      // Estructurar la respuesta del usuario con permisos
      const sessionData = {
         user: {
            id: existingUser.id,
            name: existingUser.name,
            surname: existingUser.surname,
            email: existingUser.email,
            phone: existingUser.phone
         },
         permissions: existingUser.permissions.map(permission => ({
            appFunctionName: permission.app_function.name,
            level: permission.level
         }))
      }

      // Devolver los datos del usuario y permisos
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
      const { name, surname, phone, email, password } = req.body
      const updatedData = { name, surname, phone, email }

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