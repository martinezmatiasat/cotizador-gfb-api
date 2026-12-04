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

// Transporter SMTP configurado desde variables de entorno (.env)
const smtpConfigured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
const transporter = smtpConfigured
   ? nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587', 10),
        secure: process.env.SMTP_SECURE === 'true', // true solo para puerto 465
        auth: {
           user: process.env.SMTP_USER,
           pass: process.env.SMTP_PASS
        }
     })
   : null
const mailFrom = process.env.SMTP_FROM || process.env.SMTP_USER

// Get
router.get('/get-by-number', checkSession, checkPermission(appFunctionId, 1), async (req, res) => {
   try {
      const { quotationNumber } = req.query
      const fileData = await quotationFile.findUnique({
         where: { quotation_number: parseInt(quotationNumber) }
      })
      res.json(fileData)
   } catch (error) {
      handleError(error, res)
   }
})

// Post
router.post('/send', checkSession, checkPermission(appFunctionId, 1), upload.single('file'), async (req, res) => {
   try {
      const { quotationNumber, userFullName, userEmail, userPhone } = req.body
      const emailList = req.body.emails.split(', ')
      const file = req.file

      if (!smtpConfigured) {
         return res.status(500).json({ message: 'El servicio de correo no está configurado.' })
      }

      let emailText = `Adjuntamos la oferta solicitada.\nAnte cualquier duda puedes hablar con ${userFullName} telefónicamente al ${userPhone}, o bien escribirle un correo a ${userEmail}.\n\nEsperando que sea todo de su interés.\nQuedamos a la espera de sus noticias.\n\nSaluda Atte.\n\nDepartamento Comercial\nwww.grupofb.es\nGrupo FB Maquinaria S.A.\nTLF +34 963 597 199`

      const sentEmail = await transporter.sendMail({
         from: mailFrom,
         to: emailList,
         subject: `Cotización ${quotationNumber}`,
         text: emailText,
         attachments: [
            {
               filename: file.originalname,
               content: fs.readFileSync(file.path)
            }
         ]
      })

      if (sentEmail.rejected.length > 0) {
         throw new Error(`No se pudo enviar email a: ${sentEmail.rejected.join(', ')}`)
      }

      res.json(quotationNumber)
   } catch (error) {
      handleError(error, res)
   }
})

// Delete
router.delete('/delete', checkSession, checkPermission(appFunctionId, 4), async (req, res) => {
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