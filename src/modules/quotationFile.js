const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const { handleError } = require('../helpers')
const { checkSession, checkPermission } = require('../middlewares')
const prisma = new PrismaClient()
const quotationFile = prisma.quotationFile
const nodemailer = require('nodemailer')
const fs = require('fs')
const appFunctionId = 6

// Get
router.get('/get-by-number', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { quotationNumber } = req.query
      const quotationFile = await prisma.quotationFile.findUnique({
         where: { quotation_number: parseInt(quotationNumber) }
      })
      res.json(quotationFile)
   } catch (error) {
      handleError(error, res)
   }
})

// Devuelve el ultimo nro de cotizacion de esa fecha, 
router.get('/get-by-date', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { currentDateFormatted } = req.query
      const prefix = currentDateFormatted
      const prefixAsNumber = parseInt(prefix, 10)

      // Calcular el rango 
      const lowerBound = prefixAsNumber * 100
      const upperBound = (prefixAsNumber + 1) * 100 - 1

      // Utilizar el rango en una consulta de Prisma 
      const results = await prisma.quotationFile.findMany({ 
         where: { 
            quotation_number: { 
               gte: lowerBound, // mayor o igual al límite inferior 
               lte: upperBound // menor o igual al límite superior 
            } 
         }, 
         orderBy: { 
            quotation_number: 'desc' 
         } 
      })

      // Devolver el último número de cotización o un valor por defecto 
      const lastQuotationNumber = results.length > 0 ? results[0].quotation_number : lowerBound
      
      res.json(lastQuotationNumber)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/send', checkSession,  checkPermission(appFunctionId, 1), upload.single('file'), async (req, res) => {
   try {
      const quotationNumber = req.body.quotationNumber
      const emailList = req.body.emails.split(', ')
      const file = req.file

      // Configurar el servicio de transporte de Nodemailer
      const transporter = nodemailer.createTransport({
         service: 'gmail', // O tu proveedor de servicios de correo electrónico
         auth: {
            user: 'martinezmatiasat@gmail.com',
            pass: 'ecmm azfx qgnz gtqx', // Contraseña de aplicación creada desde google
         }
      })

      const mailOptions = {
         from: 'grupofb@mail.com',
         to: emailList,
         subject: `Cotización ${quotationNumber}`,
         text: `Adjuntamos la cotización solicitada. Saludos.\n\nGrupo FB`,
         attachments: [
            {
               filename: file.originalname,
               content: fs.readFileSync(file.path)
            }
         ]
      }

      const sentEmail = await transporter.sendMail(mailOptions)

      if (sentEmail.rejected.length > 0) {
         throw new Error(`No se pudo enviar email a: ${sentEmail.rejected.join(', ')}`)
      }

      const savedQuotationFile = await quotationFile.create({
         data: {
            name: file.originalname,
            url: `/uploads/${file.filename}`,
            quotation_number: parseInt(quotationNumber)
         }
      })

      res.json(savedQuotationFile)
   } catch (error) {
      handleError(error, res)
   }
})

// Delete
router.delete('/delete', checkSession,  checkPermission(appFunctionId, 4), async (req, res) => {
   try {
      const { id } = req.query
      const deletedQuotationFile = await quotationFile.delete({
         where: { id: parseInt(id) }
      })
      res.json(deletedQuotationFile)
   } catch (error) {
      handleError(error, res)
   }
})

module.exports = router