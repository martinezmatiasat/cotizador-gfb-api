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

module.exports = router