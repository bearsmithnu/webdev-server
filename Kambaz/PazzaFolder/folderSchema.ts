import mongoose from "mongoose";

const folderSchema = new mongoose.Schema({
    _id: String,
    course: { type: String, ref: "Course"},
    title: { type: String, required: true },
}, { collection: "folders" });

export default folderSchema;

