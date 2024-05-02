const express = require('express')
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()
const app = express()

app.use(express.json())

app.get('/', () => {
   resizeBy.send('Hola mundo')
})

app.post('/post', async(req, res) => {
   const {title, content} = req.body
   const result = await prisma.post.create({
      data: {
         title, content
      }
   })
   res.json(result)
})

app.listen(3000, () => console.log('Server ready at: http://localhost:3000'))