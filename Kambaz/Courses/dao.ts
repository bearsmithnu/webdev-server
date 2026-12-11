import FoldersDao from "../PazzaFolder/folderDao";
import model from "./model";
import { v4 as uuidv4 } from "uuid";


export default function CoursesDao() {
  
  function findAllCourses() {
    return model.find({}, { name: 1, description: 1, image: 1 });
  }

  const findCourseById = (courseId) => model.findById(courseId);

  const createCourse = async (course) => {
    const newCourse = { ...course, _id: uuidv4() };
    const courseDoc = await model.create(newCourse);
    // Shh, don't tell anybody.
    await FoldersDao().batchCreateFolders(courseDoc._id);
    return courseDoc;
  }

  function deleteCourse(courseId) {
    return model.findByIdAndDelete(courseId);
  }

  function updateCourse(courseId, courseUpdates) {
    return model.updateOne({ _id: courseId }, { $set: courseUpdates });
  };

  return { findAllCourses, findCourseById, createCourse, deleteCourse, updateCourse };
}
