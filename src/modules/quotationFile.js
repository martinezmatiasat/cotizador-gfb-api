const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const upload = require('../../multer-config')
const router = Router()
const { handleError } = require('../helpers')
const { checkSession, checkPermission } = require('../middlewares')
const prisma = new PrismaClient()
const quotationFile = prisma.quotationFile
const nodemailer = require('nodemailer')

// Get
router.get('/get-by-quotation-number', checkSession, checkPermission(1), async (req, res) => {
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

// Post
router.post('/create', checkSession, checkPermission(2), upload.single('file'), async (req, res) => {
   try {
      //const { quotationNumber } = req.body
      const quotationNumber = req.body.quotationNumber
      const emailList = req.body.emails.split(', ')
      const fileName = req.file.filename
      const file = req.file

      // Configurar el servicio de transporte de Nodemailer
      const transporter = nodemailer.createTransport({
         service: 'gmail', // O tu proveedor de servicios de correo electrónico
         auth: {
            user: 'martinezmatiasat@gmail.com',
            pass: 'ecmm azfx qgnz gtqx', // Contraseña de aplicación creada desde google
         },
      })

      // Crear las opciones del email
      const mailOptions = {
         from: 'martinezmatiasat@gmail.com',
         to: emailList,
         subject: 'Tu Cotización',
         text: 'Adjunto en este email encontrarás el PDF con tu cotización. Saludos',
         attachments: [
            {
               filename: fileName,
               path: file.path, // Ruta temporal donde se guarda el archivo
            },
         ],
      }

      // Enviar el email a todos los destinatarios
      const sentEmail = await transporter.sendMail(mailOptions)

      // Verificar si hubo correos rechazados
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

      res.json(savedQuotationFile)
   } catch (error) {
      handleError(error, res)
   }
})

// Delete
router.delete('/delete', checkSession, checkPermission(4), async (req, res) => {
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