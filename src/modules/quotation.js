const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const router = Router()
const { handleError } = require('../helpers')
const { checkSession, checkPermission } = require('../middlewares')
const prisma = new PrismaClient()
const quotation = prisma.quotation

// Get
router.get('/get', checkSession, checkPermission(1), async (req, res) => {
   try {
      const quotations = await quotation.findMany()
      res.json(quotations)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/create', checkSession, checkPermission(2), async (req, res) => {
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

// Delete
router.delete('/delete', checkSession, checkPermission(4), async (req, res) => {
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