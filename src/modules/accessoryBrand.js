const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const { handleError } = require('../helpers')
const prisma = new PrismaClient()
const accessoryBrand = prisma.accessoryBrand

// Get
router.get('/get', async (req, res) => {
   try {
      const accessoryBrands = await accessoryBrand.findMany()
      res.json(accessoryBrands)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-name', async (req, res) => {
   try {
      const { name } = req.query
      const accessoryBrand = await prisma.accessoryBrand.findUnique({
         where: { name: name }
      })
      res.json(accessoryBrand)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/create', upload.none(), async(req, res) => {
   try {
      const { name } = req.body
      const savedAccessoryBrand = await accessoryBrand.create({
         data: {
            name: name.toUpperCase().replace(/\s/g, '')
         }
      })
      res.json({ accessoryBrand: savedAccessoryBrand })
   } catch (error) {
      handleError(error, res)
   }
})

// Put
router.put('/update', (req, res) => {
   res.send('editar marcas de maquinas')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar marcas de maquinas')
})

module.exports = router