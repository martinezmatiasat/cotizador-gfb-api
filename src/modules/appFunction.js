const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const router = Router()
const prisma = new PrismaClient()
const appFunction = prisma.appFunction

// Get
router.get('/get', (req, res) => {
   res.send('obtener funciones de la app')
})

// Post
router.post('/create', async(req, res) => {
   const { name, permission } = req.fields
   const result = await appFunction.create({
      data: {
         name,
         permission
      }
   })
   res.send(result)
   //res.send('crear funciones de la app')
})

// Put
router.put('/update', (req, res) => {
   res.send('editar funciones de la app')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar funciones de la app')
})

module.exports = router