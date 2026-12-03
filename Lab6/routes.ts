import TodosDao from "./dao";

export default function Lab6(app) {
    const dao = TodosDao();

    const getStatus = async (req, res) => {
        const isSet = process.env.DATABASE_CONNECTION_STRING !== undefined;
        if (!isSet) {
            res.json({"mongo": false, "database": "not configured", "note": "DATABASE_CONNECTION_STRING is not set."});
        } else {
            const response = await dao.findAllTodos();

            if (response) {
                res.json({"mongo": true, "database": "configured"});
            } else {
                res.json({"mongo": false, "database": "not configured"});
            }
        }
    }

    const findTodos = async (req, res) => {
        const { completed } = req.query;
        try {

            if (completed === "true") {
                const comps = await dao.findCompletedTodos();
                res.json(comps);
            }
            else {
                const dos = await dao.findAllTodos();
                res.json(dos);
            }
        } catch {
            res.sendStatus(400);
        }
    }

    const findTodoById = async (req, res) => {
        const { id } = req.params;
        try {
            const todo = await dao.findTodoById(id);
            res.json(todo);
        } catch {
            res.sendStatus(400);
        }
    };

    const createTodo = async (req, res) => {
        try {
            const newTodo = await dao.createTodo(req.body);
            res.json(newTodo);
        } catch {
            res.sendStatus(400);
        }
    };

    const deleteTodo = async (req, res) => {
        const { id } = req.params;
        try {
            const deleted = await dao.deleteTodoById(id);
            if (deleted) {
                res.sendStatus(204);
            }
            else {
                res.sendStatus(200);
            };
        } catch {
            res.sendStatus(400);
        }
    };

    const deleteTodoNoPath = async (req, res) => {
        const { _id } = req.body;
        try {
            const deleted = await dao.deleteTodoById(_id);
            if (deleted) {
                res.sendStatus(204);
            }
            else {
                res.sendStatus(200);
            };
        } catch {
            res.sendStatus(400);
        }
    };

    const updateTodo = async (req, res) => {
        try {
            const updated = await dao.updateTodo(req.body);
            res.json(updated);
        } catch {
            res.sendStatus(400);
        }
    };


    const todosApi = "/lab6/todos";
    app.get(todosApi, findTodos);
    app.post(todosApi, createTodo);
    app.put(todosApi, updateTodo);
    // Maybe this will fix the problem?
    app.delete(todosApi, deleteTodoNoPath);
    app.get(todosApi + "/:id", findTodoById);
    app.delete(todosApi + "/:id", deleteTodo);
    app.get("/lab6/status", getStatus);



};