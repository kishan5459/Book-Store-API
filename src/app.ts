import express, { Application } from 'express'
import createHttpError from 'http-errors'
import globalErrorHandler from './middlewares/errorHandler.middleware'
import userRouter from './module/user/user.router'
import bookRouter from './module/book/book.router'
import cors from "cors"
import { config } from './config/config'

const app: Application = express()

app.use(
  cors({
    origin: config.frontendDomain
  })
)
app.use(express.json())

app.get("/", (req, res, next) => {
  //for testing error handler
  const error = createHttpError(400, 'Something Went Wrong')
  throw error

  // res.json({message: "Welcome to elib apis"})
})

app.use('/api/users',userRouter)
app.use('/api/books',bookRouter)

//Global Error Handler
//global error handler shoulbe at last after all routes
app.use(globalErrorHandler)

export default app