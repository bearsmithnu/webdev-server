import mongoose from "mongoose";

const folderSchema = new mongoose.Schema({
    _id: String,
    course: { type: String, ref: "Course", required: true},
    title: { type: String, required: true },
}, { collection: "folders" });

export default folderSchema;

