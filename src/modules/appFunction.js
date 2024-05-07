const { Router } = require('express')
const router = Router()

// Get
router.get('/get', (req, res) => {
   res.send('obtener funciones de la app')
})

// Post
router.post('/create', async(req, res) => {
   res.send('crear funciones de la app')
})

// Put
router.put('/update', (req, res) => {
   res.send('editar funciones de la app')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar funciones de la app')
})

module.exports = router