const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const router = Router()
const prisma = new PrismaClient()
const machineBrand = prisma.machineBrand

// Get
router.get('/get', async (req, res) => {
   try {
      const machineBrands = await machineBrand.findMany()
      console.log(machineBrands)
      res.send(machineBrands)
   } catch (error) {
      res.status(500).json({ error: 'Error al obtener las marcas de máquinas' })
   }
})

// Post
router.post('/create', async(req, res) => {
   const { name } = req.fields
   const result = await machineBrand.create({
      data: {
         name
      }
   })
   res.send(result)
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