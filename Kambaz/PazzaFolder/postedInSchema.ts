import mongoose from "mongoose";

const postedInSchema = new mongoose.Schema({
    _id: String,
    post: {type: String, ref: "Post"},
    folder: {type: String, ref: "Folder"}
}, {collection: "postedIns"});

export default postedInSchema;