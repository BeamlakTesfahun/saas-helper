// /src/components/TicketForm.js
import React, { useState } from "react";
import axios from "axios";

const TicketForm = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setStatus("Submitting...");

    try {
      const response = await axios.post("http://localhost:8080/api/tickets", {
        name,
        email,
        message,
      });

      // success handling
      setStatus(`Ticket created: ${response.data.ticket.ticketId}`);
      // clear form fields
      setName("");
      setEmail("");
      setMessage("");
    } catch (error) {
      // error handling
      setStatus("Error creating ticket, please try again.");
    }
  };

  return (
    <div className="ticket-form">
      <h2>Submit a Support Ticket</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="name">Name</label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="message">Message</label>
          <textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          ></textarea>
        </div>
        <button type="submit">Submit Ticket</button>
      </form>

      {status && <p>{status}</p>}
    </div>
  );
};

export default TicketForm;
