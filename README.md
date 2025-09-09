# HealthHub Medical - Hospital Management System

## 📋 Project Overview

HealthHub Medical is a comprehensive healthcare management system designed to provide modern medical services through an intuitive web platform. The system integrates cutting-edge technology with compassionate patient care, offering features ranging from appointment booking to AI-powered medical assistance.

## 🚀 Key Features

### Frontend Features
- **Responsive Website**: Modern, mobile-friendly design with intuitive navigation
- **Patient Portal**: User registration and account management
- **Appointment System**: Online booking with real-time availability
- **AI Medical Assistant**: 24/7 chatbot for medical guidance
- **Service Catalog**: Comprehensive medical services listing
- **Doctor Profiles**: Detailed information about medical professionals
- **Emergency Services**: 24/7 emergency contact information

### Backend Features
- **RESTful API**: Node.js and Express server
- **Database Management**: MongoDB with Mongoose ODM
- **AI Integration**: OpenAI API for medical chatbot
- **User Authentication**: Secure registration and login system
- **Conversation Logging**: Database storage for chatbot interactions

## 🛠️ Technology Stack

### Frontend
- **HTML5**: Semantic markup and structure
- **CSS3**: Modern styling with responsive design
- **JavaScript**: Interactive functionality
- **Font Awesome**: Icon library
- **Google Fonts**: Typography

### Backend
- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **MongoDB**: NoSQL database
- **Mongoose**: Object Data Modeling
- **OpenAI API**: AI-powered chatbot
- **CORS**: Cross-origin resource sharing
- **dotenv**: Environment variables

## 📁 Project Structure

```
hms/
├── Frontend Files/
│   ├── index.html          # Main landing page
│   ├── about.html          # About us page
│   ├── service.html        # Services page
│   ├── doctor.html         # Doctors page
│   ├── appointment.html    # Appointment booking
│   ├── login.html          # Patient login
│   ├── contactus.html      # Contact page
│   ├── style.css          # Main stylesheet
│   └── script.js          # Main JavaScript
├── Backend Files/
│   ├── app.js             # Main server (user registration)
│   ├── chatbot/
│   │   ├── server.js      # Chatbot server
│   │   └── package.json   # Chatbot dependencies
│   ├── models/
│   │   └── User.js        # User model
│   └── package.json       # Main dependencies
├── Assets/
│   └── image/             # Images and logos
└── Documentation/
    ├── project_report.html # Comprehensive project report
    └── project_report.pdf  # PDF version of report
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB Atlas account or local MongoDB instance
- OpenAI API key
- Modern web browser

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd hms
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd chatbot && npm install && cd ..
   ```

3. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```
   MONGODB_URI=your_mongodb_connection_string
   OPENAI_API_KEY=your_openai_api_key
   PORT=3000
   ```

4. **Start the application**
   ```bash
   # Start main server
   node app.js
   
   # Start chatbot server (in separate terminal)
   cd chatbot && npm start
   ```

5. **Access the application**
   Open your browser and navigate to `http://localhost:3000`

## 📊 Key Statistics

- **Years of Service**: 20+ years
- **Patients Treated**: 15,000+
- **Medical Staff**: 200+ professionals
- **Emergency Services**: 24/7 availability
- **Specialized Departments**: 15+ departments

## 🔧 API Endpoints

### Main Server (app.js)
- `POST /register` - User registration

### Chatbot Server (chatbot/server.js)
- `POST /chat` - AI medical assistant conversations

## 🎯 Usage

1. **Patient Registration**: Users can register through the login page
2. **Appointment Booking**: Schedule appointments with available doctors
3. **AI Assistance**: Use the chatbot for medical guidance
4. **Service Exploration**: Browse through available medical services
5. **Doctor Information**: View profiles of medical professionals

## 📈 Future Enhancements

- Mobile application development
- Telemedicine integration
- Electronic Health Records (EHR) system
- Payment gateway integration
- Multi-language support
- Advanced analytics and reporting
- Integration with wearable health devices
- AI-powered diagnostic tools

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support and inquiries, please contact:
- Email: info@healthhub.com
- Phone: +91 6200721151
- Emergency: 24/7 Hotline

## 🙏 Acknowledgments

- OpenAI for AI integration
- MongoDB for database services
- Font Awesome for icons
- Google Fonts for typography

---

**HealthHub Medical** - Transforming Healthcare Through Technology
