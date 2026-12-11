import { answerModel as model } from "./answerModel";
import { postModel } from "../PazzaPost/postModel";
import { v4 as uuidv4 } from "uuid";

export default function AnswersDao() {

    async function getAnswersForPost(pid: string) {
        const answers = await model.find({ post: pid });
        const student = answers.find((p) => p.type === "STUDENT");
        const instructor = answers.find((p) => p.type === "INSTRUCTOR");
        return {student, instructor};
    }

    async function getUnansweredPosts(cid) {
        return postModel.aggregate([
            { "$match": { "course": cid } },
            {
                "$lookup": {
                    "from": "answers",
                    "localField": "_id",
                    "foreignField": "post",
                    "as": "answers"
                }
            },
            {"$match": {"answers": []}},
            {"$project": {"_id": 1}}
        ]);
    }

    async function countAnswersInCourse(cid) {
        const student = (await model.find({course: cid, type: "STUDENT"})).length;
        const instructor = (await model.find({course: cid, type: "INSTRUCTOR"})).length;
        return {student, instructor};
    }

    async function countAnsweredPosts(cid) {
        return (await model.aggregate([
            {$lookup: {
                from: "posts",
                localField: "post",
                foreignField: "_id",
                as: "ogPost"
            }},
            {$match: {"ogPost.course": {$in: [cid]}}},
            {$group: {_id: {post: "$post"}}}
        ])).length;
    }

    async function postAnswer(uid, pid, answer) {
        // Check for existing answer of the same type for this post and fail if found.
        const existingAnswer = await model.find({ post: pid, type: answer.type });
        if (existingAnswer.length > 0) {
            return null;
        }
        return model.create({...answer, user: uid, post: pid, _id: uuidv4() });
    }

    // Update the answer and return the new document.
    async function updateAnswer(uid, aid, answer) {
        await model.updateOne({ _id: aid }, { $set: {...answer, user: uid, posted: Date.now(), edited: true} });
        return model.findOne({_id: aid});
    }

    async function deleteAnswer(answerId) {
        return model.findByIdAndDelete(answerId);
    }

    async function deleteAnswersForPost(pid) {
        return model.deleteMany({post: pid});
    }

    return { getAnswersForPost, getUnansweredPosts, countAnswersInCourse, countAnsweredPosts, postAnswer, updateAnswer, deleteAnswer, deleteAnswersForPost };
}