import { NextFunction, Request, Response } from "express";
import { config } from "../config/config";
import createHttpError from "http-errors";
import { verify } from "jsonwebtoken";
import { IAuthRequest } from "../interfaces/authRequest.interface";

const authenticate = (req: Request, res: Response, next: NextFunction) =>{
  const token = req.header(config.jwtAuthHeaderFieldName as string)
  if(!token){
    return next(createHttpError(401, "Authorization Token Is Required"))
  }

  const parsedToken = token.split(" ")[1]

  try {
    const decoded = verify(parsedToken, config.jwtSecret as string)
    //console.log("decoded: ", decoded)

    const _req = req as IAuthRequest
    _req.userId = decoded.sub as string

    next()
  } catch (error) {
    return next(createHttpError(401, "Token Expired"))
  }
}

export default authenticate