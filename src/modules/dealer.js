const { Router }        = require('express')
const { PrismaClient }  = require('@prisma/client')
const upload            = require('../../multer-config')
const router            = Router()
const { handleError }   = require('../helpers')
const prisma            = new PrismaClient()
const dealer            = prisma.dealer

// Get
router.get('/get', async(req, res) => {
   try {
      const dealers = await dealer.findMany()
      res.json(dealers)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-email', async (req, res) => {
   try {
      const { email } = req.query
      const dealer = await prisma.dealer.findUnique({
         where: { email: email }
      })
      res.json(dealer)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-id', async (req, res) => {
   try {
      const { id } = req.query
      const dealer = await prisma.dealer.findUnique({
         where: { id: parseInt(id) }
      })
      res.json(dealer)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/create', upload.none(), async(req, res) => {
   try {
      const { name, surname, phone, email, town, province, company, other } = req.body
      const savedDealer = await dealer.create({
         data: {
            name,
            surname,
            phone,
            email,
            town,
            province,
            company,
            other
         }
      })
      res.json(savedDealer)
   } catch (error) {
      handleError(error, res)
   }
})

// Patch
router.patch('/update/:id', upload.none(), async (req, res) => {
   try {
      const { id } = req.params
      const { name, surname, phone, email, town, province, company, other } = req.body
      const updatedDealer = await dealer.update({
         where: { id: parseInt(id, 10) },
         data: {
            name,
            surname,
            phone,
            email,
            town,
            province,
            company,
            other
         }
      })
      res.json(updatedDealer)
   } catch (error) {
      handleError(error, res)
   }
})

// Delete
router.delete('/delete', async (req, res) => {
   try {
      const { id } = req.query
      const deletedDealer = await dealer.delete({
         where: { id: parseInt(id) }
      })
      res.json(deletedDealer)
   } catch (error) {
      handleError(error, res)
   }
})

module.exports = router