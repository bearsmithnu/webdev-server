import { folderModel } from "./folderModel";
import { v4 as uuidv4 } from "uuid";
import { postedInModel } from "./postedInModel";


export default function FoldersDao() {

    async function getCourseFolders(cid: string) {
        return folderModel.find({ course: cid }).sort({ title: 1 });
    };

    async function getFolderCourse(fid: string) {
        return (await folderModel.findById(fid)).course;
    }

    async function getPostFolders(pid: string) {
        return (await postedInModel.aggregate([
            { $match: { post: pid } },
            {
                $lookup: {
                    from: "folders",
                    localField: "folder",
                    foreignField: "_id",
                    as: "folder"
                }
            },
            { $unwind: { path: "$folder" } },
            { $sort: { title: 1 } }
        ])).map((f) => f.folder._id);
    }

    async function createFolder(cid, folder) {
        return folderModel.create({ title: folder, course: cid, _id: uuidv4() });
    }

    async function editFolder(fid: string, folderUpdates) {
        await folderModel.updateOne({ _id: fid }, { $set: { title: folderUpdates.title } });
        return folderModel.findById(fid);
    }

    async function deleteFolders(fids: string[]) {
        await postedInModel.deleteMany({ folder: { $in: fids } });
        return (await folderModel.deleteMany({ _id: { $in: fids } })).deletedCount;
    }

    async function postInFolders(pid: string, folders: string[]) {
        const newFolds = folders.map((f: string) => ({ folder: f, post: pid, _id: uuidv4() }));
        return postedInModel.insertMany(newFolds);
    }

    async function deletePostedIns(pid) {
        await postedInModel.deleteMany({post: pid});
    }

    // Remove this post from all folders and add the new ones.
    async function updateFolders(pid: string, folders: string[]) {
        await postedInModel.deleteMany({ post: pid });
        return this.postInFolders(pid, folders);
    }

    async function batchCreateFolders(cid: string) {
        const titles = ["hw1", "hw2", "hw3", "hw4", "hw5", "hw6", "project", "exam", "logistics", "other", "office_hours"];
        const folders = titles.map((t) => ({ title: t, course: cid, _id: uuidv4() }));
        await folderModel.deleteMany({ course: cid });
        await folderModel.create(folders);
        return folderModel.find({ course: cid }).sort({ title: 1 });
    }

    return { getCourseFolders, getFolderCourse, getPostFolders, createFolder, editFolder, deleteFolders, postInFolders, deletePostedIns, updateFolders, batchCreateFolders };
}