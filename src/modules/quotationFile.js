const { Router } = require('express')
const router = Router()

// Get
router.get('/get', (req, res) => {
   res.send('obtener archivos cotizaciones')
})

// Post
router.post('/create', async(req, res) => {
   res.send('crear archivos cotizaciones')
})

// Put
router.put('/update', (req, res) => {
   res.send('editar archivos cotizaciones')
})

// Delete
router.delete('/delete', (req, res) => {
   res.send('borrar archivos cotizaciones')
})

module.exports = router