import { postModel } from "./postModel";
import { postedInModel } from "../PazzaFolder/postedInModel";
import { v4 as uuidv4 } from "uuid";
import { visibleModel } from "../PazzaView/visibleModel";
import viewModel from "../PazzaView/viewModel";

export default function PostsDao() {

    async function getAllCoursePosts(cid: string, uid: string) {
        return await postModel.aggregate([
            { "$match": { "course": cid } },
            {
                "$lookup": {
                    "from": "visibles",
                    "localField": "_id",
                    "foreignField": "post",
                    "as": "visibles"
                }
            },
            { "$unwind": { "path": "$visibles" } },
            { "$match": { "visibles.user": uid } },
            { "$project": { "visibles": 0 } },
        ]);
    }

    async function countAllCoursePosts(cid: string, uid: string) {
        const allPosts = await postModel.aggregate([
            { "$match": { "course": cid } },
            {
                "$lookup": {
                    "from": "visibles",
                    "localField": "_id",
                    "foreignField": "post",
                    "as": "visibles"
                }
            },
            { "$unwind": { "path": "$visibles" } },
            { "$match": { "visibles.user": uid } },
        ])
        return allPosts.length;
    }

    async function getPostsInFolder(cid: string, fid: string, uid: string) {
        return await postModel.aggregate([
            { "$match": { "course": cid } },
            {
                "$lookup": {
                    "from": "visibles",
                    "localField": "_id",
                    "foreignField": "post",
                    "as": "visibles"
                }
            },
            { "$unwind": { "path": "$visibles" } },
            { "$match": { "visibles.user": uid } },
            {
                "$lookup": {
                    "from": "postedIns",
                    "localField": "_id",
                    "foreignField": "post",
                    "as": "postedIns"
                }
            },
            { "$unwind": { "path": "$postedIns" } },
            { "$match": { "postedIns.folder": fid } },
            { "$project": { "visibles": 0, "postedIns": 0 } },
        ]);

    }

    async function getPostById(pid, uid) {

        const postResults = await postModel.aggregate([
            { "$match": { "_id": pid } },
            {
                "$lookup": {
                    "from": "visibles",
                    "localField": "_id",
                    "foreignField": "post",
                    "as": "visibles"
                }
            },
            { "$unwind": { "path": "$visibles" } },
            { "$match": { "visibles.user": uid } },
            {
                "$lookup": {
                    "from": "views",
                    "localField": "_id",
                    "foreignField": "post",
                    "as": "viewers"
                }
            },
            { "$project": {_id: 1, course: 1, title: 1, body: 1, user: 1, posted: 1, type: 1, pinned: 1, views: {"$size": "$viewers"} } },
        ]);
        return (postResults.length > 0) ? postResults[0] : null;
    }

    async function getPostFolders(pid) {
        return (await postedInModel.aggregate([
            { "$match": { "post": pid } },
        ])).map((f) => f.folder);
    }

    async function createPost(cid, post, uid) {
        const newPostId = uuidv4();
        
        post.visibleTo.push(uid);
        await postModel.create({_id: newPostId, course: cid, user: uid, title: post.title, body: post.body, type: post.type});
        const visibleArray = post.visibleTo.map((v: string) => ({user: v, post: newPostId, _id: uuidv4()}));
        await visibleModel.insertMany(visibleArray);
        await viewModel.create({_id: uuidv4(), post: newPostId, user: uid});
        await postedInModel.insertMany(post.folder.map((f: string) => ({folder: f, post: newPostId, _id: uuidv4()})))
        return newPostId;
    }

    async function editPost(pid, post) {
        return postModel.updateOne({ _id: pid }, { $set: post });
    }

    async function deletePost(pid: string) {
        return postModel.findByIdAndDelete(pid);
    }

    return { getAllCoursePosts, countAllCoursePosts, getPostsInFolder, getPostById, getPostFolders, createPost, editPost, deletePost };
}