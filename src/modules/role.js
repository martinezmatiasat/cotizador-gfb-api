const { Router }        = require('express')
const { PrismaClient }  = require('@prisma/client')
const router            = Router()
const prisma            = new PrismaClient()
const role              = prisma.role

// Get
router.get('/get', (req, res) => {
   res.send('obtener roles')
})

// Post
router.post('/create', async(req, res) => {
   //res.send('crear roles')
   const { name } = req.fields
   const result = await role.create({
      data: {
         name
      }
   })
   res.send(result)
})

// Put
router.put('/update', (req, res) => {
   res.send('editar roles')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar roles')
})

module.exports = router