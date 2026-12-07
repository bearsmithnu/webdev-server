import mongoose from "mongoose";
import discussionSchema from "./discussionSchema";

export const discussionModel = mongoose.model("Discussion", discussionSchema);