
import { Router } from "express";

import {
  createUOM,
  getAllUOM,
  getUOMById,
  updateUOM,
  deleteUOM,
} from "../controller/uom.controller.js";

const uomRouter = Router();

uomRouter.get("/", getAllUOM);
uomRouter.get("/:id", getUOMById);
uomRouter.post("/", createUOM);
uomRouter.put("/:id", updateUOM);
uomRouter.delete("/:id", deleteUOM);

export default uomRouter;
