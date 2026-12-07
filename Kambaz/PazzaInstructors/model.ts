import mongoose from "mongoose";
import instructorSchema from "./schema";

export const instructorModel = mongoose.model("Instructor", instructorSchema);