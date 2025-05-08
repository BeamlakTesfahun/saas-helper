import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    issueType: { type: String, required: true },
    status: {
      type: String,
      enum: ["open", "awaitingUserResponse", "escalated", "closed"],
      default: "open",
    },
    ticketId: { type: String, required: true, unique: true },
    needsHumanReview: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

const Ticket = mongoose.model("Ticket", ticketSchema);

export default Ticket;
