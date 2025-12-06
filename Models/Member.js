import mongoose from "mongoose";

const memberSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
    },
    role:{
        type:String,
        default:"Member"
    }
},{timestamps:true})

export const Member = mongoose.model("Member",memberSchema)