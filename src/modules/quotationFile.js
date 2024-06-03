const { Router }        = require('express')
const { PrismaClient }  = require('@prisma/client')
const router            = Router()
const prisma            = new PrismaClient()
const quotationFile     = prisma.quotationFile

// Get
router.get('/get', (req, res) => {
   res.send('obtener archivos cotizaciones')
})

// Post
router.post('/create', async(req, res) => {
   //res.send('crear archivos cotizaciones')
   const { name, quotationNumber } = req.fields
   const file = req.file // Averiguar bien como se guarda el archivo
   const result = await quotationFile.create({
      data: {
         name, quotationNumber
      }
   })
   res.send(result)
})

// Put
router.put('/update', (req, res) => {
   res.send('editar archivos cotizaciones')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar archivos cotizaciones')
})

module.exports = router