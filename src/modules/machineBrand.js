const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const prisma = new PrismaClient()
const machineBrand = prisma.machineBrand

// Get
router.get('/get', async (req, res) => {
   try {
      const machineBrands = await machineBrand.findMany()
      res.json(machineBrands)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-name', async (req, res) => {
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

router.get('/get-by-id', async (req, res) => {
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
router.post('/create', upload.none(), async(req, res) => {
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
router.patch('/update/:id', upload.none(), async (req, res) => {
   try {
      const { id } = req.params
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
router.delete('/delete', async (req, res) => {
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