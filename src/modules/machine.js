const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const { handleError, deleteFileIfExists, toNullableFloat, toNullableInt } = require('../helpers')
const { checkSession, checkPermission } = require('../middlewares')
const prisma = new PrismaClient()
const machine = prisma.machine
const productImage = prisma.productImage
const appFunctionId = 3

// Get
router.get('/get', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const machines = await machine.findMany({
         include: { machine_brand: true }
      })
      res.json(machines)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-id', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { id } = req.query
      const machine = await prisma.machine.findUnique({
         where: { id: parseInt(id) },
         include: {
            machine_brand: true,
            productImage: true
         }
      })
      res.json(machine)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-model', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { model } = req.query
      const machine = await prisma.machine.findUnique({
         where: { model: model }
      })
      res.json(machine)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/create', checkSession,  checkPermission(appFunctionId, 2), upload.single('file'), async (req, res) => {
   try {
      const { model, visibleName, description, longDescription, price, stock, machineBrandId, weight,
         width, height, length, weightBox, widthBox, heightBox, lengthBox } = req.body

      const savedMachine = await machine.create({
         data: {
            model: model.toUpperCase().replace(/\s/g, ''),
            visible_name: visibleName,
            price: toNullableFloat(price),
            stock: toNullableInt(stock),
            description,
            long_description: longDescription,
            machine_brand_id: toNullableInt(machineBrandId),
            weight: toNullableFloat(weight),
            width: toNullableFloat(width),
            height: toNullableFloat(height),
            length: toNullableFloat(length),
            weight_box: toNullableFloat(weightBox),
            width_box: toNullableFloat(widthBox),
            height_box: toNullableFloat(heightBox),
            length_box: toNullableFloat(lengthBox)
         }
      })

      // Guardar metadata de la imagen
      if (req.file) {
         await productImage.create({
            data: {
               name: req.file.originalname,
               url: `/uploads/${req.file.filename}`,
               machine_id: savedMachine.id,
            }
         })
      }

      res.json(savedMachine)
   } catch (error) {
      handleError(error, res)
   }
})

// Patch
router.patch('/update', checkSession,  checkPermission(appFunctionId, 3), upload.single('file'), async (req, res) => {
   try {
      const { id } = req.query
      const { model, visibleName, description, longDescription, price, stock, machineBrandId, weight,
         width, height, length, weightBox, widthBox, heightBox, lengthBox } = req.body

      const updatedMachine = await machine.update({
         where: { id: parseInt(id, 10) },
         data: {
            model: model.toUpperCase().replace(/\s/g, ''),
            visible_name: visibleName,
            price: toNullableFloat(price),
            stock: toNullableInt(stock),
            description,
            long_description: longDescription,
            machine_brand_id: toNullableInt(machineBrandId),
            weight: toNullableFloat(weight),
            width: toNullableFloat(width),
            height: toNullableFloat(height),
            length: toNullableFloat(length),
            weight_box: toNullableFloat(weightBox),
            width_box: toNullableFloat(widthBox),
            height_box: toNullableFloat(heightBox),
            length_box: toNullableFloat(lengthBox)
         }
      })

      if (req.file) {
         // Borrar el archivo de la imagen tambien acá
         await productImage.deleteMany({
            where: {
               machine_id: updatedMachine.id
            }
         })
         await productImage.create({
            data: {
               name: req.file.originalname,
               url: `/uploads/${req.file.filename}`,
               machine_id: updatedMachine.id,
            }
         })
      }

      res.json(updatedMachine)
   } catch (error) {
      handleError(error, res)
   }
})

// Delete
/* router.delete('/delete', checkSession,  checkPermission(appFunctionId, 4), async (req, res) => {
   try {
      const { id } = req.query
      const deletedMachine = await machine.delete({
         where: { id: parseInt(id) }
      })
      res.json(deletedMachine)
   } catch (error) {
      handleError(error, res)
   }
}) */

router.delete('/delete', checkSession, checkPermission(appFunctionId, 4), async (req, res) => {
   try {
      const { id } = req.query

      const machineToDelete = await machine.findUnique({
         where: { id: parseInt(id) },
         include: { productImage: true }
      })

      if (machineToDelete?.productImage?.url) {
         deleteFileIfExists(machineToDelete.productImage.url)
         await productImage.deleteMany({ 
            where: { machine: { id: parseInt(id) } } 
         })
      }

      const deletedMachine = await machine.delete({
         where: { id: parseInt(id) }
      })

      res.json(deletedMachine)
   } catch (error) {
      handleError(error, res)
   }
})

module.exports = router