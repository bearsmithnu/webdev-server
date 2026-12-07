import mongoose from "mongoose";
import postSchema from "./postSchema";

export const postModel = mongoose.model("Post", postSchema);