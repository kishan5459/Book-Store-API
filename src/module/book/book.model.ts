import mongoose, { Schema, model } from "mongoose";
import { IBook } from "./book.types";

const bookSchema = new Schema<IBook>(
  {
    title: {type: String, required: true},
    author: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    coverImage: {type: String, required: true},
    file: {type: String, required: true},
    genre: {type: String, required: true}
  },
  {timestamps: true}
)

const Book = model<IBook>("Book", bookSchema)

export default Book