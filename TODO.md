# TODO: Add Payment Option in Appointment Page

## Frontend (appointment.html)
- [ ] Add a new step (step 4) in the appointment form for payment details.
- [ ] Add UI elements for payment option selection (e.g., credit card, PayPal, etc.) and payment input fields.
- [ ] Update form navigation to include the new payment step.
- [ ] Update form submission to include payment info in the appointment data.

## Backend
- [ ] Extend Appointment model (models/Appointment.js) to include payment-related fields (payment status, method, transaction id).
- [ ] Add API endpoint in patientController.js to handle appointment creation with payment info.
- [ ] Add route in app.js for the new appointment creation API.

## Integration & Testing
- [ ] Connect frontend form submission to backend API.
- [ ] Test end-to-end appointment booking with payment.
- [ ] Simulate payment success for demonstration.
