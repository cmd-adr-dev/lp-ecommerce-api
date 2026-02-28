import { Router } from "express";
import path from "path";
import { paths } from "../utils/paths.js";

const router = Router();

/** Dashboard: eine Seite, Auth über LocalStorage + Cookie (vom Frontend gesetzt) */
const dashboardPath = path.join(paths.public, "dashboard.html");

router.get(["/", "/dashboard"], (_req, res) => {
  res.sendFile(dashboardPath);
});

export default router;
