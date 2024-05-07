const { Router } = require('express')
const router = Router()

// Get
router.get('/get', (req, res) => {
   res.send('obtener items de cotizaciones')
})

// Post
router.post('/create', async(req, res) => {
   res.send('crear items de cotizaciones')
})

// Put
router.put('/update', (req, res) => {
   res.send('editar items de cotizaciones')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar items de cotizaciones')
})

module.exports = router