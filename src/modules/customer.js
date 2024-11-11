const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const { handleError } = require('../helpers')
const { verifyToken } = require('../middlewares')
const prisma = new PrismaClient()
const customer = prisma.customer

// Get
router.get('/get', verifyToken, async (req, res) => {
   try {
      const customers = await customer.findMany()
      res.json(customers)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-email', verifyToken, async (req, res) => {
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

router.get('/get-by-id', async (req, res) => {
   try {
      const { id } = req.query
      const customer = await prisma.customer.findUnique({
         where: { id: parseInt(id) }
      })
      res.json(customer)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/create', upload.none(), async (req, res) => {
   try {
      const { name, surname, phone, email, altEmail, town, province, company, other } = req.body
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
            other
         }
      })
      res.json(savedCustomer)
   } catch (error) {
      handleError(error, res)
   }
})

// Patch
router.patch('/update/:id', upload.none(), async (req, res) => {
   try {
      const { id } = req.params
      const { name, surname, phone, email, altEmail, town, province, company, other } = req.body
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
            other
         }
      })
      res.json(updatedCustomer)
   } catch (error) {
      handleError(error, res)
   }
})

// Delete
router.delete('/delete', async (req, res) => {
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