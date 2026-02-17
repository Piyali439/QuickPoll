const mongoose = require("mongoose");

const optionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  votes: {
    type: Number,
    default: 0
  }
});

const pollSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300
    },
    options: {
      type: [optionSchema],
      validate: [
        (val) => val.length >= 2,
        "Poll must have at least 2 options"
      ]
    },
    uniqueLink: {
      type: String,
      unique: true,
      required: true
    },
    voters: [
      {
        type: String // hashed IP
      }
    ],
    expiresAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Poll", pollSchema);
