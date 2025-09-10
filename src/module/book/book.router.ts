import express from 'express'
import multer from 'multer'
import path from 'node:path'
import { createBook, deleteBook, getSingleBook, listBooks, updateBook } from './book.controller'
import authenticate from '../../middlewares/auth.middleware'
import validateFiles from '../../middlewares/fileValidator.middleware'

const bookRouter = express.Router()

//multer take file data from form and store it locally
//then we upload it and delete from locally
const upload = multer({
  //if folder not available then multer create it
  dest: path.resolve(__dirname, '../../../public/data/uploads'),

  //in cloudinary free plan we have limit of 10mb on image, pdf and 100mb on video file
  limits: {fileSize: 1e7} //1e7 = 10mb = 10 * 1024 * don't know further
})

//routes
//in routes we can pass middleware like this (pathString, () => {}, controller)
//this middleware only run whenever this route requested
//if we have only one file then we can use upload.single
bookRouter.post(
  "/",
  authenticate, 
  upload.fields([
    {name: "coverImage", maxCount: 1},
    {name: "file", maxCount: 1}
  ]),
  validateFiles,
  createBook
)

//PATCH : we have to update partial or all fields of document
//PUT :  we update all fields of document
bookRouter.patch(
  "/:bookId",
  authenticate, 
  upload.fields([
    {name: "coverImage", maxCount: 1},
    {name: "file", maxCount: 1}
  ]), 
  updateBook
)

bookRouter.get(
  '/',
  listBooks
)

bookRouter.get(
  '/:bookId',
  getSingleBook
)

bookRouter.delete(
  "/:bookId",
  authenticate,
  deleteBook
)

export default bookRouter