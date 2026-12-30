import AdminProfile from "../model/profileModel.js";
import { uploadFileToR2, removeUploadedFile } from "../middleware/upload.js";

const processAvatar = async (file) => uploadFileToR2(file, "profile");

const getOrCreateProfile = async () => {
  let profile = await AdminProfile.findOne();
  if (!profile) {
    profile = await AdminProfile.create({});
  }
  return profile;
};

export const getProfile = async (req, res) => {
  try {
    const profile = await getOrCreateProfile();
    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to load profile",
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const profile = await getOrCreateProfile();

    if (req.file && req.file.buffer) {
      const nextAvatar = await processAvatar(req.file);
      removeUploadedFile(profile.avatar);
      profile.avatar = nextAvatar;
    } else if (req.body.removeAvatar === "true") {
      removeUploadedFile(profile.avatar);
      profile.avatar = "";
    }

    const fields = ["fullName", "role", "email", "phone", "company", "location", "bio"];
    for (const field of fields) {
      if (req.body[field] !== undefined) {
        profile[field] = String(req.body[field]).trim();
      }
    }

    await profile.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: profile,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update profile",
    });
  }
};
