import Address from "../model/Address.js";

// GET /api/addresses (protected)
export const getAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({ user: req.user.id }).sort({
      isDefault: -1,
      createdAt: -1,
    });
    return res.status(200).json({
      success: true,
      count: addresses.length,
      data: addresses,
    });
  } catch (error) {
    console.error("Get addresses error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load saved addresses.",
    });
  }
};

// POST /api/addresses (protected)
export const createAddress = async (req, res) => {
  try {
    const label = String(req.body.label || "Home").trim();
    const fullName = String(req.body.fullName || "").trim();
    const phone = String(req.body.phone || "").trim();
    const street = String(req.body.street || "").trim();
    const city = String(req.body.city || "").trim();
    const state = String(req.body.state || "Odisha").trim();
    const pincode = String(req.body.pincode || "").trim();
    let isDefault = Boolean(req.body.isDefault);

    if (!fullName || !street || !city) {
      return res.status(400).json({
        success: false,
        message: "Recipient name, street address, and city are required.",
      });
    }

    const count = await Address.countDocuments({ user: req.user.id });
    if (count === 0) isDefault = true;

    if (isDefault) {
      await Address.updateMany({ user: req.user.id }, { isDefault: false });
    }

    const address = await Address.create({
      user: req.user.id,
      label: ["Home", "Office", "Site", "Other"].includes(label) ? label : "Home",
      fullName,
      phone,
      street,
      city,
      state,
      pincode,
      isDefault,
    });

    return res.status(201).json({
      success: true,
      message: "Address saved successfully.",
      data: address,
    });
  } catch (error) {
    console.error("Create address error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to save address.",
    });
  }
};

// PUT /api/addresses/:id (protected)
export const updateAddress = async (req, res) => {
  try {
    const existing = await Address.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    const label = req.body.label !== undefined ? String(req.body.label).trim() : existing.label;
    const fullName = req.body.fullName !== undefined ? String(req.body.fullName).trim() : existing.fullName;
    const phone = req.body.phone !== undefined ? String(req.body.phone).trim() : existing.phone;
    const street = req.body.street !== undefined ? String(req.body.street).trim() : existing.street;
    const city = req.body.city !== undefined ? String(req.body.city).trim() : existing.city;
    const state = req.body.state !== undefined ? String(req.body.state).trim() : existing.state;
    const pincode = req.body.pincode !== undefined ? String(req.body.pincode).trim() : existing.pincode;
    const isDefault = req.body.isDefault !== undefined ? Boolean(req.body.isDefault) : existing.isDefault;

    if (!fullName || !street || !city) {
      return res.status(400).json({
        success: false,
        message: "Recipient name, street address, and city are required.",
      });
    }

    if (isDefault) {
      await Address.updateMany(
        { user: req.user.id, _id: { $ne: existing._id } },
        { isDefault: false }
      );
    }

    existing.label = ["Home", "Office", "Site", "Other"].includes(label) ? label : "Home";
    existing.fullName = fullName;
    existing.phone = phone;
    existing.street = street;
    existing.city = city;
    existing.state = state;
    existing.pincode = pincode;
    existing.isDefault = isDefault;
    await existing.save();

    return res.status(200).json({
      success: true,
      message: "Address updated successfully.",
      data: existing,
    });
  } catch (error) {
    console.error("Update address error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update address.",
    });
  }
};

// PATCH /api/addresses/:id/default (protected)
export const setDefaultAddress = async (req, res) => {
  try {
    const existing = await Address.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    await Address.updateMany({ user: req.user.id }, { isDefault: false });
    existing.isDefault = true;
    await existing.save();

    return res.status(200).json({
      success: true,
      message: "Default address updated.",
      data: existing,
    });
  } catch (error) {
    console.error("Set default address error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to set default address.",
    });
  }
};

// DELETE /api/addresses/:id (protected)
export const deleteAddress = async (req, res) => {
  try {
    const deleted = await Address.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    if (deleted.isDefault) {
      const nextOne = await Address.findOne({ user: req.user.id }).sort({ createdAt: -1 });
      if (nextOne) {
        nextOne.isDefault = true;
        await nextOne.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully.",
    });
  } catch (error) {
    console.error("Delete address error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete address.",
    });
  }
};
