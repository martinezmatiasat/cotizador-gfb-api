const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const router = Router()
const { handleError } = require('../helpers')
const { checkSession, checkPermission } = require('../middlewares')
const upload = require('../../multer-config')
const nodemailer = require('nodemailer')
const prisma = new PrismaClient()
const quotation = prisma.quotation
const appFunctionId = 6

// Get
router.get('/get', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const quotations = await quotation.findMany({
         include: { 
            customer: true,
            dealer: true
         }
      })
      res.json(quotations)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-user', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { userId } = req.query
      const quotations = await quotation.findMany({
         where: {
            user_id: parseInt(userId)
         },
         include: { 
            customer: true,
            dealer: true
         }
      })
      res.json(quotations)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/create', checkSession,  checkPermission(appFunctionId, 2), async (req, res) => {
   try {
      const { quotationNumber, customerId, dealerId, userId, email, altEmail } = req.body
      const createdQuotation = await quotation.create({
         data: {
            number: parseInt(quotationNumber),
            customer_id: parseInt(customerId),
            dealer_id: parseInt(dealerId),
            user_id: parseInt(userId),
            email,
            alt_email: altEmail
         }
      })
      res.json(createdQuotation)
   } catch (error) {
      handleError(error, res)
   }
})

// Delete
router.delete('/delete', checkSession,  checkPermission(appFunctionId, 4), async (req, res) => {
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