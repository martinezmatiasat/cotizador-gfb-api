const { Router }        = require('express')
const { PrismaClient }  = require('@prisma/client')
const router            = Router()
const prisma            = new PrismaClient()
const permission        = prisma.permission

// Get
router.get('/get', (req, res) => {
   res.send('obtener permisos')
})

// Post
router.post('/create', async(req, res) => {
   //res.send('crear permisos')
   const { level, roleId, appFunctionId } = req.fields
   const result = await permission.create({
      data: {
         level, roleId, appFunctionId
      }
   })
   res.send(result)
})

// Put
router.put('/update', (req, res) => {
   res.send('editar permisos')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar permisos')
})

module.exports = router