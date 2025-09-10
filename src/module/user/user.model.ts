import { model, Schema } from "mongoose";
import { IUser } from "./user.types";

//it is not necessary to define _id, createdAt and updatedAt in schema  
//when we pass schema to model it will auto generate
const userSchema = new Schema<IUser>(
  {
    name: {type: String, required: true},
    email: {type: String, required: true},
    password: {type: String, required: true}
  },
  {timestamps: true}
)

const User = model<IUser>("User", userSchema)

export default User