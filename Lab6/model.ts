import mongoose from "mongoose";
import schema from "./schema";

const model = mongoose.model("Todo", schema);

export default model;