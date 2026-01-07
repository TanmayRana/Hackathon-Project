import multer from "multer";
import { SubCategory } from "../models/SubCategory.js";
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

export const uploadSubCategoryImage = upload.single("image");


export const createSubCategory = async (req, res) => {
  try {
    const { subCategoryName, categoryId, status } = req.body;

    if (!subCategoryName || !categoryId) {
      return res.status(400).json({
        success: false,
        message: "subCategoryName and categoryId are required",
      });
    }


    const category = await Category.findOne({
      _id: categoryId,
      userId: req.user.userId,
    });
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    let imageUrl = "";
    if (req.file) {
      try {
        const result = await uploadImageBuffer(
          req.file.buffer,
          "subcategories"
        );
        imageUrl = result.secure_url;
      } catch (uploadError) {
        console.error("Cloudinary upload error (subCategory):", uploadError);
        return res.status(500).json({
          success: false,
          message: "Image upload failed",
        });
      }
    }

    const newSubCategory = new SubCategory({
      subCategoryName,
      categoryId,
      status: status || "inactive",
      imageUrl,
      userId: req.user.userId,
    });

    await newSubCategory.save();

    return res.status(201).json({
      success: true,
      message: "Subcategory created successfully",
      subCategory: newSubCategory,
    });
  } catch (error) {
    console.error("Create subcategory error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


export const getAllSubCategories = async (req, res) => {
  try {
    const { categoryId } = req.query;

    const filter = { userId: req.user.userId };
    if (categoryId) {
      filter.categoryId = categoryId;
    }

    const subCategories = await SubCategory.find(filter)
      .populate("categoryId", "categoryName status")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Subcategories retrieved successfully",
      subCategories,
    });
  } catch (error) {
    console.error("Get subcategories error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get single SubCategory by ID
export const getSubCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const subCategory = await SubCategory.findOne({
      _id: id,
      userId: req.user.userId,
    }).populate("categoryId", "categoryName status");

    if (!subCategory) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Subcategory retrieved successfully",
      subCategory,
    });
  } catch (error) {
    console.error("Get subcategory error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Update SubCategory
export const updateSubCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { subCategoryName, categoryId, status } = req.body;

    const subCategory = await SubCategory.findOne({
      _id: id,
      userId: req.user.userId,
    });
    if (!subCategory) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found",
      });
    }

    if (categoryId) {
      const category = await Category.findOne({
        _id: categoryId,
        userId: req.user.userId,
      });
      if (!category) {
        return res.status(404).json({
          success: false,
          message: "Category not found",
        });
      }
      subCategory.categoryId = categoryId;
    }

    if (subCategoryName) subCategory.subCategoryName = subCategoryName;
    if (status) subCategory.status = status;

    if (req.file) {
      try {
        const result = await uploadImageBuffer(
          req.file.buffer,
          "subcategories"
        );
        subCategory.imageUrl = result.secure_url;
      } catch (uploadError) {
        console.error("Cloudinary upload error (subCategory):", uploadError);
        return res.status(500).json({
          success: false,
          message: "Image upload failed",
        });
      }
    }

    await subCategory.save();

    return res.status(200).json({
      success: true,
      message: "Subcategory updated successfully",
      subCategory,
    });
  } catch (error) {
    console.error("Update subcategory error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Delete SubCategory
export const deleteSubCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const subCategory = await SubCategory.findOne({
      _id: id,
      userId: req.user.userId,
    });
    if (!subCategory) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found",
      });
    }

    await SubCategory.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Subcategory deleted successfully",
    });
  } catch (error) {
    console.error("Delete subcategory error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
