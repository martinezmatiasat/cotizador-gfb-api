const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const { handleError } = require('../helpers')
const { checkSession, checkPermission } = require('../middlewares')
const prisma = new PrismaClient()
const quotationFile = prisma.quotationFile
const nodemailer = require('nodemailer')
const appFunctionId = 6

// Get
router.get('/get-by-quotation-number', checkSession,  checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { quotationNumber } = req.query
      const quotationFile = await prisma.quotationFile.findUnique({
         where: { quotation_number: quotationNumber }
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
      const prefix = currentDateFormatted; 
      const prefixAsNumber = parseInt(prefix, 10); 

      // Calcular el rango 
      const lowerBound = prefixAsNumber * 100; 
      const upperBound = (prefixAsNumber + 1) * 100 - 1; 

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
      });

      // Devolver el último número de cotización o un valor por defecto 
      const lastQuotationNumber = results.length > 0 ? results[0].number : lowerBound

      res.json(lastQuotationNumber)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/send', checkSession,  checkPermission(appFunctionId, 1), upload.single('file'), async (req, res) => {
   try {
      const quotationNumber = req.body.quotationNumber
      //const emailList = req.body.emails.split(', ')
      const emailList = req.body.email
      const file = req.file

      // Configurar el servicio de transporte de Nodemailer
      const transporter = nodemailer.createTransport({
         service: 'gmail', // O tu proveedor de servicios de correo electrónico
         auth: {
            user: 'martinezmatiasat@gmail.com',
            pass: 'ecmm azfx qgnz gtqx', // Contraseña de aplicación creada desde google
         }
      })

      // Opciones del correo
      const mailOptions = {
         from: 'grupofb@mail.com',
         to: emailList,
         subject: `Cotización ${quotationNumber}`,
         text: 'Adjunto encontrarás la cotización solicitada.',
         attachments: [
            {
               filename: file.originalname,
               content: file.buffer
            }
         ]
      }

      // Enviar el email a todos los destinatarios
      const sentEmail = await transporter.sendMail(mailOptions)

      /* // Verificar si hubo correos rechazados
      if (sentEmail.rejected.length > 0) {
         throw new Error(`Couldn't deliver email to: ${sentEmail.rejected.join(', ')}`)
      }

      const savedQuotationFile = await quotationFile.create({
         data: {
            name: fileName,
            url: `/uploads/${fileName}`,
            quotation_number: quotationNumber
         }
      })

      res.json(savedQuotationFile) */

      res.status(200).json({ ...sentEmail })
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