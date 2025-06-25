const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const { handleError } = require('../helpers')
const { checkSession, checkPermission } = require('../middlewares')
const prisma = new PrismaClient()
const accessoryBrand = prisma.accessoryBrand
const appFunctionId = 8

// Get
router.get('/get', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const accessoryBrands = await accessoryBrand.findMany()
      res.json(accessoryBrands)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-name', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { name } = req.query
      const accessoryBrandData = await accessoryBrand.findUnique({
         where: { name: name }
      })
      res.json(accessoryBrandData)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-id', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { id } = req.query
      const accessoryBrandData = await accessoryBrand.findUnique({
         where: { id: parseInt(id) }
      })
      res.json(accessoryBrandData)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/create', checkSession,  checkPermission(appFunctionId, 2), upload.none(), async(req, res) => {
   try {
      const { name } = req.body
      const savedAccessoryBrand = await accessoryBrand.create({
         data: {
            name: name.toUpperCase().replace(/\s/g, '')
         }
      })
      res.json(savedAccessoryBrand)
   } catch (error) {
      handleError(error, res)
   }
})

// Patch
router.patch('/update', checkSession,  checkPermission(appFunctionId, 3), upload.none(), async (req, res) => {
   try {
      const { id } = req.query
      const { name } = req.body
      const updatedAccessoryBrand = await accessoryBrand.update({
         where: { id: parseInt(id, 10) },
         data: { name: name.toUpperCase().replace(/\s/g, '') }
      })
      res.json(updatedAccessoryBrand)
   } catch (error) {
      handleError(error, res)
   }
})

// Delete
router.delete('/delete', checkSession,  checkPermission(appFunctionId, 4), async (req, res) => {
   try {
      const { id } = req.query
      const deletedAccessoryBrand = await accessoryBrand.delete({
         where: { id: parseInt(id) }
      })
      res.json(deletedAccessoryBrand)
   } catch (error) {
      handleError(error, res)
   }
})

module.exports = router