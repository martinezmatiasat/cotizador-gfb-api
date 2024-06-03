const { Router }        = require('express')
const { PrismaClient }  = require('@prisma/client')
const router            = Router()
const prisma            = new PrismaClient()
const user              = prisma.user

// Get
router.get('/get', (req, res) => {
   res.send('obtener usuarios')
})

// Post
router.post('/create', async(req, res) => {
   //res.send('crear usuarios')
   const { name, surname, username, password, roleId } = req.fields
   const result = await user.create({
      data: {
         name, surname, username, password, roleId
      }
   })
   res.send(result)
})

// Put
router.put('/update', (req, res) => {
   res.send('editar usuarios')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar usuarios')
})

module.exports = router