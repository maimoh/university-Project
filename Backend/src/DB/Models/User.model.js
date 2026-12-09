import mongoose from "mongoose";

export const gender = { male: "male", female: "female" };
export const role = { student: "student", moderator: "moderator" };

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    minlength: [2, "Min length is 2 characters"],
    maxlength: [25, "Max length is 25 characters"],
    required: [true, "First name is required"]
  },
  lastName: {
    type: String,
    minlength: [2, "Min length is 2 characters"],
    maxlength: [25, "Max length is 25 characters"],
    required: [true, "Last name is required"]
  },
  university: {
    type: String,
    required: [true, "University is required"],
    trim: true
  },
  password: {
    type: String,
    required: [true, "The password is required"]
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
  
  },
  age: {
    type: String
  },
  gender: {
    type: String,
    enum: {
      values: Object.values(gender),
      message: "{VALUE} is not supported"
    },
    default: gender.male
  },
  phone: {
    type: String
  },
  bio: {
    type: String,
    maxlength: [500, "About Me cannot exceed 500 characters"],
    trim: true
  },
  profileImage:{
    type: String
  },
role: {
  type: String,
  enum: {
    values: Object.values(role),
    message: "{VALUE} is not supported"
  },
  default: role.student
},
  confirmEmail: {
    type: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual Full Name Property
userSchema.virtual("fullName")
  .set(function (value) {
    const [firstName, lastName] = value?.split(" ") || [];
    this.set({ firstName, lastName });
  })
  .get(function () {
    return `${this.firstName || ""} ${this.lastName || ""}`.trim();
  });

export const UserModel = mongoose.models.User || mongoose.model("User", userSchema);
UserModel.syncIndexes()