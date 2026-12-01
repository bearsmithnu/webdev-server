import ModulesDao from "./dao";
export default function ModuleRoutes(app) {
    const dao = ModulesDao();

    const findModulesForCourse = async (req, res) => {
        const { courseId } = req.params;
        res.json(await dao.findModulesForCourse(courseId));
    };

    const createModuleForCourse = async (req, res) => {
        const { courseId } = req.params;
        const module = { ...req.body, course: courseId };
        res.json(await dao.createModule(module));
    };

    const deleteModule = async (req, res) => {
        const { moduleId } = req.params;
        await dao.deleteModule(moduleId);
        res.sendStatus(200);
    };

    const updateModule = async (req, res) => {
        const { moduleId } = req.params;
        res.json(await dao.updateModule(moduleId, req.body));
    };

    app.get("/api/courses/:courseId/modules", findModulesForCourse);
    app.post("/api/courses/:courseId/modules", createModuleForCourse);
    app.put("/api/modules/:moduleId", updateModule);
    app.delete("/api/modules/:moduleId", deleteModule);
}