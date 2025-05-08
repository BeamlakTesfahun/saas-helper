import axios from "axios";

const classifyIssue = async (message) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing");
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`;

  const payload = {
    contents: [
      {
        parts: [
          {
            text: `Classify this customer support message: "${message}"`,
          },
        ],
      },
    ],
  };

  try {
    const { data } = await axios.post(endpoint, payload);

    const responseText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.toLowerCase() || "";

    //console.log(responseText);
    const isPayment =
      responseText.includes("payment") ||
      message.toLowerCase().includes("payment");

    const needsReview =
      responseText.includes("unclear") ||
      message.toLowerCase().includes("urgent");

    const result = {
      issueType: isPayment ? "Billing" : "General Inquiry",
      needsHumanReview: needsReview,
    };

    // console.log("Gemini classification result:", result);
    return result;
  } catch (error) {
    console.error("Gemini API error:", error?.response?.data || error.message);
    throw new Error("Failed to classify message");
  }
};

export default classifyIssue;
