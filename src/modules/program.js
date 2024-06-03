const { Router }        = require('express')
const { PrismaClient }  = require('@prisma/client')
const router            = Router()
const prisma            = new PrismaClient()
const program           = prisma.program

// Get
router.get('/get', (req, res) => {
   res.send('obtener programas')
})

// Post
router.post('/create', async(req, res) => {
   //res.send('crear programas')
   const { model, visibleName, price, description } = req.fields
   const result = await program.create({
      data: {
         model, visibleName, price, description
      }
   })
   res.send(result)
})

// Put
router.put('/update', (req, res) => {
   res.send('editar programas')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar programas')
})

module.exports = router