import mongoose from "mongoose";
import assignmentSchema from "./schema";

const model = mongoose.model("Assignment", assignmentSchema);
export default model;