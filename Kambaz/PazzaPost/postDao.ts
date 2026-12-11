import { postModel } from "./postModel";
import ViewsDao from "../PazzaView/viewDao"; 
import { v4 as uuidv4 } from "uuid";

export default function PostsDao() {
    

    // Retrieve this post, as long as it is visible to the current user.
    async function getPostById(pid, uid, userIsInstructor) {
        const visibilitySettings = ViewsDao().getVisibilityClause(uid, userIsInstructor);

        return (await postModel.aggregate([
            { $match: { _id: pid } },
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
            {$addFields: {role: "$userDeets.role"}},
            { $project: { userDeets: 0 } },
            { $sort: { "post.posted": -1 } },
        ])).map((p) =>
        ({
            ...p,
            folders: p.folders.map((f) => f.folder),
            views: p.views.map((v) => v.user),
            seen: p.views.some((v) => v.user === uid),
            instructorPost: ["ADMIN", "FACULTY", "TA"].includes(p.role)
        }))[0];
    }

    async function postedBy(pid) {
        const post = await postModel.findById(pid);
        return post?.user;
    }

    async function createPost(cid, post, uid) {
        const newPostId = uuidv4();
        await postModel.create({ ...post, user: uid, course: cid, _id: newPostId });
        return newPostId;
    }

    async function editPost(pid, post) {
        const postWithEdits = {
            course: post.course,
            title: post.title,
            body: post.body,
            user: post.user,
            type: post.type,
            visibility: post.visibility,
            select: post.select
        };
        return (await postModel.updateOne({ _id: pid }, { $set: postWithEdits })).matchedCount === 1;
    }

    async function deletePost(pid: string) {
        // Delete the post.
        return postModel.findByIdAndDelete(pid);
    }

    return { getPostById, postedBy, createPost, editPost, deletePost };
}