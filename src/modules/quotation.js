const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const router = Router()
const { handleError } = require('../helpers')
const prisma = new PrismaClient()
const quotation = prisma.quotation

// Get
router.get('/get', async (req, res) => {
   try {
      const quotations = await quotation.findMany()
      res.json(quotations)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/create', async (req, res) => {
   try {
      const { number, installPrice, trainingPrice, customerId } = req.body
      const createdQuotation = await quotation.create({
         data: {
            number, installPrice, trainingPrice, customerId
         }
      })
      res.json(createdQuotation)
   } catch (error) {
      handleError(error, res)
   }
})

// Put
router.put('/update', (req, res) => {
   res.send('editar cotizaciones')
})

// Delete
router.delete('/delete', async (req, res) => {
   try {
      const { id } = req.query
      const deletedQuotation = await quotation.delete({
         where: { id: parseInt(id) }
      })
      res.json(deletedQuotation)
   } catch (error) {
      handleError(error, res)
   }
})

module.exports = router