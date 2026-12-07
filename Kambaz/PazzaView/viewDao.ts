import viewModel from "./viewModel";
import { postModel } from "../PazzaPost/postModel";
import {v4 as uuidv4} from "uuid";

export default function ViewsDao() {

    async function getUnreadPosts(cid: string, uid: string) {

        return postModel.aggregate([
            { "$match": { "course": cid } },
            {
                "$lookup": {
                    "from": "views",
                    "localField": "_id",
                    "foreignField": "post",
                    "as": "views"
                }
            },
            {"$match": {"views.user": {"$nin": [uid]}}},
            {"$project": {"_id": 1}}
        ])
    }

    async function viewPost(pid: string, uid: string) {
        if ((await viewModel.findOne({post: pid, user: uid}))) {
            return false;
        }
        viewModel.create({post: pid, user: uid, _id: uuidv4()});
        return true;
    }

    return { getUnreadPosts, viewPost };
}