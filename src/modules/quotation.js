const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const { handleError } = require('../helpers')
const { checkSession, checkPermission } = require('../middlewares')
const prisma = new PrismaClient()
const quotation = prisma.quotation
const appFunctionId = 6

// Get
router.get('/get', checkSession, checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const quotations = await quotation.findMany({
         include: {
            customer: true,
            dealer: true,
            user: true
         }
      })
      const processedQuotations = quotations.map(q => ({
         ...q,
         customerFullName: q.customer ? `${q.customer.name} ${q.customer.surname}`.trim() : null,
         dealerFullName: q.dealer ? `${q.dealer.name} ${q.dealer.surname}`.trim() : null,
         userFullName: q.user ? `${q.user.name} ${q.user.surname}`.trim() : null,
         customerEmails: q.alt_email ? `${q.email}, ${q.alt_email}` : q.email
      }))
      res.json(processedQuotations)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-user', checkSession, checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { userId } = req.query
      const quotations = await quotation.findMany({
         where: {
            user_id: parseInt(userId)
         },
         include: {
            customer: true,
            dealer: true,
            user: true
         }
      })
      const processedQuotations = quotations.map(q => ({
         ...q,
         customerFullName: q.customer ? `${q.customer.name} ${q.customer.surname}`.trim() : null,
         dealerFullName: q.dealer ? `${q.dealer.name} ${q.dealer.surname}`.trim() : null,
         userFullName: q.user ? `${q.user.name} ${q.user.surname}`.trim() : null,
         customerEmails: q.alt_email ? `${q.email}, ${q.alt_email}` : q.email
      }))
      res.json(processedQuotations)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/create', checkSession, checkPermission(appFunctionId, 2), upload.none(), async (req, res) => {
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

// Patch
router.patch('/update', checkSession,  checkPermission(appFunctionId, 3), upload.none(), async (req, res) => {
   try {
      const { id } = req.query
      const updatedQuotation = await quotation.update({
         where: {
            id: Number(id)
         },
         data: {
            sold: true
         }
      })
      res.json(updatedQuotation)
   } catch (error) {
      handleError(error, res)
   }
})

// Delete
router.delete('/delete', checkSession, checkPermission(appFunctionId, 4), async (req, res) => {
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