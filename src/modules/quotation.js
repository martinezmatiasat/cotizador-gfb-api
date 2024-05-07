const { Router } = require('express')
const router = Router()

// Get
router.get('/get', (req, res) => {
   res.send('obtener cotizaciones')
})

// Post
router.post('/create', async(req, res) => {
   res.send('crear cotizaciones')
})

// Put
router.put('/update', (req, res) => {
   res.send('editar cotizaciones')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar cotizaciones')
})

module.exports = router