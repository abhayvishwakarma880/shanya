
import UOM from "../models/uom.model.js";

// Create UOM
export const createUOM = async (req, res) => {
  try {
    const { title } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "UOM title is required",
      });
    }

    const existingUOM = await UOM.findOne({
      title: { $regex: `^${title.trim()}$`, $options: "i" },
    });

    if (existingUOM) {
      return res.status(409).json({
        success: false,
        message: "UOM already exists",
      });
    }

    const uom = await UOM.create({
      title: title.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "UOM created successfully",
      data: uom,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All UOM
export const getAllUOM = async (req, res) => {
  try {
    const { search, isActive, page = 1, limit = 10 } = req.query;

    const filter = {};

    if (search) {
      filter.title = { $regex: search, $options: "i" };
    }

    if (isActive !== undefined) {
      filter.isActive = isActive === "true";
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [uoms, total] = await Promise.all([
      UOM.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      UOM.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "UOM list fetched successfully",
      data: uoms,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get UOM By ID
export const getUOMById = async (req, res) => {
  try {
    const uom = await UOM.findById(req.params.id);

    if (!uom) {
      return res.status(404).json({
        success: false,
        message: "UOM not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "UOM fetched successfully",
      data: uom,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update UOM
export const updateUOM = async (req, res) => {
  try {
    const { title, isActive } = req.body;

    const uom = await UOM.findById(req.params.id);

    if (!uom) {
      return res.status(404).json({
        success: false,
        message: "UOM not found",
      });
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: "UOM title cannot be empty",
        });
      }

      const existingUOM = await UOM.findOne({
        _id: { $ne: req.params.id },
        title: { $regex: `^${title.trim()}$`, $options: "i" },
      });

      if (existingUOM) {
        return res.status(409).json({
          success: false,
          message: "UOM title already exists",
        });
      }

      uom.title = title.trim();
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be a boolean",
        });
      }

      uom.isActive = isActive;
    }

    await uom.save();

    return res.status(200).json({
      success: true,
      message: "UOM updated successfully",
      data: uom,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete UOM
export const deleteUOM = async (req, res) => {
  try {
    const uom = await UOM.findById(req.params.id);

    if (!uom) {
      return res.status(404).json({
        success: false,
        message: "UOM not found",
      });
    }

    await UOM.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: "UOM deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
