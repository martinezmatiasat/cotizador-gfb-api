const { Router }        = require('express')
const { PrismaClient }  = require('@prisma/client')
const router            = Router()
const prisma            = new PrismaClient()
const programBrand      = prisma.programBrand

// Get
router.get('/get', (req, res) => {
   res.send('obtener marcas de programas')
})

// Post
router.post('/create', async(req, res) => {
   //res.send('crear marcas de programas')
   const { name } = req.fields
   const result = await programBrand.create({
      data: {
         name
      }
   })
   res.send(result)
})

// Put
router.put('/update', (req, res) => {
   res.send('editar marcas de programas')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar marcas de programas')
})

module.exports = router