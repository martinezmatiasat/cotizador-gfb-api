const { Router } = require('express')
const router = Router()

// Get
router.get('/get', (req, res) => {
   res.send('obtener permisos')
})

// Post
router.post('/create', async(req, res) => {
   res.send('crear permisos')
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