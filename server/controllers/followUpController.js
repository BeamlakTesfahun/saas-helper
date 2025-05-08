import Ticket from "../models/Ticket.js";
import sendEmail from "../utils/sendEmail.js";

export const runFollowUpCheck = async (req, res) => {
  const apiKey = req.headers["x-api-key"];
  if (!apiKey || apiKey !== process.env.SCHEDULER_API_KEY) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now - 24 * 60 * 60 * 1000); // 24 hours ago
    const fortyEightHoursAgo = new Date(now - 48 * 60 * 60 * 1000); // 48 hours ago

    // find unresolved tickets
    const tickets = await Ticket.find({
      status: { $in: ["open", "awaitingUserResponse"] },
      createdAt: { $lte: twentyFourHoursAgo },
    });

    let processedCount = 0;
    let escalatedCount = 0;
    let followUpCount = 0;

    for (const ticket of tickets) {
      if (ticket.status === "open" && ticket.createdAt <= twentyFourHoursAgo) {
        // send follow up email and then change the status ot ticket
        try {
          await sendEmail({
            to: ticket.email,
            subject: `Follow-Up on Your Support Ticket (${ticket.ticketId})`,
            text: `Hello ${ticket.name},\n\nWe haven't received a response regarding your support ticket (ID: ${ticket.ticketId}, Issue: ${ticket.issueType}). Please provide any additional details to help us resolve your issue. If no response is received within 48 hours, this ticket may be escalated for further review.\n\nThank you.`,
          });
          ticket.status = "awaitingUserResponse";
          ticket.updatedAt = new Date();
          await ticket.save();
          followUpCount++;
          console.log(`Follow-up email sent for ticket ${ticket.ticketId}`);
        } catch (emailError) {
          console.error(
            `Failed to send follow-up email for ticket ${ticket.ticketId}:`,
            emailError
          );
        }
      } else if (
        ticket.status === "awaitingUserResponse" &&
        ticket.createdAt <= fortyEightHoursAgo
      ) {
        // escalate ticket and send email to team
        try {
          ticket.status = "escalated";
          ticket.needsHumanReview = true;
          ticket.updatedAt = new Date();
          await ticket.save();
          await sendEmail({
            to: process.env.SMTP_USER,
            subject: `Ticket ${ticket.ticketId} Escalated`,
            text: `Ticket ${ticket.ticketId} needs manual review.\n\nUser: ${ticket.email}\nName: ${ticket.name}\nIssue: ${ticket.issueType}\nMessage: ${ticket.message}`,
          });
          await sendEmail({
            to: ticket.email,
            subject: `Escalation of Your Support Ticket (${ticket.ticketId})`,
            text: `Hello ${ticket.name},\n\nYour support ticket (ID: ${ticket.ticketId}, Issue: ${ticket.issueType}) has been escalated to our support team for further review. A specialist will contact you soon.\n\nThank you.`,
          });
          escalatedCount++;
          console.log(`Escalation emails sent for ticket ${ticket.ticketId}`);
        } catch (emailError) {
          console.error(
            `Failed to send escalation email for ticket ${ticket.ticketId}:`,
            emailError
          );
        }
      }
      processedCount++;
    }

    res.status(200).json({
      message: `Processed: ${processedCount} tickets: ${followUpCount} follow-ups, ${escalatedCount} escalations.`,
    });
  } catch (error) {
    console.error("Scheduler follow-up error:", error);
    res.status(500).json({
      message: "Failed to process follow-up check.",
      error: error.message,
    });
  }
};
