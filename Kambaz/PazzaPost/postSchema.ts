import mongoose from "mongoose";

const postSchema = new mongoose.Schema({
    _id: String,
    course: { type: String, ref: "Course" },
    title: { type: String, required: true },
    body: { type: String, required: true },
    user: { type: String, ref: "User" },
    posted: { type: Date, default: Date.now},
    type: {
        type: String,
        enum: ["QUESTION", "NOTE"]
    },
    pinned: { type: Boolean, default: false },
    visibility: {
        type: String,
        enum: ["ALL", "INSTRUCTORS", "SELECT"]
    },
    select: [{type: String, ref: "User"}]
}, { collection: "posts" });

export default postSchema; 