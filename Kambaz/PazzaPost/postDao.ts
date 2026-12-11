import { postModel } from "./postModel";
import { v4 as uuidv4 } from "uuid";

export default function PostsDao() {

    // Retrieve this post, as long as it is visible to the current user.
    async function getPostById(pid, uid, userIsInstructor) {
        const visibilitySettings = [];
        if (userIsInstructor) {
            visibilitySettings.push({ visibility: { $in: ["ALL", "INSTRUCTORS"] } });
        }
        else {
            visibilitySettings.push({ visibility: "ALL" });
        }
        const post = (await postModel.aggregate([
            {
                $match: {
                    $and: [{ _id: pid },
                    {
                        $or: [
                            ...visibilitySettings,
                            { select: { $in: [uid] } }
                        ]
                    }]
                }
            },
            {
                $lookup: {
                    from: "postedIns",
                    localField: "_id",
                    foreignField: "post",
                    "as": "folders"
                }
            },
        ]))[0];
        return { ...post, folders: post.folders.map((f) => f.folder) };
    }

    async function postedBy(pid) {
        const post = await postModel.findById(pid);
        return (post)?.user;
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
        postModel.findByIdAndDelete(pid);
    }

    return { getPostById, postedBy, createPost, editPost, deletePost };
}