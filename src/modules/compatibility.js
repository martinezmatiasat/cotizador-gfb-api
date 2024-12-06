const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const router = Router()
const { handleError } = require('../helpers')
const { checkSession, checkPermission } = require('../middlewares')
const prisma = new PrismaClient()
const compatibility = prisma.compatibility

// Get
router.get('/get', checkSession, checkPermission(1), async (req, res) => {
   res.send('obtener compatibilidades')
})

// Post
router.post('/create', checkSession, checkPermission(2), async (req, res) => {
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
router.put('/update', checkSession, checkPermission(3), async (req, res) => {
   res.send('editar compatibilidades')
})

// Delete
router.delete('/delete', checkSession, checkPermission(4), async (req, res) => {
   res.send('borrar compatibilidades')
})

module.exports = router