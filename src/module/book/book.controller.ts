import { Request, Response, NextFunction } from "express"
import cloudinary from "../../config/cloudinary.config"
import path from "node:path/win32"
import createHttpError from "http-errors"
import bookModel from './book.model'
import { UploadApiResponse } from "cloudinary"
import fs from "node:fs"
import { CloudinaryResourceType, IBook } from "./book.types"
import { IAuthRequest } from "../../interfaces/authRequest.interface"
import { deleteFileFromCloudinary } from "./book.helper"

const createBook = async (req: Request, res: Response, next: NextFunction) => {
  const {title, genre} = req.body

  //console.log("Files : ", req.files)

  const files = req.files as { [fieldname: string]: Express.Multer.File[] }

  // image/png -> png
  const coverImageMimeType = files.coverImage[0].mimetype.split('/').at(-1)
  const coverImageName = files.coverImage[0].filename
  const coverImagePath = path.join(
    __dirname, 
    '\\..\\..\\..\\public\\data\\uploads\\' + coverImageName
  );

  let coverImgUploadResult: UploadApiResponse;
  try {
    coverImgUploadResult = await cloudinary.uploader.upload(coverImagePath, {
      filename_override: coverImageName,
      folder: 'book-store-cg/book-covers',
      format: coverImageMimeType
    })
  
    //console.log(coverImgUploadResult)
  } catch (err) {
    //console.log(err)
    return next(createHttpError(500, "Server Error While Uploading Cover Image"))  
  }
  finally{
    try {
      await fs.promises.unlink(coverImagePath)
    } catch (error) {
      return next(createHttpError(500, "Server Error While File Handling"))
    }
  }

  const bookFileName = files.file[0].filename
  const bookFilePath = path.join(
    __dirname, 
    '\\..\\..\\..\\public\\data\\uploads\\' + bookFileName
  );

  //console.log(bookFilePath)

  let bookFileUploadResult: UploadApiResponse;
  try {
    bookFileUploadResult = await cloudinary.uploader.upload(bookFilePath, {
      resource_type: 'raw',
      filename_override: bookFileName,
      folder: 'book-store-cg/book-pdfs',
      format: 'pdf'
    })
  
    //console.log("bookFileUploadResult : ", bookFileUploadResult)
  } catch (err) {
    //console.log(err)
    return next(createHttpError(500, "Server Error While Uploading Book PDF")) 
  }
  finally{
    try {
      await fs.promises.unlink(bookFilePath)
    } catch (error) {
      return next(createHttpError(500, "Server Error While File Handling"))
    }
  }

  //your upload will be successfully completed but you cant deliver it w/o below settings
  //Go To : console.cloudinary.com -> Product environment settings -> Security -> Check Checkbox Of (PDF and ZIP files delivery:	Allow delivery of PDF and ZIP files)

  let newBook: IBook;
  try {
    //next line after this decorator will be ignored by typescript
    //@ts-ignore
    //console.log("user id (bookController) : ", req.userId)

    //here we have chnaged request type in controller but we can typecast it in parameter also like below
    //(req: IAuthRequest, res: Response, next: NextFunction)

    const _req = req as IAuthRequest

    newBook = await bookModel.create({
      title,
      genre,
      author: _req.userId,
      coverImage: coverImgUploadResult.secure_url,
      file: bookFileUploadResult.secure_url
    })
  } catch (error) {
    await deleteFileFromCloudinary(coverImgUploadResult.secure_url, CloudinaryResourceType.IMAGE, next)

    await deleteFileFromCloudinary(bookFileUploadResult.secure_url, CloudinaryResourceType.RAW, next)
    return next(createHttpError(500, "Server Error While Creating Book"))
  }
  
  res.json({id: newBook._id})
}

