import nodemailer from "nodemailer";

import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  service: "Gmail",
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

// verify transporter configuration
transporter.verify((error, success) => {
  if (error) {
    console.error("Error with transporter configuration:", error);
  } else {
    console.log("Transporter is ready to send emails");
  }
});

const sendEmail = async ({ to, subject, text }) => {
  const mailOptions = {
    from: process.env.SMTP_USER,
    to,
    subject,
    text,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent:", info.response);
    return info;
  } catch (error) {
    console.error("Email error:", error);
    throw new Error(`Failed to send email: ${error.message}`);
  }
};

export default sendEmail;
