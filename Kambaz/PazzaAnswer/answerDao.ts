import { answerModel as model } from "./answerModel";
import { postModel } from "../PazzaPost/postModel";
import { v4 as uuidv4 } from "uuid";

export default function AnswersDao() {

    async function getAnswersForPost(pid: string) {
        return model.find({ post: pid });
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

    async function postAnswer(pid, answer) {
        // Check for existing answer of the same type for this post and fail if found.
        const existingAnswer = await model.find({ post: pid, type: answer.type });
        if (existingAnswer) {
            return null;
        }
        return model.create({ ...answer, post: pid, _id: uuidv4() });
    }

    async function updateAnswer(answer) {
        return model.updateOne({ _id: answer._id }, { $set: answer });
    }

    async function deleteAnswer(answerId) {
        return model.findByIdAndDelete(answerId);
    }

    return { getAnswersForPost, getUnansweredPosts, countAnswersInCourse, postAnswer, updateAnswer, deleteAnswer };
}