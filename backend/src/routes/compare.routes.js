import express from "express";
import { compareDrivers } from "../controllers/compare.controller.js";

const router = express.Router();

router.get("/", compareDrivers);

export default router;

