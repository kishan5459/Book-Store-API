import mongoose from "mongoose";
import { IUser } from "../user/user.types";

export interface IBook{
  _id: mongoose.Types.ObjectId,
  title: string,
  author: IUser, //we will receieve author id via JWT token
  genre: string,
  coverImage: string,
  file: string,
  createdAt: Date,
  updatedAt: Date
}

export enum CloudinaryResourceType {
  IMAGE = "image",
  VIDEO = "video",
  RAW = "raw",
}