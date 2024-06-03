const { Router }        = require('express')
const { PrismaClient }  = require('@prisma/client')
const router            = Router()
const prisma            = new PrismaClient()
const machine           = prisma.machine

// Get
router.get('/get', (req, res) => {
   res.send('obtener maquinas')
})

// Post
router.post('/create', async(req, res) => {
   //res.send('crear maquinas')
   const { model, visibleName, price, description, machineBrandId, weight, width, height,
      length, weightBox, widthBox, heightBox, lengthBox } = req.fields

   const result = await machine.create({
      data: {
         model, visibleName, price, description, machineBrandId, weight, width, height,
         length, weightBox, widthBox, heightBox, lengthBox
      }
   })

   res.send(result)
})

// Put
router.put('/update', (req, res) => {
   res.send('editar maquinas')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar maquinas')
})

module.exports = router