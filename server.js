import express from 'express'
import mongoose from 'mongoose';
import cors from 'cors'
import bodyParser from 'body-parser';
import { configDotenv } from 'dotenv';
import MemberRouter from './Routes/members.js';
import attendenceRouter from './Routes/attendence.js';
import { Member } from './Models/Member.js';
configDotenv();



const app = express();

app.use(cors())
app.use(bodyParser.json({limit:'5mb'}))
app.use(bodyParser.urlencoded({ extended: true })); 

app.use("/api/v1", MemberRouter);
app.use("/api/v1", attendenceRouter);

// health
app.get("/health", (req,res) => res.json({ status: "ok", time: new Date() }));

app.get('/deleteAllEmp',async(req,res)=>{
  try {
    await Member.deleteMany();
    res.status(200).json({
      success:1,
      msg:"USers deleted success"
    })
  } catch (error) {
    
  }
})

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error("DB conn error", err);
    process.exit(1);
  });