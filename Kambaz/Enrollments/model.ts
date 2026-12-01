import mongoose from "mongoose";
import schema from "./schema";
const model = mongoose.model("Enrollment", schema);
export default model;