const updateBook = async (req: Request, res: Response, next: NextFunction) => {
  const { title, genre } = req.body
  const bookId = req.params.bookId

  let book: IBook | null
  try {
    book = await bookModel.findOne({ _id: bookId })
    if(!book){
      return next(createHttpError(404, "Book Not Found"))
    }
  } catch (error) {
    return next(createHttpError(500, "Server Error While Fetching User Info"))
  }

  //access checking
  const _req = req as IAuthRequest
  if(book.author.toString() !== _req.userId){
    //403 status code is used when you are loged in but you do not have access to resource
    return next(createHttpError(403, "Can't Update Other User's Book"))
  }

  const files = req?.files as { [fieldname: string]: Express.Multer.File[] }

  let coverImagePublicUrl;
  //check if image field is exist
  if(files?.coverImage){
    const coverImageFileName = files.coverImage[0].filename
    const coverImageMimeType = files.coverImage[0].mimetype.split('/').at(-1)

    //send files to cloudinary
    const coverImageFilePath = path.join(
      __dirname, 
      '\\..\\..\\..\\public\\data\\uploads\\' + coverImageFileName
    );

    try {
      const coverImageUploadResult: UploadApiResponse = await cloudinary.uploader.upload(coverImageFilePath, {
        filename_override: coverImageFileName,
        folder: "book-store-cg/book-covers",
        format: coverImageMimeType
      })
      coverImagePublicUrl = coverImageUploadResult.secure_url
    } catch (error) {
      return next(createHttpError(500, "Server Error While Uploading Cover Image")) 
    }
    finally{
      try {
        await fs.promises.unlink(coverImageFilePath)
      } catch (error) {
        return next(createHttpError(500, "Server Error While File Handling"))
      }
    }

    //console.log(book)
    await deleteFileFromCloudinary(book.coverImage, CloudinaryResourceType.IMAGE, next)
  }

  let bookFilePublicUrl;
  if(files?.file){
    const bookFileName = files.file[0].filename
    const bookFileMimeType = files.file[0].mimetype.split('/').at(-1)

    const bookFilePath = path.join(
      __dirname, 
      '\\..\\..\\..\\public\\data\\uploads\\' + bookFileName
    );
    //console.log(bookFileMimeType)
    try {
      const bookFileUploadResult: UploadApiResponse = await cloudinary.uploader.upload(bookFilePath, {
        resource_type: CloudinaryResourceType.RAW,
        filename_override: bookFileName,
        folder: 'book-store-cg/book-pdfs',
        format: bookFileMimeType
      })
      //console.log(bookFileUploadResult)
      bookFilePublicUrl = bookFileUploadResult.secure_url
    } catch (error) {
      //console.log(error)
      return next(createHttpError(500, "Server Error While Uploading Book File")) 
    }
    finally{
      try {
        await fs.promises.unlink(bookFilePath)
      } catch (error) {
        return next(createHttpError(500, "Server Error While File Handling"))
      }  
    }

    await deleteFileFromCloudinary(book.file, CloudinaryResourceType.RAW, next)
  }

  //let updatedBook: IBook | null
  try {
    //By default, findOneAndUpdate() returns the document as it was before update was applied. If you set new: true, findOneAndUpdate() will instead give you the object after update was applied.
    const updatedBook = await bookModel.findOneAndUpdate(
      { _id: bookId },
      {
        title,
        genre,
        coverImage: coverImagePublicUrl ? coverImagePublicUrl : book.coverImage,
        file: bookFilePublicUrl ? bookFilePublicUrl : book.file
      },
      { new: true }
    )

    res.json({
      updatedBook,
      message: "Book Updated Successfully"
    })
  } catch (error) {
    await deleteFileFromCloudinary(book.coverImage, CloudinaryResourceType.IMAGE, next)

    await deleteFileFromCloudinary(book.file, CloudinaryResourceType.RAW, next)
    return next(createHttpError(500, "Server Error While Updating Book In DB")) 
  }
}

const listBooks = async (req: Request, res: Response, next: NextFunction) => {
  try {
    //TODO: add pagination
    const books = await bookModel.find()
    res.json(books)
  } catch (error) {
    //console.log(error)
    return next(createHttpError(500, "Server Error While Fetching Books Data"))
  }
}

const getSingleBook = async (req: Request, res: Response, next: NextFunction) => {
  const bookId = req.params.bookId

  try {
    const book = await bookModel.findOne({ _id: bookId })
    if(!book){
      return next(createHttpError(404, "Book Not Found"))
    }

    res.json(book)
  } catch (error) {
    //console.log(error)
    return next(createHttpError(500, "Server Error While Fetching Book Info"))
  }
}

const deleteBook = async (req: Request, res: Response, next: NextFunction) => {
  const bookId = req.params.bookId

  let book: IBook | null
  try {
    book = await bookModel.findOne({ _id: bookId })
    if(!book){
      return next(createHttpError(404, "Book Not Found"))
    }
  } catch (error) {
    //console.log(error)
    return next(createHttpError(500, "Server Error While Fetching Book Info"))
  }

  //access checking
  const _req = req as IAuthRequest
  if(book.author.toString() !== _req.userId){
    return next(createHttpError(403, "Can't Delete Other User's Book"))
  }

  //console.log(book)
  await deleteFileFromCloudinary(book.coverImage, CloudinaryResourceType.IMAGE, next)

  await deleteFileFromCloudinary(book.file, CloudinaryResourceType.RAW, next)

  try {
    await bookModel.deleteOne({ _id: bookId })
  } catch (error) {
    //console.log(error)
    return next(createHttpError(500, "Server Error While Deleting Book From DB"))
  }

  res.sendStatus(204);
}

export { createBook, updateBook, listBooks, getSingleBook, deleteBook }