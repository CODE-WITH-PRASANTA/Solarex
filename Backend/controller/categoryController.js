import BlogCategory from "../model/categoryModel.js";

const toSlug = (value = "") =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

export const createCategory = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    const slug = toSlug(req.body.slug || name);
    const existing = await BlogCategory.findOne({ $or: [{ name }, { slug }] });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "A category with this name already exists",
      });
    }

    const category = await BlogCategory.create({
      name,
      slug,
      description: req.body.description?.trim() || "",
      status: req.body.status === "Inactive" ? "Inactive" : "Active",
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to create category",
    });
  }
};

export const getCategories = async (req, res) => {
  try {
    const filter = {};
    if (req.query.active === "true") {
      filter.status = "Active";
    }
    const categories = await BlogCategory.find(filter).sort({ name: 1 });
    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch categories",
    });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const category = await BlogCategory.findById(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    if (req.body.name !== undefined) {
      const nextName = req.body.name.trim();
      if (!nextName) {
        return res.status(400).json({
          success: false,
          message: "Category name cannot be empty",
        });
      }
      category.name = nextName;
      category.slug = toSlug(req.body.slug || nextName);
    }

    if (req.body.description !== undefined) {
      category.description = req.body.description.trim();
    }

    if (req.body.status === "Active" || req.body.status === "Inactive") {
      category.status = req.body.status;
    }

    await category.save();

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update category",
    });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const deleted = await BlogCategory.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to delete category",
    });
  }
};
