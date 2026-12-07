import { folderModel } from "./folderModel";
import {postModel} from "../PazzaPost/postModel";
import { v4 as uuidv4 } from "uuid";


export default function FoldersDao() {

    async function getCourseFolders(cid: string, uid: string) {
        const unreads = await postModel.aggregate([{ $match: { course: cid, read: { $nin: [uid] } }}]).sortByCount("folder");
        return folderModel.find({ course: cid }, { _id: 1, title: 1 });
    };

    async function createFolder(cid, folder) {
        return folderModel.create({ ...folder, course: cid, _id: uuidv4() });
    }

    async function renameFolder(cid: string, fid: string, folderUpdates) {
        return folderModel.updateOne({ _id: folderUpdates._id, course: cid }, { $set: { title: folderUpdates.title } })
    }

    async function deleteFolder(courseId, folderId) {
        return folderModel.deleteOne({course: courseId, _id: folderId});
    }

    return { getCourseFolders, createFolder, renameFolder, deleteFolder };
}