import { Request, Response, NextFunction } from "express";
import createHttpError from "http-errors";
import path from "node:path";
import fs from 'node:fs'

const validateFiles = async (req: Request, res: Response, next: NextFunction) => {
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };

  if (!files.coverImage || !files.file) {
    if(files.coverImage){
      const coverImageName = files.coverImage[0].filename
      const coverImagePath = path.join(
        __dirname, 
        '\\..\\..\\public\\data\\uploads\\' + coverImageName
      );
      
      try {
        console.log(coverImagePath)
        await fs.promises.unlink(coverImagePath)
      } catch (error) {
        return next(createHttpError(500, "Server Error While File Handling"))
      }
    }
    if(files.file){
      const bookFileName = files.file[0].filename
      const bookFilePath = path.join(
        __dirname, 
        '\\..\\..\\public\\data\\uploads\\' + bookFileName
      );
      try {
        await fs.promises.unlink(bookFilePath)
      } catch (error) {
        return next(createHttpError(500, "Server Error While File Handling"))
      }
    }
    return next(createHttpError(404, "Required Files Not Found"));
  }

  next();
};

export default validateFiles