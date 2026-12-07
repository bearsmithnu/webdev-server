import mongoose from "mongoose";

const instructorSchema = new mongoose.Schema({
    _id: String,
    course: { type: String, ref: "Course"},
    user: { type: String, ref: "User" },
}, { collection: "instructors" });

export default instructorSchema;

