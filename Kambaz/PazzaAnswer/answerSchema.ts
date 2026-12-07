import mongoose from "mongoose";

const answerSchema = new mongoose.Schema({
    _id: String,
    body: { type: String, required: true },
    post: { type: String, ref: "Post" },
    user: { type: String, ref: "User" },
    posted: { type: Date, default: Date.now },
    type: {
        type: String,
        enum: ["STUDENT", "INSTRUCTOR"]
    },
    edited: { type: Boolean, default: false }
}, { collection: "answers" });

export default answerSchema;