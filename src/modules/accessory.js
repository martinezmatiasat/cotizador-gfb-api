const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')

const router = Router()
const prisma = new PrismaClient()
const accessory = prisma.accessory
const productImage = prisma.productImage
const compatibility = prisma.compatibility

// Get
router.get('/get', async (req, res) => {
   try {
      const accessories = await accessory.findMany({
         include: {
           accessory_brand: true
         },
      })
      res.json(accessories)
   } catch (error) {
      res.status(500).json({ error: error })
   }
})

router.get('/get-by-model', async (req, res) => {
   try {
      const { model } = req.query
      const accessory = await prisma.accessory.findUnique({
         where: { model: model }
      })
      res.json(accessory)
   } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error checking model' })
   }
})

// Post
router.post('/create', upload.single('file'), async (req, res) => {
   try {
      const { model, visibleName, price, stock, description, accessoryBrandId } = req.body
      
      const machineIds = JSON.parse(req.body.machineIds)
      
      const savedAccessory = await accessory.create({
         data: {
            model: model.toUpperCase().replace(/\s/g, ''),
            visible_name: visibleName,
            price: parseInt(price, 10),
            stock: parseInt(stock, 10),
            description,
            accessory_brand_id: parseInt(accessoryBrandId, 10)
         }
      }).catch((error) => {
         console.error(error)
         throw new Error('No se ha podido registrar el accesorio')
      })

      // Guardar metadata de la imagen
      if (req.file) {
         await productImage.create({
            data: {
               name: req.file.originalname,
               url: `/uploads/${req.file.filename}`,
               accessory_id: savedAccessory.id,
            }
         }).catch((error) => {
            console.error(error)
            throw new Error('No se ha podido guardar la imagen')
         })
      }

      // Guardar registro en tabla compatibility con id de accesorio guardado e id de maquina seleccionada
      for (const id of machineIds) {
         await compatibility.create({
            data: {
               machine_id: parseInt(id, 10),
               accessory_id: savedAccessory.id
            }
         }).catch((error) => {
            console.error(error)
            throw new Error('No se ha podido registrar la compatibilidad')
         })
      }

      res.json({ accessory: savedAccessory })
   } catch (error) {
      console.error(error)
      res.status(500).json(error)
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