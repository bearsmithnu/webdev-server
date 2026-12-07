import mongoose from "mongoose";
import viewSchema from "./viewSchema";

const viewModel = mongoose.model("View", viewSchema);
export default viewModel;