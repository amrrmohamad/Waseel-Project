// start connection with mongodb server
import mongoose from "mongoose";

export const dbConnection = mongoose.connect('mongodb://127.0.0.1:27017/Social')
    .then(() => console.log("connection successfully"))
    .catch((err) => console.log(`error connection ${err}`));
