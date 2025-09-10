import { NextFunction, Request, Response } from "express";
import createHttpError from "http-errors";
import userModel from "./user.model";
import bcrypt from "bcrypt";
import { sign } from "jsonwebtoken"
import { config } from "../../config/config";
import { IUser } from "./user.types";

const createUser = async (req: Request, res: Response, next: NextFunction) => {
  const {name, email, password} = req.body

  //validation
  if(!name || !email || !password){
    const error = createHttpError(400, "All Fields Are Required")
    return next(error)
  }

  //database call
  try{
    const user = await userModel.findOne({ email })
    if(user){
      const error = createHttpError(400, "User already exists with this email.")
      return next(error)
    }
  }
  catch (err) {
    return next(createHttpError(500, "Server Error While Fetching User Info"))
  }

  const hashedPassword = await bcrypt.hash(password, 10)

  let newUser: IUser;
  try {
    //shortcut for new Model() is userModel.create()
    newUser = await userModel.create({
      name,
      email,
      password: hashedPassword
    })
  } 
  catch (error) {
    return next(createHttpError(500, "Server Error While Creating User"))
  }

  try {
    //token generation - JWT
    const token = sign(
      {sub: newUser._id}, 
      config.jwtSecret as string,
      {
        expiresIn: "7d",
        algorithm: 'HS256' //default
      }
    )  

    //response
    res.status(201).json({
      accessToken: token,
      message: "User Creted Successfully"
    })
  } 
  catch (error) {
    return next(createHttpError(500, "Server Error While Generating Access Token"))  
  }
}

const loginUser = async (req: Request, res: Response, next: NextFunction) => {
  const {email, password} = req.body

  if(!email || !password){
    return next(createHttpError(400, "All Fields Are Required"))
  }

  let user: IUser | null;
  try{
    user = await userModel.findOne({ email })
    if(!user){
      return (next(createHttpError(404, "User Not Found")))
      //return next(createHttpError(401, "Invalid Email or Password"))
    }
  }
  catch(err){
    return next(createHttpError(500, "Server Error While Fetching User Info"))
  }

  try {
    //we cannot reverse tha hashed password therefore we are passing our password and compare its hashed version with our stored password
    const isMatch = await bcrypt.compare(password, user.password)
    if(!isMatch){
      return next(createHttpError(401, "Invalid Password"))
      //return next(createHttpError(401, "Invalid Email or Password"))
    }
  } 
  catch (error) {
    return next(createHttpError(500, "Server Error While Password Checking"))
  }

  //generate JWT token
  try {
    const token = sign(
      {sub: user._id}, 
      config.jwtSecret as string,
      {
        expiresIn: "7d",
        algorithm: 'HS256' //default
      }
    )  

    //response
    res.status(200).json({
      accessToken: token,
      message: "User Verified Successfully"
    })
  } 
  catch (error) {
    return next(createHttpError(500, "Server Error While Generating Access Token"))  
  }
}

export { createUser, loginUser }