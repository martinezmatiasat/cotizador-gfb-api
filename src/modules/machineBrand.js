const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const { handleError } = require('../helpers')
const { checkSession, checkPermission } = require('../middlewares')
const prisma = new PrismaClient()
const machineBrand = prisma.machineBrand
const appFunctionId = 7

// Get
router.get('/get', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const machineBrands = await machineBrand.findMany()
      res.json(machineBrands)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-name', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { name } = req.query
      const machineBrand = await prisma.machineBrand.findUnique({
         where: { name: name }
      })
      res.json(machineBrand)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-id', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { id } = req.query
      const machineBrand = await prisma.machineBrand.findUnique({
         where: { id: parseInt(id) }
      })
      res.json(machineBrand)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/create', checkSession,  checkPermission(appFunctionId, 2), upload.none(), async(req, res) => {
   try {
      const { name } = req.body
      const savedMachineBrand = await machineBrand.create({
         data: {
            name: name.toUpperCase().replace(/\s/g, '')
         }
      })
      res.json(savedMachineBrand)
   } catch (error) {
      handleError(error, res)
   }
})

// Patch
router.patch('/update', checkSession,  checkPermission(appFunctionId, 3), upload.none(), async (req, res) => {
   try {
      const { id } = req.query
      const { name } = req.body
      const updatedMachineBrand = await machineBrand.update({
         where: { id: parseInt(id, 10) },
         data: { name: name.toUpperCase().replace(/\s/g, '') }
      })
      res.json(updatedMachineBrand)
   } catch (error) {
      handleError(error, res)
   }
})

// Delete
router.delete('/delete', checkSession,  checkPermission(appFunctionId, 4), async (req, res) => {
   try {
      const { id } = req.query
      const deletedMachineBrand = await machineBrand.delete({
         where: { id: parseInt(id) }
      })
      res.json(deletedMachineBrand)
   } catch (error) {
      handleError(error, res)
   }
})

module.exports = router