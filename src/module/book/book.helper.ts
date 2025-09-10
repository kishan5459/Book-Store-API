import { NextFunction } from "express";
import cloudinary from "../../config/cloudinary.config";
import { CloudinaryResourceType, IBook } from "./book.types";
import createHttpError from "http-errors";

//for PDFs OR raw files
//secure_url: 'https://res.cloudinary.com/dr8c4odqj/raw/upload/v1742115401/book-store-cg/book-pdfs/thnffcohjmvhfw43qq5o.pdf'
//public_id: 'book-store-cg/book-pdfs/thnffcohjmvhfw43qq5o.pdf'

//for images
//secure_url: https://res.cloudinary.com/dr8c4odqj/image/upload/v1742158716/book-store-cg/book-covers/eac8t8w4whhbygdwziyb.jpg
//public_id: book-store-cg/book-covers/eac8t8w4whhbygdwziyb

//for videos
//secure_url: https://res.cloudinary.com/dr8c4odqj/video/upload/v1742162876/mvp0vbhwk7k1gdhqhfip.mp4
//public_id: mvp0vbhwk7k1gdhqhfip

export const deleteFileFromCloudinary = async (fileUrl: string, resource_type: CloudinaryResourceType, next:NextFunction) => {
  //console.log(typeof fileUrl, fileUrl)

  //at below we are creating publicid url but its no needed because we are already passing publicid
  const splittedFileUrl = fileUrl.split('/')
  //console.log(splittedFileUrl)

  let filePublicId: string;
  if(resource_type===CloudinaryResourceType.IMAGE || resource_type===CloudinaryResourceType.VIDEO){
    filePublicId = splittedFileUrl.slice(-3, -1).join('/') + '/' + (splittedFileUrl.at(-1)?.split('.').at(-2));
  }
  else{
    filePublicId = splittedFileUrl.slice(-3).join('/')
  }
  //console.log(filePublicId)

  try {
    const deleteResult = await cloudinary.uploader.destroy(filePublicId, {resource_type})
    //console.log(deleteResult)
  } catch (error) {
    //console.log(error)
    return next(createHttpError(500, "Server Error While Deleting File From Clodinary"))
  }
} 