import EnrollmentsDao from "./dao";

export default function EnrollmentsRoutes(app) {
    const dao = EnrollmentsDao();

    const enroll = async (req, res) => {
        let { uid, cid } = req.params;
        if (uid === "current") {
            uid = req.session["currentUser"]._id;
        }
        const status = await dao.enrollUserInCourse(uid, cid);
        res.send(status);
    };

    const unenroll = async (req, res) => {
        let { uid, cid } = req.params;
        if (uid === "current") {
            uid = req.session["currentUser"]._id;
        }
        const status = await dao.unenrollUserFromCourse(uid, cid);
        res.send(status);
    };

    const findCoursesForEnrolledUser = async (req, res) => {
        let { uid } = req.params;
        if (uid === "current") {
            const currentUser = req.session["currentUser"];
            if (!currentUser) {
                res.sendStatus(401);
                return;
            }
            uid = currentUser._id;
        }
        const courses = await dao.findCoursesForUser(uid);
        res.json(courses);
    };

    const findEnrollmentsInCourse = async (req, res) => {
        const { cid } = req.params;
        const enrollments = await dao.findEnrollmentsInCourse(cid);
        res.json(enrollments.map((e) => e.user));
    };


    app.get("/api/courses/:cid/people", findEnrollmentsInCourse);
    app.get("/api/courses/:cid/users", findEnrollmentsInCourse);
    app.get("/api/users/:uid/courses", findCoursesForEnrolledUser);
    app.post("/api/users/:uid/courses/:cid", enroll);
    app.delete("/api/users/:uid/courses/:cid", unenroll);

}