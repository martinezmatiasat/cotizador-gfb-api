const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')

const router = Router()
const prisma = new PrismaClient()
const accessory = prisma.accessory
const productImage = prisma.productImage

// Get
router.get('/get', (req, res) => {
   res.send('obtener accesorios')
})

// Post
router.post('/create', upload.single('file'), async (req, res) => {
   try {
      const { model, visibleName, price, description } = req.body
      const file = req.file

      /* console.log('Datos recibidos:', { model, visibleName, price, description, file }) */

      // Crear accesorio
      const savedAccessory = await accessory.create({
         data: {
            model,
            visible_name: visibleName,
            price: parseInt(price, 10),
            description,
         }
      })

      // Guardar metadata de la imagen
      const savedProductImage = await productImage.create({
         data: {
            name: file.originalname,
            url: `/uploads/${file.filename}`,
            accessory_id: savedAccessory.id,
         }
      })

      res.json({ accessory: savedAccessory, productImage: savedProductImage })
   } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al crear accesorio e imagen' })
   }
})

// Put
router.put('/update', (req, res) => {
   res.send('editar accesorios')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar accesorios')
})

module.exports = router