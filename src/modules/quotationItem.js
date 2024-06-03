const { Router }        = require('express')
const { PrismaClient }  = require('@prisma/client')
const router            = Router()
const prisma            = new PrismaClient()
const quotationItem     = prisma.quotationItem

// Get
router.get('/get', (req, res) => {
   res.send('obtener items de cotizaciones')
})

// Post
router.post('/create', async(req, res) => {
   //res.send('crear items de cotizaciones')
   const { model, visibleName, price, description } = req.fields
   const result = await quotationItem.create({
      data: {
         model, visibleName, price, description
      }
   })
   res.send(result)
})

// Put
router.put('/update', (req, res) => {
   res.send('editar items de cotizaciones')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar items de cotizaciones')
})

module.exports = router