const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')

const router = Router()
const prisma = new PrismaClient()
const accessoryBrand = prisma.accessoryBrand

// Get
router.get('/get', async (req, res) => {
   try {
      const accessoryBrands = await accessoryBrand.findMany()
      res.send(accessoryBrands)
   } catch (error) {
      res.status(500).json({ error: error })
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
      console.error(error)
      res.status(500).json({ error: 'Error checking name' })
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
      console.error(error)
      res.status(500).json({ error: 'Error creating machine brand' })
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