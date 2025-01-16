const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const { handleError } = require('../helpers')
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

router.get('/get-by-brand', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { brandId } = req.query
      const machine = await prisma.machine.findFirst({
         where: { machine_brand_id: parseInt(brandId) }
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
            price: parseFloat(price),
            stock: parseInt(stock, 10),
            description,
            long_description: longDescription,
            machine_brand_id: parseInt(machineBrandId, 10),
            weight: parseFloat(weight),
            width: parseFloat(width),
            height: parseFloat(height),
            length: parseFloat(length),
            weight_box: parseFloat(weightBox),
            width_box: parseFloat(widthBox),
            height_box: parseFloat(heightBox),
            length_box: parseFloat(lengthBox)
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
            price: parseFloat(price),
            stock: parseInt(stock, 10),
            description,
            long_description: longDescription,
            machine_brand_id: parseInt(machineBrandId, 10),
            weight: parseFloat(weight),
            width: parseFloat(width),
            height: parseFloat(height),
            length: parseFloat(length),
            weight_box: parseFloat(weightBox),
            width_box: parseFloat(widthBox),
            height_box: parseFloat(heightBox),
            length_box: parseFloat(lengthBox)
         }
      })

      if (req.file) {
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
router.delete('/delete', checkSession,  checkPermission(appFunctionId, 4), async (req, res) => {
   try {
      const { id } = req.query
      const deletedMachine = await machine.delete({
         where: { id: parseInt(id) }
      })
      res.json(deletedMachine)
   } catch (error) {
      handleError(error, res)
   }
})

module.exports = router