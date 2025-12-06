import { Member } from "../Models/Member.js";


export const CreateMember = async(req,res) => {
    try {
        const {name,role} = req.body;

        const m = await Member.create({name,role});

        return res.status(201).json({
            success:1,
            msg:m
        })
    } catch (error) {
        console.log("Error in creating the user",error) 
        return res.status(500).json({
            success:0,
            msg:"Something went wrong in the creating the user"
        })
    }
}

export const GetAllMembers = async(req,res) => {
    try {
        const members = await Member.find().sort({name:1})

        res.status(200).json({
            success:1,
            data:members
        })
    } catch (error) {
        console.log("Error in getting all the user",error)
        return res.status(500).json({
            success:0,
            msg:"Something went wrong in getting all the user"
        })
    }
}

export const deleteMemberById = async(req,res) =>{
    try {
        const id = req.params.id;

        await Member.findByIdAndDelete(id)

        return res.status(200).json({
            success:1,
            msg:"Member deleted successfully"
        })
    } catch (error) {
        console.log("Error in deleting the user",error)
        return res.status(500).json({
            success:0,
            msg:"Something went wrong in deleting"
        })
    }
}