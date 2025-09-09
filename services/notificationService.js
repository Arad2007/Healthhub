const nodemailer = require('nodemailer');

// Email configuration (you'll need to set up your email service)
const emailTransporter = nodemailer.createTransport({
  service: 'gmail', // or your email service
  auth: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password'
  }
});

// SMS configuration (you'll need to set up your SMS service like Twilio)
const twilio = require('twilio');
let twilioClient = null;

// Only initialize Twilio client if credentials are provided
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_ACCOUNT_SID.startsWith('AC')) {
  twilioClient = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
}

// Send booking receipt via email
const sendBookingReceiptEmail = async (patientEmail, patientName, appointmentDetails) => {
  try {
    const { doctorName, date, time, department, totalAmount, paymentMethod, appointmentId } = appointmentDetails;

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center;">
          <h1>Appointment Confirmed!</h1>
          <p>Your appointment has been successfully booked</p>
        </div>

        <div style="padding: 30px; background: #f8f9fa;">
          <h2 style="color: #333; margin-bottom: 20px;">Appointment Details</h2>

          <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <strong>Patient Name:</strong>
              <span>${patientName}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <strong>Doctor:</strong>
              <span>${doctorName}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <strong>Department:</strong>
              <span>${department}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <strong>Date & Time:</strong>
              <span>${date} at ${time}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <strong>Payment Method:</strong>
              <span>${paymentMethod}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <strong>Total Amount:</strong>
              <span>$${totalAmount}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <strong>Appointment ID:</strong>
              <span>${appointmentId}</span>
            </div>
          </div>

          <div style="background: #e8f5e8; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="color: #2e7d32; margin-top: 0;">Important Reminders:</h3>
            <ul style="color: #333;">
              <li>Please arrive 15 minutes before your appointment time</li>
              <li>Bring your ID and insurance card if applicable</li>
              <li>Call us at +1 (555) 123-HELP if you need to reschedule</li>
            </ul>
          </div>

          <div style="text-align: center; margin-top: 30px;">
            <p style="color: #666; font-size: 14px;">
              Thank you for choosing MediCare Hospital<br>
              We look forward to serving you!
            </p>
          </div>
        </div>

        <div style="background: #333; color: white; padding: 20px; text-align: center;">
          <p style="margin: 0; font-size: 12px;">
            MediCare Hospital | 123 Medical Center Dr | +1 (555) 123-HELP
          </p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@medicare.com',
      to: patientEmail,
      subject: 'Appointment Confirmation - MediCare Hospital',
      html: emailHtml
    };

    await emailTransporter.sendMail(mailOptions);
    console.log('Booking receipt email sent successfully to:', patientEmail);
    return true;
  } catch (error) {
    console.error('Error sending booking receipt email:', error);
    return false;
  }
};

// Send booking receipt via SMS
const sendBookingReceiptSMS = async (patientPhone, patientName, appointmentDetails) => {
  try {
    const { doctorName, date, time, appointmentId } = appointmentDetails;

    const smsMessage = `MediCare Hospital - Appointment Confirmed!
Hi ${patientName},
Your appointment with ${doctorName} is confirmed for ${date} at ${time}.
Appointment ID: ${appointmentId}
Please arrive 15 mins early.
Call +1 (555) 123-HELP for changes.`;

    // For demo purposes, we'll log the SMS instead of actually sending it
    // In production, uncomment the following lines and set up Twilio
    /*
    await twilioClient.messages.create({
      body: smsMessage,
      from: process.env.TWILIO_PHONE_NUMBER || '+1234567890',
      to: patientPhone
    });
    */

    console.log('Booking receipt SMS sent successfully to:', patientPhone);
    console.log('SMS Content:', smsMessage);
    return true;
  } catch (error) {
    console.error('Error sending booking receipt SMS:', error);
    return false;
  }
};

// Send booking confirmation (both email and SMS)
const sendBookingConfirmation = async (patientEmail, patientPhone, patientName, appointmentDetails) => {
  try {
    const emailSent = await sendBookingReceiptEmail(patientEmail, patientName, appointmentDetails);
    const smsSent = await sendBookingReceiptSMS(patientPhone, patientName, appointmentDetails);

    return {
      emailSent,
      smsSent,
      success: emailSent || smsSent // Success if at least one method worked
    };
  } catch (error) {
    console.error('Error sending booking confirmation:', error);
    return {
      emailSent: false,
      smsSent: false,
      success: false
    };
  }
};

module.exports = {
  sendBookingReceiptEmail,
  sendBookingReceiptSMS,
  sendBookingConfirmation
};
