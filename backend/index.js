import express from "express";
import mysql from "mysql2/promise";
import cors from "cors";
import nodemailer from "nodemailer";

const app = express();
app.use(cors());
app.use(express.json());

// -----------------------------
// MySQL connection
// -----------------------------
const dbConfig = {
  host: "localhost",
  user: "root",
  password: "Sanmaychavan@22",
  database: "insurance_db",
};

let db;
async function initDb() {
  try {
    db = await mysql.createConnection(dbConfig);
    console.log("✅ MySQL Connected...");
  } catch (err) {
    console.error("❌ MySQL connection failed:", err);
    process.exit(1);
  }
}
initDb();

// -----------------------------
// Nodemailer transporter
// -----------------------------
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,      // SSL port
  secure: true,   // true for port 465
  auth: {
    user: "sanmaychavan22@gmail.com",   // your Gmail
    pass: "jzuv iqjm hujj krbh",        // your App Password
  },
});

// Verify connection configuration
transporter.verify(function (error, success) {
  if (error) {
    console.error("❌ SMTP Connection Error:", error);
  } else {
    console.log("✅ SMTP Ready to Send Emails");
  }
});

// -----------------------------
// API endpoint
// -----------------------------
app.post("/api/insurance", async (req, res) => {
  const {
    fullName,
    dob,
    mobile,
    email,
    nomineeName,
    nomineeDob,
    relationship,
  } = req.body;

  try {
    // Insert into DB
    const sql =
      "INSERT INTO insurance_forms (fullName, dob, mobile, email, nomineeName, nomineeDob, relationship) VALUES (?, ?, ?, ?, ?, ?, ?)";
    const values = [fullName, dob, mobile, email, nomineeName, nomineeDob, relationship];
    await db.execute(sql, values);

    // Email to user
    const mailOptionsUser = {
      from: '"Insurance Team" <sanmaychavan22@gmail.com>',
      to: email,
      subject: "Insurance Form Submitted",
      html: `<p>Hi ${fullName},</p>
             <p>Your insurance form has been successfully submitted.</p>
             <p>Nominee: ${nomineeName} (${relationship})</p>
             <p>Thank you!</p>`,
    };

    // Email to admin
    const mailOptionsAdmin = {
      from: '"Insurance App" <sanmaychavan22@gmail.com>',
      to: "sanmaychavan22@gmail.com", // Admin email
      subject: "New Insurance Form Submitted",
      html: `<p>A new insurance form has been submitted:</p>
             <p>User: ${fullName} (${email}, ${mobile})</p>
             <p>Nominee: ${nomineeName} (${relationship})</p>
             <p>Date of Birth: ${dob}</p>
             <p>Nominee DOB: ${nomineeDob}</p>`,
    };

    // Send emails
    await transporter.sendMail(mailOptionsUser);
    await transporter.sendMail(mailOptionsAdmin);

    res.json({ message: "Form submitted and emails sent successfully!" });
  } catch (err) {
    console.error("❌ Error:", err);
    res.status(500).json({ message: "Database or email error", error: err.message });
  }
});

// -----------------------------
// Start server
// -----------------------------
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
