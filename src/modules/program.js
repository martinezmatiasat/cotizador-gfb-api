const { Router }        = require('express')
const { PrismaClient }  = require('@prisma/client')
const upload = require('../../multer-config')

const router            = Router()
const prisma            = new PrismaClient()
const program           = prisma.program
const productImage = prisma.productImage

// Get
router.get('/get', async (req, res) => {
   try {
      const programs = await program.findMany({
         include: {
            program_brand: true
         },
      })
      res.send(programs)
   } catch (error) {
      res.status(500).json({ error: error })
   }
})

router.get('/get-by-name', async (req, res) => {
   try {
      const { name } = req.query
      const program = await prisma.program.findUnique({
         where: { name: name }
      })
      res.json(program)
   } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error checking name' })
   }
})

// Post
router.post('/create', upload.single('file'), async(req, res) => {
   try {
      const { name, visibleName, price, stock, description, programBrandId } = req.body

      const savedProgram = await program.create({
         data: {
            name: name.toUpperCase().replace(/\s/g, ''), 
            visible_name: visibleName, 
            price: parseInt(price, 10), 
            stock: parseInt(stock, 10), 
            description,
            program_brand_id: parseInt(programBrandId, 10)
         }
      })

      if (!savedProgram) throw new Error('No se ha podido registrar el programa')
      
      // Guardar metadata de la imagen
      if (req.file) {
         const savedProductImage = await productImage.create({
            data: {
               name: req.file.originalname,
               url: `/uploads/${req.file.filename}`,
               program_id: savedProgram.id,
            }
         })
         if (!savedProductImage) throw new Error('No se ha podido guardar la imagen')
      }

      res.json({ program: savedProgram })
   } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error creating program' })
   }
})

// Put
router.put('/update', (req, res) => {
   res.send('editar programas')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar programas')
})

module.exports = router