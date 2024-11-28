const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const router = Router()
const { handleError } = require('../helpers')
const { checkSession } = require('../middlewares')
const prisma = new PrismaClient()
const compatibility = prisma.compatibility

// Get
router.get('/get', (req, res) => {
   res.send('obtener compatibilidades')
})

// Post
router.post('/create', checkSession, async (req, res) => {
   try {
      const { machineId, accessoryId } = req.fields
      const result = await compatibility.create({
         data: {
            machineId, accessoryId
         }
      })
      res.send(result)
   } catch (error) {
      handleError(error, res)
   }
})

// Put
router.put('/update', (req, res) => {
   res.send('editar compatibilidades')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar compatibilidades')
})

module.exports = router