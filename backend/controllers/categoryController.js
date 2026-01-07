import multer from "multer";
import { Category } from "../models/Category.js";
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


export const createCategory = async (req, res) => {
  try {
    const { categoryName, status } = req.body;


    if (!categoryName) {
      return res.status(400).json({
        message: "Category name is required",
        success: false,
      });
    }


    const existingCategory = await Category.findOne({
      categoryName,
      userId: req.user.userId,
    });
    if (existingCategory) {
      return res.status(400).json({
        message: "Category with this name already exists",
        success: false,
      });
    }

    let imageUrl = "";
    if (req.file) {
      try {
        const result = await uploadImageBuffer(req.file.buffer, "categories");
        imageUrl = result.secure_url;
      } catch (uploadError) {
        console.error("Cloudinary upload error:", uploadError);
        return res.status(500).json({
          message: "Image upload failed",
          success: false,
        });
      }
    }


    const newCategory = new Category({
      categoryName,
      status: status || "inactive",
      imageUrl,
      userId: req.user.userId,
    });

    await newCategory.save();

    res.status(201).json({
      message: "Category created successfully",
      success: true,
      category: {
        id: newCategory._id,
        categoryName: newCategory.categoryName,
        status: newCategory.status,
        imageUrl: newCategory.imageUrl,
      },
    });
  } catch (error) {
    console.error("Create category error:", error);
    res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};


export const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find({ userId: req.user.userId }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      message: "Categories retrieved successfully",
      success: true,
      categories,
    });
  } catch (error) {
    console.error("Get categories error:", error);
    res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

// Get Category by ID
export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findOne({
      _id: id,
      userId: req.user.userId,
    });
    if (!category) {
      return res.status(404).json({
        message: "Category not found",
        success: false,
      });
    }

    res.status(200).json({
      message: "Category retrieved successfully",
      success: true,
      category,
    });
  } catch (error) {
    console.error("Get category error:", error);
    res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

// Update Category
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { categoryName, status } = req.body;

    // Validate input
    if (!categoryName) {
      return res.status(400).json({
        message: "Category name is required",
        success: false,
      });
    }

    const category = await Category.findOne({
      _id: id,
      userId: req.user.userId,
    });
    if (!category) {
      return res.status(404).json({
        message: "Category not found",
        success: false,
      });
    }

    // Check if new name conflicts with existing categories
    if (categoryName !== category.categoryName) {
      const existingCategory = await Category.findOne({
        categoryName,
        _id: { $ne: id },
        userId: req.user.userId,
      });
      if (existingCategory) {
        return res.status(400).json({
          message: "Category with this name already exists",
          success: false,
        });
      }
    }

    let imageUrl = category.imageUrl;
    if (req.file) {
      try {
        const result = await uploadImageBuffer(req.file.buffer, "categories");
        imageUrl = result.secure_url;
      } catch (uploadError) {
        console.error("Cloudinary upload error:", uploadError);
        return res.status(500).json({
          message: "Image upload failed",
          success: false,
        });
      }
    }

    // Update category
    category.categoryName = categoryName;
    category.status = status || category.status;
    category.imageUrl = imageUrl;

    await category.save();

    res.status(200).json({
      message: "Category updated successfully",
      success: true,
      category,
    });
  } catch (error) {
    console.error("Update category error:", error);
    res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

// Delete Category
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findOne({
      _id: id,
      userId: req.user.userId,
    });
    if (!category) {
      return res.status(404).json({
        message: "Category not found",
        success: false,
      });
    }

    await Category.findByIdAndDelete(id);

    res.status(200).json({
      message: "Category deleted successfully",
      success: true,
    });
  } catch (error) {
    console.error("Delete category error:", error);
    res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

// Upload middleware for categories
export const uploadCategoryImage = upload.single("image");
