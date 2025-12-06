import express from 'express'
import { CreateMember, deleteMemberById, GetAllMembers } from '../Controllers/Member.js';

const MemberRouter = express.Router();

MemberRouter.post('/member/create',CreateMember)
MemberRouter.get("/member/getall",GetAllMembers);
MemberRouter.post('/member/delete/:id',deleteMemberById);


export default MemberRouter;