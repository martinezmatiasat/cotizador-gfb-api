const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const { handleError, deleteFileIfExists, toNullableFloat, toNullableInt } = require('../helpers')
const { checkSession, checkPermission } = require('../middlewares')
const prisma = new PrismaClient()
const accessory = prisma.accessory
const productImage = prisma.productImage
const compatibility = prisma.compatibility
const appFunctionId = 4

// Get
router.get('/get', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const accessories = await accessory.findMany({
         include: { accessory_brand: true }
      })
      res.json(accessories)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-id', checkSession, checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { id } = req.query
      const accessory = await prisma.accessory.findUnique({
         where: { id: parseInt(id) },
         include: {
            productImage: true,
            compatibilities: {
               include: {
                  machine: true
               }
            }
         }
      })
      if (accessory) {
         accessory.compatibleMachines = accessory.compatibilities.map(c => c.machine)
         delete accessory.compatibilities
      }
      console.log(accessory)
      res.json(accessory)
   } catch (error) {
      handleError(error, res)
   }
})


router.get('/get-by-model', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { model } = req.query
      const accessory = await prisma.accessory.findUnique({
         where: { model: model }
      })
      res.json(accessory)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-machine-id', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { machineId } = req.query
      const accessories = await prisma.accessory.findMany({
         where: {
            compatibilities: {
               some: {
                  machine_id: parseInt(machineId, 10)
               }
            }
         },
         include: {
            accessory_brand: true
         }
      })
      res.json(accessories)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/create', checkSession,  checkPermission(appFunctionId, 2), upload.single('file'), async (req, res) => {
   try {
      const { model, visibleName, price, stock, description, accessoryBrandId } = req.body
      const machineIds = JSON.parse(req.body.machineIds)

      const savedAccessory = await accessory.create({
         data: {
            model: model.toUpperCase().replace(/\s/g, ''),
            visible_name: visibleName,
            price: toNullableFloat(price),
            stock: toNullableInt(stock),
            description,
            accessory_brand_id: parseInt(accessoryBrandId, 10)
         }
      })

      // Guardar metadata de la imagen
      if (req.file) {
         await productImage.create({
            data: {
               name: req.file.originalname,
               url: `/uploads/${req.file.filename}`,
               accessory_id: savedAccessory.id,
            }
         })
      }

      // Guardar registro en tabla compatibility con id de accesorio guardado e id de maquina seleccionada
      for (const machineId of machineIds) {
         await compatibility.create({
            data: {
               machine_id: parseInt(machineId, 10),
               accessory_id: savedAccessory.id
            }
         })
      }

      res.json(savedAccessory)
   } catch (error) {
      handleError(error, res)
   }
})

// Patch
router.patch('/update', checkSession,  checkPermission(appFunctionId, 3), upload.single('file'), async (req, res) => {
   try {
      const { id } = req.query
      const { model, visibleName, price, stock, description, accessoryBrandId } = req.body
      const machineIds = req.body.machineIds ? JSON.parse(req.body.machineIds) : []

      // Actualizar datos del accesorio
      const updatedAccessory = await accessory.update({
         where: { id: parseInt(id, 10) },
         data: {
            model: model.toUpperCase().replace(/\s/g, ''),
            visible_name: visibleName,
            price: toNullableFloat(price),
            stock: toNullableInt(stock),
            description,
            accessory_brand_id: parseInt(accessoryBrandId, 10)
         }
      })

      // Si se ha enviado una nueva imagen, actualizarla
      if (req.file) {

         // Borrar el archivo de la imagen tambien acá

         // Primero eliminamos la imagen anterior si existe
         await productImage.deleteMany({
            where: {
               accessory_id: updatedAccessory.id
            }
         })

         // Luego creamos la nueva imagen
         await productImage.create({
            data: {
               name: req.file.originalname,
               url: `/uploads/${req.file.filename}`,
               accessory_id: updatedAccessory.id,
            }
         })
      }

      // Actualizar la tabla de compatibilidad
      if (machineIds) {
         
         // Primero eliminamos las compatibilidades anteriores
         await compatibility.deleteMany({
            where: {
               accessory_id: updatedAccessory.id
            }
         })

         // Luego creamos las nuevas compatibilidades
         for (const machineId of machineIds) {
            await compatibility.create({
               data: {
                  machine_id: parseInt(machineId, 10),
                  accessory_id: updatedAccessory.id
               }
            })
         }
      }

      res.json(updatedAccessory)
   } catch (error) {
      handleError(error, res)
   }
})

// Delete
/* router.delete('/delete', checkSession,  checkPermission(appFunctionId, 4), async (req, res) => {
   try {
      const { id } = req.query
      const deletedAccessory = await accessory.delete({
         where: { id: parseInt(id) }
      })
      res.json(deletedAccessory)
   } catch (error) {
      handleError(error, res)
   }
}) */

router.delete('/delete', checkSession, checkPermission(appFunctionId, 4), async (req, res) => {
   try {
      const { id } = req.query

      const accessoryToDelete = await accessory.findUnique({
         where: { id: parseInt(id) },
         include: { productImage: true }
      })

      if (accessoryToDelete?.productImage?.url) {
         deleteFileIfExists(accessoryToDelete.productImage.url)
         await productImage.deleteMany({ 
            where: { accessory: { id: parseInt(id) } } 
         })
      }

      const deletedAccessory = await accessory.delete({
         where: { id: parseInt(id) }
      })

      res.json(deletedAccessory)
   } catch (error) {
      handleError(error, res)
   }
})

module.exports = router