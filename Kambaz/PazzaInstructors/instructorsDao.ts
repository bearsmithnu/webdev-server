import usersModel from "../Users/model";

export default function InstructorsDao() {

    async function getCourseInstructors(cid: string) {
        return usersModel.aggregate([
            {
                "$lookup": {
                    "from": "instructors",
                    "localField": "_id",
                    "foreignField": "user",
                    "as": "instructors"
                }
            },
            {"$match": {"instructors.course": cid}},
            {"$project": {"_id": 1, "firstName": 1, "lastName": 1}}
        ]);
    }

    return { getCourseInstructors };
}