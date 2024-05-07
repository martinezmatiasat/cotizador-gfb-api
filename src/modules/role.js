const { Router } = require('express')
const router = Router()

// Get
router.get('/get', (req, res) => {
   res.send('obtener roles')
})

// Post
router.post('/create', async(req, res) => {
   res.send('crear roles')
})

// Put
router.put('/update', (req, res) => {
   res.send('editar roles')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar roles')
})

module.exports = router