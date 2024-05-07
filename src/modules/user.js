const { Router } = require('express')
const router = Router()

// Get
router.get('/get', (req, res) => {
   res.send('obtener usuarios')
})

// Post
router.post('/create', async(req, res) => {
   res.send('crear usuarios')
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