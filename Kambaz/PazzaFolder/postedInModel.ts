import mongoose from "mongoose";
import postedInSchema from "./postedInSchema";

export const postedInModel = mongoose.model("PostedIn", postedInSchema);