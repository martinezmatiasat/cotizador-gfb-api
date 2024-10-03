const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const { handleError } = require('../helpers')
const prisma = new PrismaClient()
const programBrand = prisma.programBrand

// Get
router.get('/get', async (req, res) => {
   try {
      const programBrands = await programBrand.findMany()
      res.json(programBrands)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-name', async (req, res) => {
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

// Post
router.post('/create', upload.none(), async (req, res) => {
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

// Put
router.put('/update', (req, res) => {
   res.send('editar marcas de programas')
})

// Delete
router.delete('/delete', async (req, res) => {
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