import multer from "multer";
import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";
import { SubCategory } from "../models/SubCategory.js";
import { uploadImageBuffer } from "../utils/cloudinary.js";


const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"), false);
    }
  },
});

export const uploadProductImage = upload.single("image");


export const createProduct = async (req, res) => {
  try {
    const { ProductName, category, subCategory, status } = req.body;

    if (!ProductName || !category || !subCategory) {
      return res.status(400).json({
        success: false,
        message: "ProductName, category and subCategory are required",
      });
    }


    const categoryDoc = await Category.findOne({
      _id: category,
      userId: req.user.userId,
    });
    if (!categoryDoc) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const subCategoryDoc = await SubCategory.findOne({
      _id: subCategory,
      userId: req.user.userId,
    });
    if (!subCategoryDoc) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found",
      });
    }

    let image = "";
    if (req.file) {
      try {
        const result = await uploadImageBuffer(req.file.buffer, "products");
        image = result.secure_url;
      } catch (uploadError) {
        console.error("Cloudinary upload error (product):", uploadError);
        return res.status(500).json({
          success: false,
          message: "Image upload failed",
        });
      }
    }

    const newProduct = new Product({
      ProductName,
      category,
      subCategory,
      image,
      image,
      status: status || "inactive",
      userId: req.user.userId,
    });

    await newProduct.save();

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product: newProduct,
    });
  } catch (error) {
    console.error("Create product error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get all Products
export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find({ userId: req.user.userId })
      .populate("category", "categoryName status")
      .populate("subCategory", "subCategoryName status")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Products retrieved successfully",
      products,
    });
  } catch (error) {
    console.error("Get products error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get Product by ID
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findOne({
      _id: id,
      userId: req.user.userId,
    })
      .populate("category", "categoryName status")
      .populate("subCategory", "subCategoryName status");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product retrieved successfully",
      product,
    });
  } catch (error) {
    console.error("Get product error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Update Product
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { ProductName, category, subCategory, status } = req.body;

    const product = await Product.findOne({
      _id: id,
      userId: req.user.userId,
    });
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (category) {
      const categoryDoc = await Category.findOne({
        _id: category,
        userId: req.user.userId,
      });
      if (!categoryDoc) {
        return res.status(404).json({
          success: false,
          message: "Category not found",
        });
      }
      product.category = category;
    }

    if (subCategory) {
      const subCategoryDoc = await SubCategory.findOne({
        _id: subCategory,
        userId: req.user.userId,
      });
      if (!subCategoryDoc) {
        return res.status(404).json({
          success: false,
          message: "Subcategory not found",
        });
      }
      product.subCategory = subCategory;
    }

    if (ProductName) product.ProductName = ProductName;
    if (status) product.status = status;

    if (req.file) {
      try {
        const result = await uploadImageBuffer(req.file.buffer, "products");
        product.image = result.secure_url;
      } catch (uploadError) {
        console.error("Cloudinary upload error (product):", uploadError);
        return res.status(500).json({
          success: false,
          message: "Image upload failed",
        });
      }
    }

    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update product error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Delete Product
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findOne({
      _id: id,
      userId: req.user.userId,
    });
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await Product.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete product error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
