import { discussionModel as model } from "./discussionModel";
import { v4 as uuidv4 } from "uuid";

export default function DiscussionsDao() {
    async function getDiscussionForPost(pid: string) {
        return model.find({post: pid});
    }

    return { getDiscussionForPost };
}