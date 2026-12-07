import mongoose from "mongoose";

const discussionSchema = new mongoose.Schema({
    _id: String,
    body: { type: String, required: true },
    post: { type: String, ref: "Post" },
    user: { type: String, ref: "User" },
    replyTo: { type: String, ref: "Discussion" },
}, { collection: "discussions" });

export default discussionSchema;