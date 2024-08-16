const { Router }        = require('express')
const { PrismaClient }  = require('@prisma/client')
const upload = require('../../multer-config')
const router            = Router()
const prisma            = new PrismaClient()
const programBrand      = prisma.programBrand

// Get
router.get('/get', async (req, res) => {
   try {
      const programBrands = await programBrand.findMany()
      res.send(programBrands)
   } catch (error) {
      res.status(500).json({ error: error })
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
      console.error(error)
      res.status(500).json({ error: 'Error checking name' })
   }
})

// Post
router.post('/create', upload.none(), async(req, res) => {
   try {
      const { name } = req.body
      const savedProgramBrand = await programBrand.create({
         data: {
            name: name.toUpperCase().replace(/\s/g, '')
         }
      })
      res.json({ programBrand: savedProgramBrand })
   } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error creating program brand' })
   }
})

// Put
router.put('/update', (req, res) => {
   res.send('editar marcas de programas')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar marcas de programas')
})

module.exports = router