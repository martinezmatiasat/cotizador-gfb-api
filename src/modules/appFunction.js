const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const router = Router()
const { handleError } = require('../helpers')
const { checkSession } = require('../middlewares')
const prisma = new PrismaClient()
const appFunction = prisma.appFunction

// Get
router.get('/get', (req, res) => {
   res.send('obtener funciones de la app')
})

// Post
router.post('/create', checkSession, async (req, res) => {
   try {
      const { name, permission } = req.fields
      const result = await appFunction.create({
         data: {
            name, permission
         }
      })
      res.send(result)
   } catch (error) {
      handleError(error, res)
   }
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