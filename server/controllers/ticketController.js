import Ticket from "../models/Ticket.js";
import classifyIssue from "../utils/geminiAPI.js";
import sendEmail from "../utils/sendEmail.js";

export const createTicket = async (req, res) => {
  const { name, email, message } = req.body;

  try {
    // classify issue
    const classification = await classifyIssue(message);

    // create ticket
    const newTicket = new Ticket({
      name,
      email,
      message,
      issueType: classification.issueType,
      needsHumanReview: classification.needsHumanReview || false,
      ticketId: `TICKET-${Date.now()}`,
    });

    await newTicket.save();

    // send email
    await sendEmail({
      to: email,
      subject: "Your Support Ticket Has Been Created",
      text: `Hello ${name},\n\nYour support ticket (ID: ${newTicket.ticketId}) has been created and classified as: "${newTicket.issueType}". We will get back to you shortly.\n\nThank you.`,
    });

    res.status(201).json({
      message: "Inquiry received and ticket created.",
      ticket: newTicket,
    });
  } catch (error) {
    console.error("Error handling inquiry:", error);
    res
      .status(500)
      .json({ message: "Failed to process inquiry.", error: error.message });
  }
};
