import express from "express";
import {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  uploadCategoryImage,
} from "../controllers/categoryController.js";
import authenticateToken from "../middleware/authMiddleware.js";

const router = express.Router();


router.post("/", authenticateToken, uploadCategoryImage, createCategory);


router.get("/", authenticateToken, getAllCategories);


router.get("/:id", authenticateToken, getCategoryById);


router.put("/:id", authenticateToken, uploadCategoryImage, updateCategory);


router.delete("/:id", authenticateToken, deleteCategory);

export default router;
