import mongoose from "mongoose";

const discussionSchema = new mongoose.Schema({
    _id: String,
    body: { type: String, required: true },
    user: { type: String, ref: "User", required: true },
    posted: { type: Date, default: Date.now },
    post: { type: String, ref: "Post" },
    replyTo: {type: String, ref: "Discussion"},
    resolved: { type: Boolean },
    edited: {type: Boolean, default: false}
}, { collection: "discussions" });

export default discussionSchema;