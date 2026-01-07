import express from "express";
import {
  createSubCategory,
  getAllSubCategories,
  getSubCategoryById,
  updateSubCategory,
  deleteSubCategory,
  uploadSubCategoryImage,
} from "../controllers/subCategoryController.js";
import authenticateToken from "../middleware/authMiddleware.js";

const router = express.Router();


router.post("/", authenticateToken, uploadSubCategoryImage, createSubCategory);


router.get("/", authenticateToken, getAllSubCategories);


router.get("/:id", authenticateToken, getSubCategoryById);


router.put(
  "/:id",
  authenticateToken,
  uploadSubCategoryImage,
  updateSubCategory
);


router.delete("/:id", authenticateToken, deleteSubCategory);

export default router;
