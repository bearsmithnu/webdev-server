import mongoose from "mongoose";
import visibleSchema from "./visibleSchema";

export const visibleModel = mongoose.model("Visible", visibleSchema);