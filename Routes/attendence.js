import express from 'express'
import { exportExcel, exportMemberAttendancePDFByMemberId, exportMonthlyProfessionalPDF, getAttendance, saveAttendance } from '../Controllers/AttendenceController.js';

const attendenceRouter = express.Router();


attendenceRouter.post('/attendence/add',saveAttendance);
attendenceRouter.get('/attendence/get',getAttendance);
attendenceRouter.get('/attendence/get/excel',exportExcel);
attendenceRouter.get('/attendence/get/pdf',exportMonthlyProfessionalPDF)
attendenceRouter.get('/attendence/get/individualPDF',exportMemberAttendancePDFByMemberId)


export default attendenceRouter;

