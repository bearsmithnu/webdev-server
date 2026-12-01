import AssignmentsDao from "./dao";
export default function AssignmentRoutes(app) {
    const dao = AssignmentsDao();
    const findAssignmentsForCourse = async (req, res) => {
        res.json(await dao.findAssignmentsForCourse(req.params.cid));
    };
    const createAssignmentForCourse = async (req, res) => {
        res.json(await dao.createAssignment({
            ...req.body,
            course: req.params.cid,
        }));
    };
    const updateAssignment = async (req, res) => {
        res.json(await dao.updateAssignment(req.params.aid, req.body));
    };
    const deleteAssignment = async (req, res) => {
        res.json(await dao.deleteAssignment(req.params.aid));       
    };
    
    const findAssignmentById = async (req, res) => {
        res.json(await dao.findAssignmentById(req.params.aid));
    }

    app.get("/api/courses/:cid/assignments", findAssignmentsForCourse);
    app.post("/api/courses/:cid/assignments", createAssignmentForCourse);
    app.get("/api/assignments/:aid", findAssignmentById);
    app.put("/api/assignments/:aid", updateAssignment);
    app.delete("/api/assignments/:aid", deleteAssignment);
}