import mongoose from "mongoose";
import schema from "./schema";
const model = mongoose.model("Course", schema);
export default model;