import model from "./model";

export default function EnrollmentsDao() {

    async function findCoursesForUser(userId) {
        const enrollments = await model.find({ user: userId }).populate("course");
        return enrollments.map((enrollment) => enrollment.course);
    };

    function findEnrollmentsInCourse(courseId) {
        return model.find({ course: courseId }).populate("user");
    };

    function enrollUserInCourse(userId, courseId) {
        return model.create({
            user: userId,
            course: courseId,
            _id: `${userId}-${courseId}`,
        });
    }
    function unenrollUserFromCourse(user, course) {
        return model.deleteOne({ user, course });
    }

    function unenrollAllUsersFromCourse(courseId) {
        return model.deleteMany({ course: courseId });
    }

    async function getEnrolledBrief(cid: string) {
        return (await model.aggregate([
            {$match: {course: cid}},
            {$lookup: {
                from: "users",
                localField: "user",
                foreignField: "_id",
                as: "user"
            }},
            {$unwind: {path: "$user"}}
        ])).map((s) => ({_id: s.user._id, name: `${s.user.firstName} ${s.user.lastName}`}));
    }

    return { findCoursesForUser, findEnrollmentsInCourse, enrollUserInCourse, unenrollUserFromCourse, unenrollAllUsersFromCourse, getEnrolledBrief};
}

