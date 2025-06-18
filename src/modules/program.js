const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const { handleError, deleteFileIfExists, toNullableFloat, toNullableInt } = require('../helpers')
const { checkSession, checkPermission } = require('../middlewares')
const prisma = new PrismaClient()
const program = prisma.program
const productImage = prisma.productImage
const appFunctionId = 5

// Get
router.get('/get', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const programs = await program.findMany({
         include: { program_brand: true }
      })
      res.json(programs)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-id', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { id } = req.query
      const program = await prisma.program.findUnique({
         where: { id: parseInt(id) },
         include: { productImage: true }
      })
      res.json(program)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-name', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { name } = req.query
      const program = await prisma.program.findUnique({
         where: { name: name }
      })
      res.json(program)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/create', checkSession,  checkPermission(appFunctionId, 2), upload.single('file'), async (req, res) => {
   try {
      const { name, visibleName, price, stock, description, programBrandId } = req.body

      const savedProgram = await program.create({
         data: {
            name: name.toUpperCase().replace(/\s/g, ''),
            visible_name: visibleName,
            price: toNullableFloat(price),
            stock: toNullableInt(stock),
            description,
            program_brand_id: toNullableInt(programBrandId)
         }
      })

      // Guardar metadata de la imagen
      if (req.file) {
         await productImage.create({
            data: {
               name: req.file.originalname,
               url: `/uploads/${req.file.filename}`,
               program_id: savedProgram.id,
            }
         })
      }

      res.json(savedProgram)
   } catch (error) {
      handleError(error, res)
   }
})

// Patch
router.patch('/update', checkSession,  checkPermission(appFunctionId, 3), upload.single('file'), async (req, res) => {
   try {
      const { id } = req.query
      const { name, visibleName, price, stock, description, programBrandId } = req.body

      const updatedProgram = await program.update({
         where: { id: parseInt(id, 10) },
         data: {
            name: name.toUpperCase().replace(/\s/g, ''),
            visible_name: visibleName,
            price: toNullableFloat(price),
            stock: toNullableInt(stock),
            description,
            program_brand_id: toNullableInt(programBrandId)
         }
      })

      if (req.file) {
         // Borrar el archivo de la imagen tambien acá
         await productImage.deleteMany({
            where: {
               program_id: updatedProgram.id
            }
         })
         await productImage.create({
            data: {
               name: req.file.originalname,
               url: `/uploads/${req.file.filename}`,
               program_id: updatedProgram.id,
            }
         })
      }

      res.json(updatedProgram)
   } catch (error) {
      handleError(error, res)
   }
})

// Delete
/* router.delete('/delete', checkSession,  checkPermission(appFunctionId, 4), async (req, res) => {
   try {
      const { id } = req.query
      const deletedProgram = await program.delete({
         where: { id: parseInt(id) }
      })
      res.json(deletedProgram)
   } catch (error) {
      handleError(error, res)
   }
}) */

router.delete('/delete', checkSession, checkPermission(appFunctionId, 4), async (req, res) => {
   try {
      const { id } = req.query

      const programToDelete = await program.findUnique({
         where: { id: parseInt(id) },
         include: { productImage: true }
      })

      if (programToDelete?.productImage?.url) {
         deleteFileIfExists(programToDelete.productImage.url)
         await productImage.deleteMany({ 
            where: { program: { id: parseInt(id) } } 
         })
      }

      const deletedProgram = await program.delete({
         where: { id: parseInt(id) }
      })

      res.json(deletedProgram)
   } catch (error) {
      handleError(error, res)
   }
})

module.exports = router