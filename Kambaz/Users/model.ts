import mongoose from "mongoose";
import schema from "./schema";
const model = mongoose.model("User", schema);
export default model;