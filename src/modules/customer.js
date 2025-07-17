const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const { handleError } = require('../helpers')
const { checkSession, checkPermission } = require('../middlewares')
const prisma = new PrismaClient()
const customer = prisma.customer
const appFunctionId = 1

// Get
router.get('/get', checkSession, checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const customers = await customer.findMany()
      const processedCustomers = customers.map(c => {
         const categories = []
         if (c.is_dsm) categories.push('DSM')
         if (c.is_ipm) categories.push('IPM')
         if (c.is_emb) categories.push('EMB')
         if (c.is_ism) categories.push('ISM')
         return {
            ...c,
            categories: categories.join(' ')
         }
      })
      res.json(processedCustomers)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-email', checkSession, checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { email } = req.query
      const customer = await prisma.customer.findUnique({
         where: { email: email }
      })
      res.json(customer)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-id', checkSession, checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { id } = req.query
      const customer = await prisma.customer.findUnique({
         where: { id: parseInt(id) },
         include: { user: true }
      })
      if (customer) {
         customer.userFullName = customer.user ? `${customer.user.name} ${customer.user.surname}`.trim() : ''
      }
      res.json(customer)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/create', checkSession, checkPermission(appFunctionId, 2), upload.none(), async (req, res) => {
   try {
      const { name, surname, phone, email, altEmail, town, province, company, isDsm, isEmb, isIpm, isIsm, other, userId } = req.body
      const savedCustomer = await customer.create({
         data: {
            name,
            surname,
            phone,
            email,
            alt_email: altEmail,
            town,
            province,
            company,
            is_dsm: isDsm == 'true' ? true : false,
            is_emb: isEmb == 'true' ? true : false,
            is_ipm: isIpm == 'true' ? true : false,
            is_ism: isIsm == 'true' ? true : false,
            other,
            user_id: parseInt(userId)
         }
      })
      res.json(savedCustomer)
   } catch (error) {
      handleError(error, res)
   }
})

// Patch
router.patch('/update', checkSession, checkPermission(appFunctionId, 3), upload.none(), async (req, res) => {
   try {
      const { id } = req.query
      const { name, surname, phone, email, altEmail, town, province, company, isDsm, isEmb, isIpm, isIsm, other } = req.body
      const updatedCustomer = await customer.update({
         where: { id: parseInt(id, 10) },
         data: {
            name,
            surname,
            phone,
            email,
            alt_email: altEmail,
            town,
            province,
            company,
            is_dsm: isDsm == 'true' ? true : false,
            is_emb: isEmb == 'true' ? true : false,
            is_ipm: isIpm == 'true' ? true : false,
            is_ism: isIsm == 'true' ? true : false,
            other
         }
      })
      res.json(updatedCustomer)
   } catch (error) {
      handleError(error, res)
   }
})

// Delete
router.delete('/delete', checkSession, checkPermission(appFunctionId, 4), async (req, res) => {
   try {
      const { id } = req.query
      const deletedCustomer = await customer.delete({
         where: { id: parseInt(id) }
      })
      res.json(deletedCustomer)
   } catch (error) {
      handleError(error, res)
   }
})

module.exports = router