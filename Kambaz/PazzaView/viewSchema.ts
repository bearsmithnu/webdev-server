import mongoose from "mongoose";

const viewSchema = new mongoose.Schema({
    _id: String,
    user: {type: String, ref: "User"},
    post: {type: String, ref: "Post"},
}, {collection: "views"});

export default viewSchema;