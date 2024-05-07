const { Router } = require('express')
const router = Router()

// Get
router.get('/get', (req, res) => {
   res.send('obtener clientes')
})

// Post
router.post('/create', async(req, res) => {
   res.send('crear clientes')
})

// Put
router.put('/update', (req, res) => {
   res.send('editar clientes')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar clientes')
})

module.exports = router