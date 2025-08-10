import React, { useState } from "react";

const ContactForm = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSent(false);

    try {
      const res = await fetch("http://ec2-54-92-150-94.compute-1.amazonaws.com/api/contact/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || "Something went wrong");
      }

      setSent(true);
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      console.error("Contact form error:", err);
      setError("Failed to send message. Try again.");
    }
  };

  return (
    <div className="w-[90vw] max-w-md text-white">
      <h2 className="text-2xl font-semibold mb-4 text-center">Contact Us</h2>
      {sent ? (
        <p className="text-green-400 text-center">Message sent successfully!</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="name"
            placeholder="Your Name"
            value={form.name}
            onChange={handleChange}
            required
            className="w-full rounded-md bg-neutral-800 p-3 text-sm focus:outline-none"
          />
          <input
            type="email"
            name="email"
            placeholder="Your Email"
            value={form.email}
            onChange={handleChange}
            required
            className="w-full rounded-md bg-neutral-800 p-3 text-sm focus:outline-none"
          />
          <textarea
            name="message"
            placeholder="Your Message"
            value={form.message}
            onChange={handleChange}
            required
            rows={4}
            className="w-full rounded-md bg-neutral-800 p-3 text-sm focus:outline-none"
          />
          <button
            type="submit"
            className="w-full rounded-md bg-blue-600 py-2 font-medium hover:bg-blue-700 transition"
          >
            Send
          </button>
          {error && <p className="text-red-400 text-center">{error}</p>}
        </form>
      )}
    </div>
  );
};

export default ContactForm;
