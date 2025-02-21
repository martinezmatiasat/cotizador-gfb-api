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
router.get('/get-by-number', checkSession, checkPermission(appFunctionId, 1), async (req, res) => {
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
router.get('/get-by-date', checkSession, checkPermission(appFunctionId, 1), async (req, res) => {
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
router.post('/send', checkSession, checkPermission(appFunctionId, 1), upload.single('file'), async (req, res) => {
   try {
      const quotationNumber = req.body.quotationNumber
      const emailList = req.body.emails.split(', ')
      const file = req.file
      const userFullName = req.body.userFullName
      const userEmail = req.body.userEmail
      const userPhone = req.body.userPhone

      const savedQuotationFile = await quotationFile.create({
         data: {
            name: file.originalname,
            url: `/uploads/${file.filename}`,
            quotation_number: parseInt(quotationNumber)
         }
      })

      let emailText = `Adjuntamos la oferta solicitada.\nAnte cualquier duda puedes hablar con ${userFullName} telefónicamente al ${userPhone}, o bien escribirle un correo a ${userEmail}.\n\nEsperando que sea todo de su interés.\nQuedamos a la espera de sus noticias.\n\nSaluda Atte.\n\nDepartamento Comercial\nMvl: +34 682753010 (MOVIL COMERCIAL).\nwww.grupofb.es\nGrupo FB Maquinaria S.A.\nTLF +34 963 597 199`

      const transporter = nodemailer.createTransport({
         host: 'smtp.office365.com',
         port: 587,
         secure: false, // Cambiar a true solo si se usa el puerto 465
         auth: {
            user: 'ofertas@brotherie.es',
            pass: '2028Maquinaria#' // Contraseña o contraseña de aplicación
         }
      })

      const sentEmail = await transporter.sendMail({
         from: 'ofertas@brotherie.es',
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

      res.json(savedQuotationFile)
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