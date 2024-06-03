const { Router }        = require('express')
const { PrismaClient }  = require('@prisma/client')
const router            = Router()
const prisma            = new PrismaClient()
const customer          = prisma.customer

// Get
router.get('/get', (req, res) => {
   res.send('obtener clientes')
})

// Post
router.post('/create', async(req, res) => {
   //res.send('crear clientes')
   const { name, surname, phone, email, municipality, province, company, other } = req.fields
   const result = await customer.create({
      data: {
         name, surname, phone, email, municipality, province, company, other
      }
   })
   res.send(result)
})

// Put
router.put('/update', (req, res) => {
   res.send('editar clientes')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar clientes')
})

module.exports = router