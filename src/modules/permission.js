const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const { handleError } = require('../helpers')
const { checkSession, checkPermission } = require('../middlewares')
const prisma = new PrismaClient()
const permission = prisma.permission

// Get
router.get('/get', checkSession, checkPermission(1), async (req, res) => {
   try {
      const permissions = await permission.findMany({
         include: {
            user: true,
            app_function: true
         }
      })
      res.json(permissions)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-user', checkSession, checkPermission(1), async (req, res) => {
   try {
      const { userId } = req.query
      const permissions = await permission.findMany({
         where: { user_id: parseInt(userId) },
         include: {
            user: true,
            app_function: true
         }
      })
      res.json(permissions)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/create', checkSession, checkPermission(2), async (req, res) => {
   const { level, roleId, appFunctionId } = req.fields
   const result = await permission.create({
      data: {
         level, roleId, appFunctionId
      }
   })
   res.send(result)
})

// Patch
router.patch('/update', checkSession, checkPermission(3), upload.none(), async (req, res) => {
   try {
      const { permissions } = req.body

      const permissionUpdates = Object.entries(permissions).map(([id, level]) => ({
         id: parseInt(id, 10), // ID del permiso
         level: parseInt(level, 10), // Nivel del permiso
      }))

      for (const permission of permissionUpdates) {
         await prisma.permission.update({
            where: { id: permission.id },
            data: { level: permission.level }
         })
      }

      res.json({})
   } catch (error) {
      handleError(error, res)
   }
})

// Delete
router.delete('/delete', checkSession, checkPermission(4), async (req, res) => {
   res.send('borrar permisos')
})

module.exports = router