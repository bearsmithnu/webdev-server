import mongoose from "mongoose";
import folderSchema from "./folderSchema";

export const folderModel = mongoose.model("Folder", folderSchema);