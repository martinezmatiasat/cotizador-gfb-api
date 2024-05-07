const { Router } = require('express')
const router = Router()

// Get
router.get('/get', (req, res) => {
   res.send('obtener compatibilidades')
})

// Post
router.post('/create', async(req, res) => {
   res.send('crear compatibilidades')
})

// Put
router.put('/update', (req, res) => {
   res.send('editar compatibilidades')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar compatibilidades')
})

module.exports = router