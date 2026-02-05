import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,       // ✅ Unique email constraint
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,      // ✅ Password won't be returned in queries by default
    },

    role: {
      type: String,
      enum: ["user", "moderator", "admin"],
      default: "user",
    },

    skills: [String],
  },
  { timestamps: true }     // ✅ Automatically adds createdAt and updatedAt
);

// ✅ Removed duplicate index line
// userSchema.index({ email: 1 });

export default mongoose.model("User", userSchema);
