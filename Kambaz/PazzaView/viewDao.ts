import { postModel } from "../PazzaPost/postModel";
import viewModel from "./viewModel";
import { v4 as uuidv4 } from "uuid";

export default function ViewsDao() {

    function getVisibilityClause(uid, userIsInstructor) {
        const visibilitySettings = [];
        if (userIsInstructor) {
            visibilitySettings.push({ visibility: { $in: ["ALL", "INSTRUCTORS"] } });
        }
        else {
            visibilitySettings.push({ visibility: "ALL" });
        }
        return ({
            $match: {
                $or: [
                    ...visibilitySettings,
                    { select: { $in: [uid] } },
                    { user: uid }
                ]
            }
        });
    }

    // Get all posts in course visible to this user.
    async function getAllPosts(cid: string, uid: string, userIsInstructor: boolean) {
        const visibilitySettings = getVisibilityClause(uid, userIsInstructor);

        return (await postModel.aggregate([
            { $match: { course: cid } },
            visibilitySettings,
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
                    as: "views"
                }
            },
            { $unwind: { path: "$userDeets" } },
            {
                $lookup: {
                    from: "postedIns",
                    localField: "_id",
                    foreignField: "post",
                    as: "folders"
                }
            },
            {
                $addFields: {
                    role: "$userDeets.role",
                    week: { $week: "$posted" }
                }
            },
            {
                $project: {
                    userDeets: 0,
                }
            },
            { $sort: { "posted": -1 } },
        ]));
        // .map((p) =>
        // ({
        //     ...p,
        //     folders: p.folders.map((f) => f.folder),
        //     views: p.views.map((v) => v.user),
        //     seen: p.views.some((v) => v.user === uid),
        //     instructorPost: ["ADMIN", "FACULTY", "TA"].includes(p.role)
        // }));
    }

    // Count posts in course visible to user.
    async function countAllPosts(cid: string, uid: string, userIsInstructor: boolean) {
        return (await getAllPosts(cid, uid, userIsInstructor)).length;
    }

    // Count number of users who have seen a post.
    async function countViews(pid: string) {
        return (await viewModel.aggregate([
            { $match: { "post": pid } },
            {
                $group: {
                    _id: { post: "$post", user: "$user" }
                }
            }
        ])).length;
    }

    // Count how many posts in this course the user has not read. 
    async function countUnreadInCourse(cid: string, uid: string, userIsInstructor: boolean) {
        const visibilitySettings = getVisibilityClause(uid, userIsInstructor);

        return (await postModel.aggregate([
            { $match: { "course": cid } },
            visibilitySettings,
            {
                $lookup: {
                    from: "views",
                    localField: "_id",
                    foreignField: "post",
                    as: "viewed"
                }
            },
            { $match: { "viewed.user": { $nin: [uid] } } }
        ])).length;

    }


    // Count posts in this folder the user has not read.
    async function countUnreadInFolder(uid: string, fid: string) {
        return (await viewModel.aggregate([
            { $match: { user: uid } },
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
    async function countUnreadsInFolders(uid: string, fids: string[], userIsInstructor: boolean) {
        const visibilitySettings = getVisibilityClause(uid, userIsInstructor);
        return postModel.aggregate([
            visibilitySettings,
            {
                $lookup: {
                    from: "postedIns",
                    localField: "_id",
                    foreignField: "post",
                    as: "postedIn"
                }
            },
            { $unwind: { path: "$postedIn" } },
            { $match: { "postedIn.folder": { $in: fids } } },
            {
                $lookup: {
                    from: "views",
                    localField: "_id",
                    foreignField: "post",
                    as: "viewers"
                }
            },
            { $match: { "viewers.user": { $nin: [uid] } } },
            {
                $group: {
                    _id: "$postedIn.folder",
                    unread: { $sum: 1 }
                }
            }
        ]);
    }

    // Mark this post as seen by this user if it is not already.
    async function viewPost(pid: string, uid: string) {
        const existing = await viewModel.findOne({ post: pid, user: uid });
        if (existing) {
            return { addedView: 0 };
        }
        await viewModel.create({ post: pid, user: uid, _id: uuidv4() });
        return { addedView: 1 };
    }

    async function deleteViewsOnPost(pid) {
        await viewModel.deleteMany({ post: pid });
    }

    return { getVisibilityClause, getAllPosts, countAllPosts, countViews, countUnreadInFolder, countUnreadsInFolders, countUnreadInCourse, viewPost, deleteViewsOnPost };
}