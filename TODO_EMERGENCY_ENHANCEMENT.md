# Emergency Call Enhancement Plan

## Overview
Enhance the existing emergency call feature (911) in the HMS to include backend logging, better user experience, and integration with the system.

## Current State
- Emergency buttons in patient-dashboard.html and doctor-connect.html
- Simple confirmation dialog followed by tel:911 call
- No logging or tracking of emergency calls
- Static emergency contact numbers displayed

## Planned Enhancements

### 1. Backend Logging
- [ ] Create EmergencyLog model in models/EmergencyLog.js
- [ ] Add API endpoint to log emergency calls
- [ ] Store patient ID, timestamp, location (if available), urgency level

### 2. Frontend Improvements
- [ ] Modify emergencyContact() and callEmergency() functions
- [ ] Add API call to log emergency before dialing 911
- [ ] Show loading indicator during logging
- [ ] Add success/error feedback

### 3. Additional Features
- [ ] Add emergency call history in patient dashboard
- [ ] Notify nearby doctors/admins of emergency calls
- [ ] Add option to share location if emergency is selected
- [ ] Integrate with chatbot for emergency triage

### 4. UI Enhancements
- [ ] Make emergency buttons more prominent with better styling
- [ ] Add emergency hotline numbers dynamically from backend
- [ ] Add quick emergency access from all pages

## Implementation Steps

1. **Create EmergencyLog Model** ✅
   - Define schema with patientId, timestamp, location, urgency, status

2. **Backend API Development** ✅
   - Create POST /api/emergency/log endpoint
   - Implement logging logic with patient authentication

3. **Frontend Updates** ✅
   - Update JavaScript functions in patient-dashboard.html and doctor-connect.html
   - Add async API calls before tel:911
   - Handle API response and show appropriate feedback

4. **Testing**
   - Test emergency logging functionality
   - Verify 911 call still works after changes
   - Test error handling when API fails

5. **Additional Features**
   - Implement emergency history view
   - Add notification system for doctors
   - Enhance emergency contact management

## Dependencies
- MongoDB for storing emergency logs
- Patient authentication system
- Notification system (existing)

## Risk Assessment
- Ensure 911 call functionality is never broken
- Handle API failures gracefully (still allow 911 call)
- Maintain user privacy in emergency logging
