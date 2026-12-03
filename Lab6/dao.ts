import model from "./model";
import { v4 as uuidv4} from "uuid";

export default function TodosDao() {
    const findAllTodos = async () => {
        const allTodos = await model.find();
        return allTodos;
    };

    const findCompletedTodos = async () => {
        const completed = await model.find({completed: true});
        return completed;
    };

    const findTodoById = async (todoId) => {
        const todo = await model.findById(todoId);
        return todo;
    };

    const createTodo = async (todo) => {
        const newTodo = await model.create({...todo, _id: uuidv4(), completed: false});
        return newTodo;
    }

    const deleteTodoById = async (todoId) => {
        try {
            await model.deleteOne({_id: todoId});
            return true;
        } catch {
            return false;
        }
    };

    const updateTodo = async (todo) => {
        await model.updateOne({_id: todo._id}, { $set: todo});
        return await model.findById(todo._id);
    };


    return { findAllTodos, findCompletedTodos, findTodoById, createTodo, deleteTodoById, updateTodo };

};