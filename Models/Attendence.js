import mongoose  from "mongoose";

const recordSchema = new mongoose.Schema({
    memberId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Member",
        required:true
    },
    status:{
        type: String,
        default: "0" 
    },
     remarks:{
        type:String
    }
})

const attendanceSchema  = new mongoose.Schema({
    date:{
        type:String,
        required:true
    },
    records:[recordSchema],
},{timestamps:true})

attendanceSchema.index({date : 1})

export const Attendence = mongoose.model("Attendence",attendanceSchema)