import mongoose from "mongoose";

const viewSchema = new mongoose.Schema({
    _id: String,
    user: {type: String, ref: "User", required: true},
    post: {type: String, ref: "Post", required: true}
}, {collection: "views"});

export default viewSchema;