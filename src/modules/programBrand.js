const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const { handleError } = require('../helpers')
const { checkSession, checkPermission } = require('../middlewares')
const prisma = new PrismaClient()
const programBrand = prisma.programBrand
const appFunctionId = 9

// Get
router.get('/get', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const programBrands = await programBrand.findMany()
      res.json(programBrands)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-name', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { name } = req.query
      const programBrand = await prisma.programBrand.findUnique({
         where: { name: name }
      })
      res.json(programBrand)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-id', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { id } = req.query
      const programBrand = await prisma.programBrand.findUnique({
         where: { id: parseInt(id) }
      })
      res.json(programBrand)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/create', checkSession,  checkPermission(appFunctionId, 2), upload.none(), async (req, res) => {
   try {
      const { name } = req.body
      const savedProgramBrand = await programBrand.create({
         data: {
            name: name.toUpperCase().replace(/\s/g, '')
         }
      })
      res.json(savedProgramBrand)
   } catch (error) {
      handleError(error, res)
   }
})

// Patch
router.patch('/update', checkSession,  checkPermission(appFunctionId, 3), upload.none(), async (req, res) => {
   try {
      const { id } = req.query
      const { name } = req.body
      const updatedProgramBrand = await programBrand.update({
         where: { id: parseInt(id, 10) },
         data: { name: name.toUpperCase().replace(/\s/g, '') }
      })
      res.json(updatedProgramBrand)
   } catch (error) {
      handleError(error, res)
   }
})

// Delete
router.delete('/delete', checkSession,  checkPermission(appFunctionId, 4), async (req, res) => {
   try {
      const { id } = req.query
      const deletedProgramBrand = await programBrand.delete({
         where: { id: parseInt(id) }
      })
      res.json(deletedProgramBrand)
   } catch (error) {
      handleError(error, res)
   }
})

module.exports = router