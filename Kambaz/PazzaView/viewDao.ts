import { postModel } from "../PazzaPost/postModel";
import viewModel from "./viewModel";
import { v4 as uuidv4 } from "uuid";

export default function ViewsDao() {

    // Get all posts in course visible to this user.
    async function getAllPosts(cid: string, uid: string, userIsInstructor: boolean) {
        const visibilitySettings = [];
        if (userIsInstructor) {
            visibilitySettings.push({ visibility: { $in: ["ALL", "INSTRUCTORS"] } });
        }
        else {
            visibilitySettings.push({ visibility: "ALL" });
        }
        return (await postModel.aggregate([
            { $match: { course: cid } },
            {
                $match: {
                    $or: [
                        ...visibilitySettings,
                        { select: { $in: [uid] } }
                    ]
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "user",
                    foreignField: "_id",
                    as: "userDeets"
                }
            },
            {
                $lookup: {
                    from: "views",
                    localField: "_id",
                    foreignField: "post",
                    as: "seen"
                }
            },
            { $unwind: { path: "$userDeets" } },
            { $sort: { "post.posted": -1 } },
        ])).map((p) => ({
            ...p,
            instructorPost: ["ADMIN", "FACULTY", "TA"].includes(p.userDeets.role),
            seen: (p.seen.find((v: any) => v.user === uid) != undefined)
        }));
    }

    // Get posts in folder visible to this user.
    async function getPostsInFolder(fid: string, uid: string, userIsInstructor: boolean) {
        const visibilitySettings = [];
        if (userIsInstructor) {
            visibilitySettings.push({ visibility: { $in: ["ALL", "INSTRUCTORS"] } });
        }
        else {
            visibilitySettings.push({ visibility: "ALL" });
        }


        return (await postModel.aggregate([
            {
                $match: {
                    $or: [
                        ...visibilitySettings,
                        { select: { $in: [uid] } }
                    ]
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "user",
                    foreignField: "_id",
                    as: "userDeets"
                }
            },
            {
                $lookup: {
                    from: "views",
                    localField: "_id",
                    foreignField: "post",
                    as: "seen"
                }
            },
            { $unwind: { path: "$userDeets" } },

            {
                $lookup: {
                    from: "postedIns",
                    localField: "_id",
                    foreignField: "post",
                    as: "postedIn"
                }
            },
            { $unwind: { path: "$postedIn" } },
            { $match: { "postedIn.folder": fid } },
            { $sort: { "post.posted": -1 } },
        ])).map((p) => ({ 
            ...p, 
            instructorPost: ["ADMIN", "FACULTY", "TA"].includes(p.userDeets.role), 
            seen: (p.seen.find((v: any) => v.user === uid) != undefined)}));
    }

    // Count posts in course visible to user.
    async function countAllPosts(cid: string, uid: string, userIsInstructor: boolean) {
        return (await getAllPosts(cid, uid, userIsInstructor)).length;
    }

    // Count number of users who have seen a post.
    async function countViews(pid: string) {
        return viewModel.countDocuments({ post: pid, seen: true });
    }

    // Count how many posts in this course the user has not read. 
    async function countUnreadInCourse(cid, uid) {
        return (await viewModel.aggregate([
            { $match: { user: uid, seen: false } },
            {
                $lookup: {
                    from: "posts",
                    localField: "post",
                    foreignField: "_id",
                    as: "post"
                }
            },
            { $unwind: { path: "$post" } },
            { $match: { "post.course": cid } }
        ])).length;
    }

    // GOOD
    // Count posts in this folder the user has not read.
    async function countUnreadInFolder(uid: string, fid: string) {
        return (await viewModel.aggregate([
            { $match: { user: uid, seen: false } },
            {
                $lookup: {
                    from: "posts",
                    localField: "post",
                    foreignField: "_id",
                    as: "post"
                }
            },
            { $unwind: { path: "$post" } },
            {
                $lookup: {
                    from: "postedIns",
                    localField: "post._id",
                    foreignField: "post",
                    as: "postedIn"
                }
            },
            { $unwind: { path: "$postedIn" } },
            { $match: { "postedIn.folder": { $in: [fid] } } }
        ])).length;
    }

    // Count the number of unread posts in each of the given folders.
    async function countUnreadsInFolders(uid: string, fids: string[]) {
        return postModel.aggregate([
            { $match: { user: uid, seen: false } },
            {
                $lookup: {
                    from: "posts",
                    localField: "post",
                    foreignField: "_id",
                    as: "post"
                }
            },
            { $unwind: { path: "$post" } },
            {
                $lookup: {
                    from: "postedIns",
                    localField: "post._id",
                    foreignField: "post",
                    as: "postedIn"
                }
            },
            { $unwind: { path: "$postedIn" } },
            { $match: { "postedIn.folder": { $in: fids } } },
            {
                $group: {
                    _id: "$postedIn.folder",
                    unread: { $sum: 1 }
                }
            }
        ]);
    }


    // Make this post visible to all of the given users.
    async function setAccess(pid: string, users: string[]) {
        await viewModel.deleteMany({ post: pid });
        const newAccess = users.map((u) => ({ user: u, post: pid, seen: false, _id: uuidv4() }));
        return viewModel.insertMany(newAccess);
    }

    // Make this post visible to only the given users, deleting entries as needed.
    async function updateAccess(pid: string, users: string[]) {
        // Delete users who can no longer see this post.
        await viewModel.deleteMany({ post: pid, user: { $nin: users } });

        // Find listed users who do not already have access to this post, then add them.
        const already = (await viewModel.find({ post: pid, user: { $in: users } })).map((a) => a._id);
        const notYet = users.filter((u) => !already.includes(u)).map((u) => (
            { user: u, post: pid, _id: uuidv4(), seen: false }
        ));

        return viewModel.insertMany(notYet);
    }

    // GOOD
    // Mark this post as seen by this user if it is not already.
    async function viewPost(pid: string, uid: string) {
        const existing = await viewModel.findOne({ post: pid, user: uid, seen: true });
        if (existing) {
            return { addedView: 0 };
        }
        await viewModel.updateOne({ post: pid, user: uid }, { $set: { seen: true } });
        return { addedView: 1 };
    }

    async function deleteViewsOnPost(pid) {
        await viewModel.deleteMany({ post: pid });
    }

    return { getAllPosts, countAllPosts, countViews, countUnreadInFolder, countUnreadsInFolders, countUnreadInCourse, getPostsInFolder, setAccess, updateAccess, viewPost, deleteViewsOnPost };
}