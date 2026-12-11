import { discussionModel as model } from "./discussionModel";
import { v4 as uuidv4 } from "uuid";

export default function DiscussionsDao() {
    async function getDiscussionForPost(pid: string) {
        return model.aggregate([
            { $match: { post: pid } },
            {
                $lookup: {
                    from: "discussions",
                    localField: "_id",
                    foreignField: "replyTo",
                    as: "replies",
                }
            },]);
    }

    async function getReplies(did: string) {
        const replyWithReplies = await model.aggregate([
            { $match: { _id: did } },
            {
                $lookup: {
                    from: "discussions",
                    localField: "_id",
                    foreignField: "replyTo",
                    as: "replies",
                }
            },]);
        return replyWithReplies[0].replies;
    }

    async function addNewDiscussion(uid: string, pid: string, discussion: any) {
        const newId = uuidv4();
        await model.create({ body: discussion.body, post: pid, user: uid, _id: newId, resolved: false });
        return model.findById(newId);
    }

    async function addReply(uid: string, did: string, discussion: any) {
        const newId = uuidv4();
        await model.create({ body: discussion.body, replyTo: did, user: uid, _id: newId });
        return model.findById(newId);
    }

    async function editDiscussion(did: string, updates: any) {
        await model.findByIdAndUpdate(did, {$set: {body: updates.body, edited: true, posted: Date.now()}});
        return model.findById(did);
    }

    async function deleteDiscussion(did: string) {
        deleteDiscussionByLevel([did]);
    }

    async function deleteDiscussionForPost(pid) {
        const topLevelDiscussions = (await model.find({post: pid})).map((d) => d._id);
        deleteDiscussionByLevel(topLevelDiscussions);
    }

    async function deleteDiscussionByLevel(ids: string[]) {
        if (ids.length === 0) {
            return;
        }
        const nextIds = (await model.find({replyTo: {$in: ids}})).map((r) => r._id);
        await model.deleteMany({_id: {$in: ids}});
        deleteDiscussionByLevel(nextIds);
    }

    async function toggleResolved(did: string) {
        const resolvedStart = (await model.findOne({_id: did, resolved: {$exists: true}})).resolved;
        await model.findByIdAndUpdate(did, {$set: {resolved: !resolvedStart}});
        return (await model.findById(did)).resolved;
    }


    return { getDiscussionForPost, getReplies, addNewDiscussion, addReply, editDiscussion, deleteDiscussion, deleteDiscussionForPost, toggleResolved};
}