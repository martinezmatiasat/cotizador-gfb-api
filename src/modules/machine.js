const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')

const router = Router()
const prisma = new PrismaClient()
const machine = prisma.machine
const productImage = prisma.productImage

// Get
router.get('/get', async (req, res) => {
   try {
      const machines = await machine.findMany({
         include: {
           machine_brand: true
         },
      })
      res.json(machines)
   } catch (error) {
      res.status(500).json({ error: error })
   }
})

router.get('/get-by-model', async (req, res) => {
   try {
      const { model } = req.query
      const machine = await prisma.machine.findUnique({
         where: { model: model }
      })
      res.json(machine)
   } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error checking model' })
   }
})

// Post
router.post('/create', upload.single('file'), async (req, res) => {
   try {
      const { model, visibleName, description, price, stock, machineBrandId, weight, width, height,
         length, weightBox, widthBox, heightBox, lengthBox } = req.body
      
      const savedMachine = await machine.create({
         data: {
            model: model.toUpperCase().replace(/\s/g, ''), 
            visible_name: visibleName,
            price: parseInt(price, 10),
            stock: parseInt(stock, 10),
            description, 
            machine_brand_id: parseInt(machineBrandId, 10), 
            weight: parseInt(weight, 10), 
            width: parseInt(width, 10), 
            height: parseInt(height, 10),
            length: parseInt(length, 10), 
            weight_box: parseInt(weightBox, 10), 
            width_box: parseInt(widthBox, 10), 
            height_box: parseInt(heightBox, 10), 
            length_box: parseInt(lengthBox, 10)
         }
      })

      if (!savedMachine) throw new Error('No se ha podido registrar la maquina')

      // Guardar metadata de la imagen
      if (req.file) {
         const savedProductImage = await productImage.create({
            data: {
               name: req.file.originalname,
               url: `/uploads/${req.file.filename}`,
               machine_id: savedMachine.id,
            }
         })
         if (!savedProductImage) throw new Error('No se ha podido guardar la imagen')
      }

      res.json({ machine: savedMachine })
   } catch (error) {
      console.error(error)
      res.status(500).json(error)
   }
})

// Put
router.put('/update', (req, res) => {
   res.send('editar maquinas')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar maquinas')
})

module.exports = router