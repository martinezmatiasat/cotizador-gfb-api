const { Router } = require('express')
const router = Router()

// Get
router.get('/get', (req, res) => {
   res.send('obtener programas')
})

// Post
router.post('/create', async(req, res) => {
   res.send('crear programas')
})

// Put
router.put('/update', (req, res) => {
   res.send('editar programas')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar programas')
})

module.exports = router