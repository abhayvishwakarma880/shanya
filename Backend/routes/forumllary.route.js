
import { Router } from "express";

import {
  createForumllary,
  getAllForumllary,
  getForumllaryById,
  updateForumllary,
  deleteForumllary,
} from "../controller/forumllary.controller.js";

const forumllaryRouter = Router();

forumllaryRouter.get("/", getAllForumllary);
forumllaryRouter.get("/:id", getForumllaryById);
forumllaryRouter.post("/", createForumllary);
forumllaryRouter.put("/:id", updateForumllary);
forumllaryRouter.delete("/:id", deleteForumllary);

export default forumllaryRouter;
