import { Router } from "express";
import { db } from "../../config/db.js";
import { sendOk } from "../../utils/response.js";

const  users = db.collection("user")

const app = Router();

app.get("/user" , (req , res ) =>{

    const result = users.find().toArray()
    console.log(result)
    res.send(result)

})