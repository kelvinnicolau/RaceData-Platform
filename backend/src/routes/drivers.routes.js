import express from "express";
import { getDrivers } from "../controllers/drivers.controller.js";

const router = express.Router();

router.get("/", getDrivers);

export default router;

