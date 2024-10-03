const { Prisma } = require('@prisma/client')

const handleError = (error, res) => {
   if (error instanceof Prisma.PrismaClientKnownRequestError) {
      return res.status(400).json({ message: 'Error de base de datos', error: error.message })
   } else {
      return res.status(500).json({ message: 'Error del servidor', error: error.message })
   }
}

module.exports = { handleError }
