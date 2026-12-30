import Team from "../model/teamModel.js";
import { uploadFileToR2, removeUploadedFile } from "../middleware/upload.js";

const processTeamImage = async (file) => uploadFileToR2(file, "team");

export const createMember = async (req, res) => {
  try {
    const { name, designation, phone, email, status } = req.body;

    if (!name?.trim() || !designation?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Team member name and designation are required",
      });
    }

    if (!/^[0-9]{10}$/.test(String(phone || "").trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit contact number",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    let imageUrl = "";
    if (req.file && req.file.buffer) {
      imageUrl = await processTeamImage(req.file);
    }

    const member = await Team.create({
      name: name.trim(),
      designation: designation.trim(),
      phone: String(phone).trim(),
      email: String(email).trim().toLowerCase(),
      image: imageUrl,
      status: status === "Draft" ? "Draft" : "Published",
    });

    res.status(201).json({
      success: true,
      message: "Team member added successfully",
      data: member,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to add team member",
    });
  }
};

export const getMembers = async (req, res) => {
  try {
    const filter = {};
    if (req.query.published === "true") {
      filter.status = "Published";
    }
    const members = await Team.find(filter).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: members.length,
      data: members,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch team members",
    });
  }
};

export const getMemberById = async (req, res) => {
  try {
    const member = await Team.findById(req.params.id);
    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Team member not found",
      });
    }
    res.status(200).json({ success: true, data: member });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch team member",
    });
  }
};

export const updateMember = async (req, res) => {
  try {
    const existing = await Team.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Team member not found",
      });
    }

    const { name, designation, phone, email, removeImage, status } = req.body;

    if (name !== undefined && !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Team member name cannot be empty",
      });
    }

    if (designation !== undefined && !designation.trim()) {
      return res.status(400).json({
        success: false,
        message: "Designation cannot be empty",
      });
    }

    if (phone !== undefined && !/^[0-9]{10}$/.test(String(phone).trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit contact number",
      });
    }

    if (email !== undefined && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    let nextImage = existing.image;
    if (req.file && req.file.buffer) {
      const uploadedPath = await processTeamImage(req.file);
      removeUploadedFile(existing.image);
      nextImage = uploadedPath;
    } else if (removeImage === "true") {
      removeUploadedFile(existing.image);
      nextImage = "";
    }

    existing.name = name !== undefined ? name.trim() : existing.name;
    existing.designation = designation !== undefined ? designation.trim() : existing.designation;
    existing.phone = phone !== undefined ? String(phone).trim() : existing.phone;
    existing.email = email !== undefined ? String(email).trim().toLowerCase() : existing.email;
    existing.image = nextImage;
    if (status === "Published" || status === "Draft") {
      existing.status = status;
    }

    const updatedMember = await existing.save();

    res.status(200).json({
      success: true,
      message: "Team member updated successfully",
      data: updatedMember,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update team member",
    });
  }
};

export const toggleMemberStatus = async (req, res) => {
  try {
    const member = await Team.findById(req.params.id);
    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Team member not found",
      });
    }

    const requested = req.body?.status;
    member.status =
      requested === "Published" || requested === "Draft"
        ? requested
        : member.status === "Published"
        ? "Draft"
        : "Published";

    await member.save();

    res.status(200).json({
      success: true,
      message: `Team member marked as ${member.status}`,
      data: member,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update status",
    });
  }
};

export const deleteMember = async (req, res) => {
  try {
    const deletedMember = await Team.findByIdAndDelete(req.params.id);
    if (!deletedMember) {
      return res.status(404).json({
        success: false,
        message: "Team member not found",
      });
    }

    removeUploadedFile(deletedMember.image);

    res.status(200).json({
      success: true,
      message: "Team member deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to delete team member",
    });
  }
};
