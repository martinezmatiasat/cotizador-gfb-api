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
      res.send(machineBrands)
   } catch (error) {
      res.status(500).json({ error: error })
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
      console.error(error)
      res.status(500).json({ error: 'Error checking name' })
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
      res.json({ machineBrand: savedMachineBrand })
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