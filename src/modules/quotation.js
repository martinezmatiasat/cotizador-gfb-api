const { Router }        = require('express')
const { PrismaClient }  = require('@prisma/client')
const router            = Router()
const prisma            = new PrismaClient()
const quotation         = prisma.quotation

// Get
router.get('/get', (req, res) => {
   res.send('obtener cotizaciones')
})

// Post
router.post('/create', async(req, res) => {
   //res.send('crear cotizaciones')
   const { number, installPrice, trainingPrice, customerId } = req.fields
   const result = await quotation.create({
      data: {
         number, installPrice, trainingPrice, customerId
      }
   })
   res.send(result)
})

// Put
router.put('/update', (req, res) => {
   res.send('editar cotizaciones')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar cotizaciones')
})

module.exports = router