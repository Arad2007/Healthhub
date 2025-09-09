class ResponseEngine {
  constructor() {
    this.responses = {
      // Greeting patterns
      greetings: {
        patterns: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'howdy'],
        responses: [
          "Hello! I'm your HealthHub assistant. How can I help you today?",
          "Hi there! Welcome to HealthHub. What can I assist you with?",
          "Greetings! I'm here to help with your healthcare needs. How may I assist you?"
        ]
      },

      // Health symptoms
      symptoms: {
        fever: {
          patterns: ['fever', 'high temperature', 'temperature'],
          responses: [
            "For fever, I recommend:\n• Rest and stay hydrated\n• Take over-the-counter fever reducers like acetaminophen if needed\n• Monitor your temperature\n• If fever is above 103°F (39.4°C) or persists for more than 3 days, please consult a doctor immediately."
          ]
        },
        headache: {
          patterns: ['headache', 'migraine', 'head pain'],
          responses: [
            "For headaches:\n• Rest in a quiet, dark room\n• Apply a cold or warm compress\n• Stay hydrated\n• Consider over-the-counter pain relief\n• If severe or persistent, consult a healthcare professional."
          ]
        },
        cough: {
          patterns: ['cough', 'coughing', 'dry cough', 'wet cough'],
          responses: [
            "For cough:\n• Stay hydrated with warm fluids\n• Use honey and lemon for soothing\n• Consider cough syrups if needed\n• If cough persists more than a week or is accompanied by high fever, seek medical attention."
          ]
        },
        stomach: {
          patterns: ['stomach pain', 'abdominal pain', 'stomach ache', 'nausea', 'vomiting'],
          responses: [
            "For stomach issues:\n• Rest your stomach with clear fluids\n• Avoid heavy or spicy foods\n• Try ginger tea for nausea\n• If pain is severe or persistent, or if you have vomiting with blood, seek immediate medical care."
          ]
        }
      },

      // Appointment booking
      appointments: {
        patterns: ['appointment', 'book', 'schedule', 'see doctor', 'consultation'],
        responses: [
          "I'd be happy to help you schedule an appointment!\n\nPlease provide:\n• Your preferred date and time\n• Type of consultation needed\n• Doctor specialty if preferred\n\nYou can also call our appointment line at (555) 123-4567 or visit our website to book online."
        ]
      },

      // Doctor information
      doctors: {
        patterns: ['doctor', 'physician', 'specialist', 'cardiologist', 'dermatologist'],
        responses: [
          "We have experienced doctors across various specialties:\n\n• General Medicine\n• Cardiology\n• Dermatology\n• Pediatrics\n• Orthopedics\n• Gynecology\n\nWould you like information about a specific specialty or to see our complete doctor directory?"
        ]
      },

      // Emergency situations
      emergency: {
        patterns: ['emergency', 'urgent', 'chest pain', 'difficulty breathing', 'severe pain', 'unconscious'],
        responses: [
          "⚠️ EMERGENCY SITUATION DETECTED ⚠️\n\nIf this is a medical emergency:\n• Call emergency services immediately: 911\n• Go to the nearest emergency room\n• Do not wait for an appointment\n\nFor HealthHub emergency: (555) 911-0000"
        ]
      },

      // Hospital services
      services: {
        patterns: ['services', 'what do you offer', 'facilities', 'departments'],
        responses: [
          "HealthHub offers comprehensive healthcare services:\n\n🏥 Medical Services:\n• 24/7 Emergency Care\n• General Medicine\n• Specialized Treatments\n• Diagnostic Services\n\n🩺 Health Programs:\n• Preventive Care\n• Health Education\n• Wellness Programs\n\n📅 Support Services:\n• Appointment Scheduling\n• Patient Portal\n• Pharmacy Services"
        ]
      },

      // Medication queries
      medication: {
        patterns: ['medicine', 'medication', 'prescription', 'drugs', 'pills'],
        responses: [
          "For medication-related questions:\n\n• Always consult your doctor or pharmacist before taking any medication\n• Never stop prescribed medications without medical advice\n• Keep medications in their original containers\n• Check expiration dates regularly\n\nFor prescription refills, please contact your healthcare provider or use our patient portal."
        ]
      },

      // General health advice
      health: {
        patterns: ['healthy', 'wellness', 'prevention', 'exercise', 'diet', 'lifestyle'],
        responses: [
          "Great question about healthy living!\n\nKey wellness tips:\n• Eat a balanced diet rich in fruits and vegetables\n• Exercise regularly (150 minutes/week)\n• Get adequate sleep (7-9 hours/night)\n• Stay hydrated\n• Manage stress through relaxation techniques\n• Regular health check-ups\n\nWould you like specific advice for any health concern?"
        ]
      },

      // Contact information
      contact: {
        patterns: ['contact', 'phone', 'address', 'location', 'hours'],
        responses: [
          "HealthHub Contact Information:\n\n📞 Phone: (555) 123-4567\n📍 Address: 123 Health Street, Medical City, MC 12345\n🕒 Hours: 24/7 Emergency, Clinic: Mon-Fri 8AM-8PM, Sat-Sun 9AM-5PM\n📧 Email: info@healthhub.com\n🌐 Website: www.healthhub.com"
        ]
      },

      // Default responses
      default: [
        "I'm here to help with your healthcare questions. Could you please provide more details about what you're looking for?",
        "I can assist you with health information, appointment scheduling, and general healthcare questions. How can I help you today?",
        "HealthHub is committed to your well-being. What specific healthcare information or service do you need assistance with?"
      ]
    };
  }

  // Find matching response based on user input
  findResponse(message) {
    const lowerMessage = message.toLowerCase();

    // Check for emergency keywords first
    if (this.matchesPattern(lowerMessage, this.responses.emergency.patterns)) {
      return this.getRandomResponse(this.responses.emergency.responses);
    }

    // Check greeting patterns
    if (this.matchesPattern(lowerMessage, this.responses.greetings.patterns)) {
      return this.getRandomResponse(this.responses.greetings.responses);
    }

    // Check appointment patterns
    if (this.matchesPattern(lowerMessage, this.responses.appointments.patterns)) {
      return this.getRandomResponse(this.responses.appointments.responses);
    }

    // Check doctor patterns
    if (this.matchesPattern(lowerMessage, this.responses.doctors.patterns)) {
      return this.getRandomResponse(this.responses.doctors.responses);
    }

    // Check service patterns
    if (this.matchesPattern(lowerMessage, this.responses.services.patterns)) {
      return this.getRandomResponse(this.responses.services.responses);
    }

    // Check medication patterns
    if (this.matchesPattern(lowerMessage, this.responses.medication.patterns)) {
      return this.getRandomResponse(this.responses.medication.responses);
    }

    // Check health patterns
    if (this.matchesPattern(lowerMessage, this.responses.health.patterns)) {
      return this.getRandomResponse(this.responses.health.responses);
    }

    // Check contact patterns
    if (this.matchesPattern(lowerMessage, this.responses.contact.patterns)) {
      return this.getRandomResponse(this.responses.contact.responses);
    }

    // Check symptom-specific patterns
    for (const [symptom, data] of Object.entries(this.responses.symptoms)) {
      if (this.matchesPattern(lowerMessage, data.patterns)) {
        return this.getRandomResponse(data.responses);
      }
    }

    // Return default response if no match found
    return this.getRandomResponse(this.responses.default);
  }

  // Check if message matches any pattern
  matchesPattern(message, patterns) {
    return patterns.some(pattern => message.includes(pattern));
  }

  // Get random response from array
  getRandomResponse(responses) {
    return responses[Math.floor(Math.random() * responses.length)];
  }

  // Get all available topics
  getAvailableTopics() {
    return Object.keys(this.responses).filter(key => key !== 'default');
  }
}

export default ResponseEngine;
