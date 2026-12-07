import AnswersDao from "../PazzaAnswer/answerDao";
import PostsDao from "./postDao";
import DiscussionsDao from "../PazzaDiscussion/discussionDao";
import FoldersDao from "../PazzaFolder/folderDao";
import InstructorsDao from "../PazzaInstructors/instructorsDao";
import ViewsDao from "../PazzaView/viewDao";


export default function PazzaRoutes(app) {
    const answersDao = AnswersDao();
    const postsDao = PostsDao();
    const discussionsDao = DiscussionsDao();
    const foldersDao = FoldersDao();
    const instructorsDao = InstructorsDao();
    const viewsDao = ViewsDao();

    const getCourseOverview = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        const uid = currentUser._id;
        const cid = req.params.cid;

        const unread = (await viewsDao.getUnreadPosts(cid, uid)).length;
        const unanswered = (await answersDao.getUnansweredPosts(cid)).length;
        const totalPosts = (await postsDao.countAllCoursePosts(cid, uid));
        const totalAnswers = await answersDao.countAnswersInCourse(cid);
        res.json({unread, unanswered, totalPosts, totalAnswers});
    }

    const getAllCoursePosts = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        res.json(await postsDao.getAllCoursePosts(req.params.cid, currentUser._id));
    }

    const getUnreadPosts = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        res.json(await viewsDao.getUnreadPosts(req.params.cid, currentUser._id));
    }

    const getPostById = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        res.json(await postsDao.getPostById(req.params.pid, currentUser._id));
    }

    const getPostFolders = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        res.json(await postsDao.getPostFolders(req.params.pid));
    }

    const createPost = async (req, res) => {const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        res.json(await postsDao.createPost(req.params.cid, req.body, currentUser._id));
    }

    const answerPost = async (req, res) => {
        res.json(await answersDao.postAnswer(req.params.pid, req.body));
    }

    const editPost = async (req, res) => {
        res.json(await postsDao.editPost(req.params.pid, req.body));
    }

    const deletePost = async (req, res) => {
        res.json(await postsDao.deletePost(req.params.pid));
    }

    const viewPost = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        if (await viewsDao.viewPost(req.params.cid, currentUser._id)) {
            res.sendStatus(200);
        } else {
            res.sendStatus(204);
        }
    }

    const getCourseFolders = async (req, res) => {
        res.json(await foldersDao.getCourseFolders(req.params.cid, req.session.currentUser));
    }

    const getCourseInstructors = async (req, res) => {
        res.json(await instructorsDao.getCourseInstructors(req.params.cid));
    }

    const getPostsInFolder = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        res.json(await postsDao.getPostsInFolder(req.params.cid, req.params.fid, currentUser._id));
    }


    const createFolder = async (req, res) => {
        res.json(await foldersDao.createFolder(req.params.cid, req.body));
    }

    const renameFolder = async (req, res) => {
        res.json(await foldersDao.renameFolder(req.params.cid, req.params.fid, req.body));
    }
    const deleteFolder = async (req, res) => {
        res.json(await foldersDao.deleteFolder(req.params.cid, req.params.fid));
    }

    const getPostAnswers = async (req, res) => {
        res.json(await answersDao.getAnswersForPost(req.params.pid));
    }

    const getPostDiscussion = async (req, res) => {
        res.json(await discussionsDao.getDiscussionForPost(req.params.pid))
    }


    app.get("/pazza/course/:cid", getAllCoursePosts);
    app.post("/pazza/course/:cid/new", createPost);
    app.get("/pazza/course/:cid/overview", getCourseOverview);
    app.get("/pazza/course/:cid/instructors", getCourseInstructors);
    app.get("/pazza/course/:cid/unreads", getUnreadPosts);
    app.get("/pazza/course/:cid/folders", getCourseFolders);
    app.post("/pazza/course/:cid/folders", createFolder);
    app.get("/pazza/course/:cid/folder/:fid", getPostsInFolder);
    app.put("/pazza/course/:cid/folder/:fid", renameFolder);
    app.delete("/pazza/course/:cid/folder/:fid", deleteFolder);


    app.get("/pazza/post/:pid", getPostById);
    app.put("/pazza/post/:pid", editPost);
    app.delete("/pazza/post/:pid", deletePost);
    app.get("/pazza/post/:pid/folders", getPostFolders);
    app.post("/pazza/post/:pid/view", viewPost);
    app.post("/pazza/post/:pid/answer", answerPost)
    app.get("/pazza/post/:pid/answers", getPostAnswers);
    app.get("/pazza/post/:pid/discussion", getPostDiscussion);

}