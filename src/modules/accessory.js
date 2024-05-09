const { Router }        = require('express')
const { PrismaClient }  = require('@prisma/client')
const router            = Router()
const prisma            = new PrismaClient()
const accessory         = prisma.accessory

// Get
router.get('/get', (req, res) => {
   res.send('obtener accesorios')
})

// Post
router.post('/create', async(req, res) => {
   const { name, visibleName, price, description } = req.fields
   const result = await accessory.create({
      data: {
         name,
         visibleName,
         price,
         description
      }
   })
   res.send(result)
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