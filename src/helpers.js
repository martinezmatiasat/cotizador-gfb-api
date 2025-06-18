const { Prisma } = require('@prisma/client')
const fs = require('fs')
const path = require('path')

const handleError = (error, res) => {
   if (error instanceof Prisma.PrismaClientKnownRequestError) {
      return res.status(400).json({ message: 'Error de base de datos', error: error.message })
   } else {
      return res.status(500).json({ message: 'Error del servidor', error: error.message })
   }
}

const deleteFileIfExists = (filePath) => {
   const fullPath = path.join(__dirname, filePath)
   if (!fs.existsSync(fullPath)) {
      throw new Error('No se econtró el archivo a eliminar')
   }
   fs.unlinkSync(fullPath)
}

const toNullableFloat = (value) => {
   if (value === null || value === undefined || value === '') {
      return null
   }
   if (typeof value === 'string') {
      value = value.replace(',', '.').replace(/[^\d.-]/g, '')
   }
   const number = parseFloat(value)
   return isNaN(number) ? null : number
}
   
const toNullableInt = (value) => {
   if (value === null || value === undefined || value === '') {
      return null
   }
   if (typeof value === 'string') {
      value = value.replace(',', '.').replace(/[^\d.-]/g, '')
   }
   const number = parseFloat(value)
   return isNaN(number) ? null : Math.floor(number)
}

const formatDecimal = val => val != null ? val.toFixed(2).replace('.', ',') : null

module.exports = { handleError, deleteFileIfExists, toNullableFloat, toNullableInt, formatDecimal }