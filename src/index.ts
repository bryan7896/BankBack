import express from 'express'
import cors from 'cors'
import routes from './routes'
import { PORT } from './utils/constants'


const app = express()

app.use(cors({
  origin: '*', 
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use('/', routes)

console.log("--- BankBack starting ---")
console.log("---1---")

app.listen(PORT, () => {
  console.log(`--- listening on port: ${PORT}`)
  console.log(`--- http://localhost:${PORT}`)
  console.log(`--- http://localhost:${PORT}/api/health`)
  console.log("--- ready to accept requests ---")
})

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("--- error no manejado ---", err.message)
  res.status(500).json({
    success: false,
    message: "Error interno del servidor"
  })
})