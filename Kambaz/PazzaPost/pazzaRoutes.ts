import AnswersDao from "../PazzaAnswer/answerDao";
import PostsDao from "./postDao";
import DiscussionsDao from "../PazzaDiscussion/discussionDao";
import FoldersDao from "../PazzaFolder/folderDao";
import ViewsDao from "../PazzaView/viewDao";
import EnrollmentsDao from "../Enrollments/dao";


export default function PazzaRoutes(app) {
    const answersDao = AnswersDao();
    const postsDao = PostsDao();
    const discussionsDao = DiscussionsDao();
    const foldersDao = FoldersDao();
    const viewsDao = ViewsDao();
    const enrollmentsDao = EnrollmentsDao();

    const userIsInstructor = (currentUser: any) => {
        return currentUser && ["ADMIN", "FACULTY", "TA"].includes(currentUser.role);
    }

    const getCourseOverview = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        const uid = currentUser._id;
        const cid = req.params.cid;

        const unread = await viewsDao.countUnreadInCourse(cid, uid);
        const totalPosts = await viewsDao.countAllPosts(cid, uid, userIsInstructor(currentUser));
        const unanswered = totalPosts - (await answersDao.countAnsweredPosts(cid));
        const totalAnswers = await answersDao.countAnswersInCourse(cid);
        const enrolled = (await enrollmentsDao.getEnrolledBrief(cid)).length;
        res.json({ unread, unanswered, totalPosts, totalAnswers, enrolled });
    }

    const getCourseUsers = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        res.json(await enrollmentsDao.getEnrolledBrief(req.params.cid));
    }


    // POSTS -----------------------------------------------------------------------------

    const getAllCoursePosts = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }

        res.json(await viewsDao.getAllPosts(req.params.cid, currentUser._id, userIsInstructor(currentUser)));
    }

        const getPostsInFolder = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }

        const posts = await viewsDao.getPostsInFolder(req.params.fid, currentUser._id, userIsInstructor(currentUser));
        res.json(posts);
    }

    const getPostById = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        const folders = await foldersDao.getPostFolders(req.params.pid);
        const views = await viewsDao.countViews(req.params.pid);
        const post = await postsDao.getPostById(req.params.pid, currentUser._id, userIsInstructor(currentUser));
        const instructorPost = userIsInstructor(post.user);
        res.json({...post, views, folders, instructorPost});
    }

    const createPost = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        const uid = currentUser._id;
        const newPostId = await postsDao.createPost(req.params.cid, req.body, uid);

        await foldersDao.postInFolders(newPostId, req.body.folders);
        res.json(postsDao.getPostById(newPostId, currentUser._id, userIsInstructor(currentUser)));
    }

    const editPost = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }

        const uid = currentUser._id;
        const pid = req.params.pid;

        // Validate that the user can edit this post.
        const originalPoster = await postsDao.postedBy(pid);
        if (!(userIsInstructor(uid) || uid === originalPoster)) {
            res.sendStatus(401);
            return;
        }
        
        
        await foldersDao.updateFolders(pid, req.body.folders);

        res.json(await postsDao.editPost(pid, req.body));
    }

    const deletePost = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        const pid = req.params.pid;
        await answersDao.deleteAnswersForPost(pid);
        await discussionsDao.deleteDiscussionForPost(pid);
        await viewsDao.deleteViewsOnPost(pid);
        await foldersDao.deletePostedIns(pid);
        res.json(await postsDao.deletePost(pid));
    }

    const viewPost = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        res.json(await viewsDao.viewPost(req.params.pid, currentUser._id));
    }


    // FOLDERS -----------------------------------------------------------------------------
    
    const getCourseFolders = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }

        // Get all the folders, then all the unread counts by folder.
        const courseFolders = await foldersDao.getCourseFolders(req.params.cid);
        const unreads = await viewsDao.countUnreadsInFolders(currentUser._id, courseFolders.map((f) => f._id));
        const foldersWithUnreads = [];
        // Merge the two arrays.
        for (let i = 0; i < courseFolders.length; i += 1) {
            const folderId = courseFolders[i]._id;
            foldersWithUnreads.push({
                _id: courseFolders[i]._id,
                title: courseFolders[i].title,
                unread: (unreads.find((u) => u._id === folderId)?.unread ?? 0)
            });
        }
        res.json(foldersWithUnreads);
    }


    const createFolder = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!userIsInstructor(currentUser)) {
            res.sendStatus(401);
        }
        res.json(await foldersDao.createFolder(req.params.cid, req.body.folder));
    }

    const editFolder = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!userIsInstructor(currentUser)) {
            res.sendStatus(401);
        }
        res.json(await foldersDao.editFolder(req.params.fid, req.body));
    }

    const deleteFolders = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!(userIsInstructor(currentUser))) {
            res.sendStatus(401);
        }

        await foldersDao.deleteFolders(req.body.folders);
        res.json(await foldersDao.getCourseFolders(req.body.course));
    }

    // ANSWERS -----------------------------------------------------------------------------

    const getPostAnswers = async (req, res) => {
        res.json(await answersDao.getAnswersForPost(req.params.pid));
    }

    const answerPost = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        res.json(await answersDao.postAnswer(currentUser._id, req.params.pid, req.body));
    }

    const editAnswer = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        res.json(await answersDao.updateAnswer(currentUser._id, req.params.aid, req.body));
    }
    
    const deleteAnswer = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        // Check that request matched and deleted a document.
        if (await answersDao.deleteAnswer(req.params.aid)) {
            res.sendStatus(204);
        }
        else {
            res.sendStatus(400);
        };
    }

    // DISCUSSION -----------------------------------------------------------------------------

    const getPostDiscussion = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        res.json(await discussionsDao.getDiscussionForPost(req.params.pid))
    }

    const getDiscussionReplies = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        res.json(await discussionsDao.getReplies(req.params.did))
    }

    const addNewDiscussion = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        const discussion = await discussionsDao.addNewDiscussion(currentUser._id, req.params.pid, req.body);
        res.json({...discussion, replies: []});
    }

    const addReply = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        const reply = await discussionsDao.addReply(currentUser._id, req.params.did, req.body);
        res.json({...reply, replies: []});
    }

    const editDiscussion = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        res.json(await discussionsDao.editDiscussion(req.params.did, req.body));
    }

    const deleteDiscussion = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        res.json(await discussionsDao.deleteDiscussion(req.params.did));
    }

    const toggleResolved = async (req, res) => {
        res.json(await discussionsDao.toggleResolved(req.params.did));
    }

    const batchCreateFolders = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
        }
        res.json(await foldersDao.batchCreateFolders(req.params.cid));
    }


    app.get("/pazza/course/:cid", getAllCoursePosts);
    app.post("/pazza/course/:cid", createPost);
    app.get("/pazza/course/:cid/overview", getCourseOverview);
    app.get("/pazza/course/:cid/users", getCourseUsers);
    
    app.get("/pazza/course/:cid/folders", getCourseFolders);
    app.post("/pazza/course/:cid/folders", createFolder);

    app.delete("/pazza/folders", deleteFolders);
    app.put("/pazza/folders/:fid", editFolder);
    app.get("/pazza/folders/:fid", getPostsInFolder);

    app.get("/pazza/post/:pid", getPostById);
    app.put("/pazza/post/:pid", editPost);
    app.delete("/pazza/post/:pid", deletePost);
    app.post("/pazza/post/:pid/view", viewPost);
    app.post("/pazza/post/:pid/answer", answerPost);
    app.get("/pazza/post/:pid/answers", getPostAnswers);

    app.get("/pazza/post/:pid/discussion", getPostDiscussion);
    app.post("/pazza/post/:pid/discussion", addNewDiscussion);
    app.post("/pazza/discussion/:did", addReply);
    app.put("/pazza/discussion/:did", editDiscussion);
    app.delete("/pazza/discussion/:did", deleteDiscussion);
    app.get("/pazza/discussion/:did/replies", getDiscussionReplies);
    app.post("/pazza/discussion/:did/resolved", toggleResolved);

    app.put("/pazza/answer/:aid", editAnswer);
    app.delete("/pazza/answer/:aid", deleteAnswer);

    //app.get("/pazza/course/:cid/wipefolders", batchCreateFolders);

}