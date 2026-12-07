import mongoose from "mongoose";

const visibleSchema = new mongoose.Schema({
    _id: String,
    user: {type: String, ref: "User"},
    post: {type: String, ref: "Post"},
}, {collection: "visibles"});

export default visibleSchema;