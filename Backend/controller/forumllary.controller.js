
import mongoose from "mongoose";
import Forumllary from "../models/forumllary.model.js";
import UOM from "../models/uom.model.js";

// Helper: Escape search regex
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Create Forumllary
export const createForumllary = async (req, res) => {
  try {
    const { itemName, uomId, mrpPerUnit } = req.body;

    if (!itemName?.trim() || !uomId || mrpPerUnit === undefined) {
      return res.status(400).json({
        success: false,
        message: "Item name, UOM and MRP per unit are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(uomId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid UOM ID",
      });
    }

    const uom = await UOM.findOne({
      _id: uomId,
      isActive: true,
    });

    if (!uom) {
      return res.status(404).json({
        success: false,
        message: "Active UOM not found",
      });
    }

    const mrp = Number(mrpPerUnit);

    if (!Number.isFinite(mrp) || mrp < 0) {
      return res.status(400).json({
        success: false,
        message: "MRP must be a valid non-negative number",
      });
    }

    const forumllary = await Forumllary.create({
      itemName: itemName.trim(),
      uomId,
      mrpPerUnit: mrp,
    });

    const data = await Forumllary.findById(forumllary._id)
      .populate("uomId");

    return res.status(201).json({
      success: true,
      message: "Forumllary created successfully",
      data,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Forumllary (Search + Filter + Pagination)
export const getAllForumllary = async (req, res) => {
  try {
    const {
      search,
      uomId,
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(100, Math.max(1, Number(limit) || 10));

    const filter = {};

    if (search?.trim()) {
      filter.itemName = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };
    }

    if (uomId) {
      if (!mongoose.Types.ObjectId.isValid(uomId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid UOM ID",
        });
      }

      filter.uomId = uomId;
    }

    const skip = (currentPage - 1) * pageLimit;

    const [data, total] = await Promise.all([
      Forumllary.find(filter)
        .populate("uomId", "title isActive")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit),

      Forumllary.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Forumllary list fetched successfully",
      data,
      pagination: {
        total,
        page: currentPage,
        limit: pageLimit,
        totalPages: Math.ceil(total / pageLimit),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Forumllary
export const getForumllaryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Forumllary ID",
      });
    }

    const data = await Forumllary.findById(id)
      .populate("uomId", "title isActive");

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Forumllary not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Forumllary fetched successfully",
      data,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Forumllary
export const updateForumllary = async (req, res) => {
  try {
    const { id } = req.params;
    const { itemName, uomId, mrpPerUnit } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Forumllary ID",
      });
    }

    const forumllary = await Forumllary.findById(id);

    if (!forumllary) {
      return res.status(404).json({
        success: false,
        message: "Forumllary not found",
      });
    }

    if (itemName !== undefined) {
      if (typeof itemName !== "string" || !itemName.trim()) {
        return res.status(400).json({
          success: false,
          message: "Item name cannot be empty",
        });
      }

      forumllary.itemName = itemName.trim();
    }

    if (uomId !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(uomId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid UOM ID",
        });
      }

      const uom = await UOM.findOne({
        _id: uomId,
        isActive: true,
      });

      if (!uom) {
        return res.status(404).json({
          success: false,
          message: "Active UOM not found",
        });
      }

      forumllary.uomId = uomId;
    }

    if (mrpPerUnit !== undefined) {
      const mrp = Number(mrpPerUnit);

      if (!Number.isFinite(mrp) || mrp < 0) {
        return res.status(400).json({
          success: false,
          message: "MRP must be a valid non-negative number",
        });
      }

      forumllary.mrpPerUnit = mrp;
    }

    await forumllary.save();

    const data = await Forumllary.findById(id)
      .populate("uomId", "title isActive");

    return res.status(200).json({
      success: true,
      message: "Forumllary updated successfully",
      data,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Forumllary
export const deleteForumllary = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Forumllary ID",
      });
    }

    const data = await Forumllary.findByIdAndDelete(id);

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Forumllary not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Forumllary deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
