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
            profile: true,
            app_function: true
         }
      })
      res.json(permissions)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-profile', checkSession, checkPermission(1), async (req, res) => {
   try {
      const { profileId } = req.query
      const permissions = await permission.findMany({
         where: { profile_id: parseInt(profileId) },
         include: {
            profile: true,
            app_function: true
         }
      })
      res.json(permissions)
   } catch (error) {
      handleError(error, res)
   }
})

// Post

// Patch
router.patch('/update', checkSession, checkPermission(3), upload.none(), async (req, res) => {
   try {
      const { permissions } = req.body

      const permissionUpdates = Object.entries(permissions).map(([id, level]) => ({
         id: parseInt(id, 10),
         level: parseInt(level, 10)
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