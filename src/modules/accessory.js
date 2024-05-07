const { Router } = require('express')
const router = Router()

// Get
router.get('/get', (req, res) => {
   res.send('obtener accesorios')
})

// Post
router.post('/create', async(req, res) => {
   /* const { title, content } = req.body
   const result = await prisma.post.create({
      data: {
         name
      }
   })
   res.json(result) */
   res.send('crear accesorios')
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