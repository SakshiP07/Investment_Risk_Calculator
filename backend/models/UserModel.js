import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const CalculationSchema = new mongoose.Schema(
  {
    inputs: {
      investmentAmount: Number,
      riskTolerance: Number,
      volatility: Number,
      timeHorizonYears: Number,
    },
    result: {
      riskScore: Number,
      recommendedAllocation: {
        stocks: Number,
        bonds: Number,
        cash: Number,
      },
      category: String,
    },
  },
  { timestamps: true }
);

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    calculations: [CalculationSchema],
  },
  { timestamps: true }
);

UserSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

UserSchema.statics.hashPassword = async function (password) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

export const User = mongoose.model('User', UserSchema);
