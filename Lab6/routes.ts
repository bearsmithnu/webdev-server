import TodosDao from "./dao";
import type { Request } from "express";

export default function Todos(app) {
    const dao = TodosDao();


    const findTodos = async (req: Request, res) => {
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

    const updateTodo = async (req, res) => {
        try {
            const updated = await dao.updateTodo(req.body);
            res.json(updated);
        } catch {
            res.sendStatus(400);
        }
    };


    const todosApi = "/labs/lab6/todos";
    app.get(todosApi, findTodos);
    app.post(todosApi, createTodo);
    app.put(todosApi, updateTodo);
    app.get(todosApi + "/:id", findTodoById);
    app.delete(todosApi + "/:id", deleteTodo);



};