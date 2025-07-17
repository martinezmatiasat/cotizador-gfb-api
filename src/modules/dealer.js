const { Router }        = require('express')
const { PrismaClient }  = require('@prisma/client')
const upload            = require('../../multer-config')
const router            = Router()
const { handleError }   = require('../helpers')
const { checkSession, checkPermission }  = require('../middlewares')
const prisma            = new PrismaClient()
const dealer            = prisma.dealer
const appFunctionId = 2

// Get
router.get('/get', checkSession, checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const dealers = await dealer.findMany()
      const processedDealers = dealers.map(d => {
         const categories = []
         if (d.is_dsm) categories.push('DSM')
         if (d.is_ipm) categories.push('IPM')
         if (d.is_emb) categories.push('EMB')
         if (d.is_ism) categories.push('ISM')
         return {
            ...d,
            categories: categories.join(' ')
         }
      })
      res.json(processedDealers)
   } catch (error) {
      handleError(error, res)
   }
})

router.get('/get-by-email', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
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

router.get('/get-by-id', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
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
router.post('/create', checkSession,  checkPermission(appFunctionId, 2), upload.none(), async(req, res) => {
   try {
      const { name, surname, phone, email, town, province, company, isDsm, isEmb, isIpm, isIsm, other } = req.body
      const savedDealer = await dealer.create({
         data: {
            name,
            surname,
            phone,
            email,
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
      res.json(savedDealer)
   } catch (error) {
      handleError(error, res)
   }
})

// Patch
router.patch('/update', checkSession,  checkPermission(appFunctionId, 3), upload.none(), async (req, res) => {
   try {
      const { id } = req.query
      const { name, surname, phone, email, town, province, company, isDsm, isEmb, isIpm, isIsm, other } = req.body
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
            is_dsm: isDsm == 'true' ? true : false,
            is_emb: isEmb == 'true' ? true : false,
            is_ipm: isIpm == 'true' ? true : false,
            is_ism: isIsm == 'true' ? true : false,
            other
         }
      })
      res.json(updatedDealer)
   } catch (error) {
      handleError(error, res)
   }
})

// Delete
router.delete('/delete', checkSession,  checkPermission(appFunctionId, 4), async (req, res) => {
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