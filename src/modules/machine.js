const { Router } = require('express')
const router = Router()

// Get
router.get('/get', (req, res) => {
   res.send('obtener maquinas')
})

// Post
router.post('/create', async(req, res) => {
   res.send('crear maquinas')
})

// Put
router.put('/update', (req, res) => {
   res.send('editar maquinas')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar maquinas')
})

module.exports = router