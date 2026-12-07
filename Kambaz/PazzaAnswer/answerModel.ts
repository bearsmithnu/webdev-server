import mongoose from "mongoose";
import answerSchema from "./answerSchema";
export const answerModel = mongoose.model("Answer", answerSchema);