import express from "express";
import {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  uploadProductImage,
} from "../controllers/productController.js";
import authenticateToken from "../middleware/authMiddleware.js";

const router = express.Router();


router.post("/", authenticateToken, uploadProductImage, createProduct);


router.get("/", authenticateToken, getAllProducts);


router.get("/:id", authenticateToken, getProductById);


router.put("/:id", authenticateToken, uploadProductImage, updateProduct);


router.delete("/:id", authenticateToken, deleteProduct);

export default router;
