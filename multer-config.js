// multerConfig.js
const multer = require('multer')

// Configurar almacenamiento de Multer
const storage = multer.diskStorage({
   destination: (req, file, cb) => {
      cb(null, 'src/uploads/')
   },
   filename: (req, file, cb) => {
      cb(null, `${Date.now()}-${file.originalname}`)
   }
})

const upload = multer({ storage: storage })

module.exports = upload
