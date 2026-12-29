import Testimonial from "../model/testimonialModel.js";

export const createTestimonial = async (req, res) => {
  try {
    const { name, email, phone, city, text, rating } = req.body;

    if (!name?.trim() || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Please enter your name.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || "").trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (!text?.trim() || text.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: "Please write at least 10 characters.",
      });
    }

    const numRating = Number(rating);
    if (!numRating || numRating < 1 || numRating > 5) {
      return res.status(400).json({
        success: false,
        message: "Please select a rating between 1 and 5.",
      });
    }

    // Always saved as Draft when submitted from Frontend
    const testimonial = await Testimonial.create({
      name: name.trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone || "").trim(),
      city: String(city || "").trim(),
      text: text.trim(),
      rating: numRating,
      status: "Draft",
    });

    res.status(201).json({
      success: true,
      message: "Thank you! Your testimonial has been submitted for review.",
      data: {
        _id: testimonial._id,
        name: testimonial.name,
        city: testimonial.city,
        rating: testimonial.rating,
        text: testimonial.text,
        status: testimonial.status,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to submit testimonial",
    });
  }
};

export const getTestimonials = async (req, res) => {
  try {
    const isPublic = req.query.published === "true";
    const filter = isPublic ? { status: "Published" } : {};

    // Never expose private email/phone to public Frontend requests
    const query = Testimonial.find(filter).sort({ createdAt: -1 });
    if (isPublic) {
      query.select("-email -phone");
    }

    const items = await query;

    res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch testimonials",
    });
  }
};

export const toggleTestimonialStatus = async (req, res) => {
  try {
    const item = await Testimonial.findById(req.params.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found",
      });
    }

    const requested = req.body?.status;
    item.status =
      requested === "Published" || requested === "Draft"
        ? requested
        : item.status === "Published"
        ? "Draft"
        : "Published";

    await item.save();

    res.status(200).json({
      success: true,
      message: `Testimonial marked as ${item.status}`,
      data: item,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update status",
    });
  }
};

export const deleteTestimonial = async (req, res) => {
  try {
    const deleted = await Testimonial.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Testimonial deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to delete testimonial",
    });
  }
};
