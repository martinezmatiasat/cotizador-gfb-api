const { Router } = require('express')
const router = Router()

// Get
router.get('/get', (req, res) => {
   res.send('obtener marcas de programas')
})

// Post
router.post('/create', async(req, res) => {
   res.send('crear marcas de programas')
})

// Put
router.put('/update', (req, res) => {
   res.send('editar marcas de programas')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar marcas de programas')
})

module.exports = router