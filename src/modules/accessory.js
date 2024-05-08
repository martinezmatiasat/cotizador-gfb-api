const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const router = Router()
const prisma = new PrismaClient()

// Get
router.get('/get', (req, res) => {
   res.send('obtener accesorios')
})

// Post
router.post('/create', async(req, res) => {
   const params = req.fields
   /* const { name, visibleName, price, description } = req.body
   const result = await prisma.post.create({
      data: {
         name,
         visibleName,
         price,
         description
      }
   })
   res.json(result) */
   res.send(params)
   //res.send('crear accesorios')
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