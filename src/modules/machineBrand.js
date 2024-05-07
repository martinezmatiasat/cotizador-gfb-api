const { Router } = require('express')
const router = Router()

// Get
router.get('/get', (req, res) => {
   res.send('obtener marcas de maquinas')
})

// Post
router.post('/create', async(req, res) => {
   res.send('crear marcas de maquinas')
})

// Put
router.put('/update', (req, res) => {
   res.send('editar marcas de maquinas')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar marcas de maquinas')
})

module.exports = router