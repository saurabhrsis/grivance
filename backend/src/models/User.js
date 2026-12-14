import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    userId: { type: String, required: true, unique: true, trim: true, index: true },
    userName: { type: String, required: true, trim: true },
    password: { type: String, required: true, select: false, minlength: 6 },
    email: { type: String, trim: true, lowercase: true, index: true },
    mobileNumber: { type: String, trim: true, index: true },
    userType: {
      type: String,
      enum: ["Admin", "User", "Customer Care", "Super User"],
      default: "User",
      index: true,
    },
    departmentId: { type: String, trim: true, index: true },
    subDepartmentId: { type: String, trim: true, index: true },
    postId: { type: String, trim: true },
    level: { type: Number, default: 0 },
    designation: { type: String, trim: true },
    profileImage: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: "user" }
);

userSchema.index({ departmentId: 1, subDepartmentId: 1, level: 1 });

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model("User", userSchema);
