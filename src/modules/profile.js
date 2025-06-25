const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const { handleError } = require('../helpers')
const { checkSession, checkPermission } = require('../middlewares')
const { profile, appFunction, permission, user } = new PrismaClient()
const appFunctionId = 11

// Get
router.get('/get', checkSession, checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const profiles = await profile.findMany()
      res.json(profiles)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-name', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { name } = req.query
      const profileData = await profile.findUnique({
         where: { name: name }
      })
      res.json(profileData)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-id', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { id } = req.query
      const profileData = await profile.findUnique({
         where: { id: parseInt(id) }
      })
      res.json(profileData)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/create', checkSession, checkPermission(appFunctionId, 2), upload.none(), async (req, res) => {
   try {
      const { name } = req.body
      const savedProfile = await profile.create({
         data: {
            name: name.toUpperCase()
         }
      })
      
      const appFunctions = await appFunction.findMany()
      for (const appFunction of appFunctions) {
         const level = appFunction.name === 'Usuarios' ? 0 : 1
         await permission.create({
            data: {
               profile_id: savedProfile.id, app_function_id: appFunction.id, level: level
            }
         })
      }
     
      res.send(savedProfile)
   } catch (error) {
      handleError(error, res)
   }
})

// Patch
router.patch('/update', checkSession,  checkPermission(appFunctionId, 3), upload.none(), async (req, res) => {
   try {
      const { id } = req.query
      const { name } = req.body
      const updatedProfile = await profile.update({
         where: { id: parseInt(id, 10) },
         data: { name: name.toUpperCase() }
      })
      res.json(updatedProfile)
   } catch (error) {
      handleError(error, res)
   }
})

// Delete
router.delete('/delete', checkSession, checkPermission(appFunctionId, 4), async (req, res) => {
   try {
      const { id } = req.query

      // Eliminar el perfil
      const deletedProfile = await profile.delete({
         where: { id: parseInt(id, 10) }
      })

      res.json(deletedProfile)
   } catch (error) {
      handleError(error, res)
   }
})


module.exports = router