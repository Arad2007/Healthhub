// Health Education Module for AI-Driven Public Health Chatbot
// Provides educational content, prevention tips, and awareness information

class HealthEducation {
    constructor() {
        this.diseasePrevention = {
            'diabetes': {
                title: 'Diabetes Prevention',
                tips: [
                    'Maintain a healthy weight through balanced diet and exercise',
                    'Monitor blood sugar levels regularly if at risk',
                    'Eat a diet rich in vegetables, fruits, and whole grains',
                    'Stay physically active with at least 30 minutes of exercise daily',
                    'Limit sugary drinks and processed foods'
                ],
                risk_factors: ['Family history', 'Obesity', 'Sedentary lifestyle', 'Age over 45'],
                symptoms: ['Frequent urination', 'Increased thirst', 'Fatigue', 'Blurred vision']
            },
            'hypertension': {
                title: 'High Blood Pressure Prevention',
                tips: [
                    'Reduce salt intake to less than 6g per day',
                    'Maintain healthy body weight',
                    'Exercise regularly (150 minutes per week)',
                    'Limit alcohol consumption',
                    'Manage stress through relaxation techniques',
                    'Quit smoking if applicable'
                ],
                risk_factors: ['Family history', 'Obesity', 'High salt diet', 'Stress', 'Smoking'],
                symptoms: ['Headaches', 'Dizziness', 'Chest pain', 'Shortness of breath']
            },
            'heart_disease': {
                title: 'Heart Disease Prevention',
                tips: [
                    'Eat a heart-healthy diet low in saturated fats',
                    'Exercise for at least 150 minutes per week',
                    'Maintain healthy cholesterol levels',
                    'Control blood pressure',
                    'Don\'t smoke and avoid secondhand smoke',
                    'Limit alcohol intake',
                    'Manage stress and get adequate sleep'
                ],
                risk_factors: ['High cholesterol', 'Hypertension', 'Smoking', 'Diabetes', 'Obesity'],
                symptoms: ['Chest pain', 'Shortness of breath', 'Fatigue', 'Dizziness']
            },
            'stroke': {
                title: 'Stroke Prevention',
                tips: [
                    'Control high blood pressure',
                    'Lower cholesterol levels',
                    'Quit smoking',
                    'Manage diabetes',
                    'Maintain healthy weight',
                    'Exercise regularly',
                    'Eat a healthy diet',
                    'Limit alcohol consumption'
                ],
                risk_factors: ['Hypertension', 'Atrial fibrillation', 'Smoking', 'Diabetes', 'High cholesterol'],
                symptoms: ['Sudden numbness', 'Confusion', 'Trouble speaking', 'Vision problems', 'Difficulty walking']
            },
            'cancer': {
                title: 'Cancer Prevention',
                tips: [
                    'Don\'t smoke and avoid tobacco',
                    'Maintain healthy body weight',
                    'Be physically active',
                    'Eat a healthy diet with plenty of fruits and vegetables',
                    'Limit alcohol consumption',
                    'Protect skin from sun exposure',
                    'Get recommended cancer screenings',
                    'Know your family history'
                ],
                risk_factors: ['Smoking', 'Excessive alcohol', 'Poor diet', 'Lack of exercise', 'Family history'],
                symptoms: ['Unexplained weight loss', 'Fatigue', 'Pain', 'Skin changes', 'Changes in bowel habits']
            }
        };

        this.generalHealthTips = {
            'nutrition': [
                'Eat a variety of colorful fruits and vegetables daily',
                'Choose whole grains over refined grains',
                'Include lean proteins in your diet',
                'Stay hydrated by drinking plenty of water',
                'Limit processed foods and added sugars'
            ],
            'exercise': [
                'Aim for at least 150 minutes of moderate exercise per week',
                'Include both cardio and strength training',
                'Take regular breaks from sitting',
                'Find activities you enjoy',
                'Start slowly and gradually increase intensity'
            ],
            'mental_health': [
                'Practice stress management techniques',
                'Get adequate sleep (7-9 hours per night)',
                'Stay connected with friends and family',
                'Engage in hobbies and activities you enjoy',
                'Seek help when needed - it\'s a sign of strength'
            ],
            'preventive_care': [
                'Schedule regular health check-ups',
                'Stay up to date with vaccinations',
                'Know your family medical history',
                'Practice good hygiene',
                'Get regular dental check-ups'
            ]
        };

        this.healthQuizzes = {
            'diabetes_risk': {
                title: 'Diabetes Risk Assessment',
                questions: [
                    {
                        question: 'Are you over 45 years old?',
                        options: ['Yes', 'No'],
                        risk_points: [1, 0]
                    },
                    {
                        question: 'Do you have a family history of diabetes?',
                        options: ['Yes', 'No'],
                        risk_points: [1, 0]
                    },
                    {
                        question: 'Are you overweight or obese?',
                        options: ['Yes', 'No'],
                        risk_points: [1, 0]
                    },
                    {
                        question: 'Do you exercise less than 3 times per week?',
                        options: ['Yes', 'No'],
                        risk_points: [1, 0]
                    }
                ]
            }
        };
    }

    getDiseasePreventionInfo(disease) {
        const diseaseKey = disease.toLowerCase().replace(/\s+/g, '_');
        return this.diseasePrevention[diseaseKey] || null;
    }

    getGeneralHealthTips(category) {
        return this.generalHealthTips[category] || this.generalHealthTips;
    }

    getHealthQuiz(quizType) {
        return this.healthQuizzes[quizType] || null;
    }

    generatePreventionResponse(disease) {
        const info = this.getDiseasePreventionInfo(disease);
        if (!info) {
            return `I don't have specific prevention information for ${disease}. For general health advice, I recommend maintaining a healthy lifestyle with balanced diet, regular exercise, and regular medical check-ups.`;
        }

        let response = `🛡️ **${info.title}**\n\n`;
        response += `**Prevention Tips:**\n`;
        info.tips.forEach((tip, index) => {
            response += `${index + 1}. ${tip}\n`;
        });

        response += `\n**Risk Factors:**\n`;
        info.risk_factors.forEach(factor => {
            response += `• ${factor}\n`;
        });

        response += `\n**Common Symptoms:**\n`;
        info.symptoms.forEach(symptom => {
            response += `• ${symptom}\n`;
        });

        response += `\n⚠️ **Important:** This is general information. Please consult a healthcare professional for personalized advice.`;

        return response;
    }

    generateGeneralHealthResponse(category) {
        const tips = this.getGeneralHealthTips(category);
        if (!tips || !Array.isArray(tips)) {
            return "I can provide general health tips on nutrition, exercise, mental health, and preventive care. What specific area interests you?";
        }

        let response = `💡 **General Health Tips for ${category.charAt(0).toUpperCase() + category.slice(1)}:**\n\n`;
        tips.forEach((tip, index) => {
            response += `${index + 1}. ${tip}\n`;
        });

        return response;
    }

    generateQuizResponse(quizType) {
        const quiz = this.getHealthQuiz(quizType);
        if (!quiz) {
            return "I have health risk assessment quizzes available. Would you like to take a diabetes risk assessment quiz?";
        }

        let response = `📋 **${quiz.title}**\n\n`;
        response += `Let's assess your risk. Answer these questions:\n\n`;

        quiz.questions.forEach((q, index) => {
            response += `**${index + 1}. ${q.question}**\n`;
            q.options.forEach((option, optIndex) => {
                response += `   ${optIndex + 1}. ${option}\n`;
            });
            response += `\n`;
        });

        response += `Reply with your answers (e.g., "1. Yes, 2. No, 3. Yes, 4. No") and I'll assess your risk level.`;

        return response;
    }

    assessQuizRisk(quizType, answers) {
        const quiz = this.getHealthQuiz(quizType);
        if (!quiz) return null;

        let totalRisk = 0;
        const userAnswers = answers.split(',').map(a => a.trim());

        quiz.questions.forEach((q, index) => {
            const answerIndex = parseInt(userAnswers[index]) - 1;
            if (!isNaN(answerIndex) && answerIndex >= 0 && answerIndex < q.risk_points.length) {
                totalRisk += q.risk_points[answerIndex];
            }
        });

        let riskLevel, advice;

        if (totalRisk >= 3) {
            riskLevel = "High Risk";
            advice = "Based on your answers, you may be at higher risk. I recommend consulting a healthcare professional for a proper assessment.";
        } else if (totalRisk >= 2) {
            riskLevel = "Moderate Risk";
            advice = "You have some risk factors. Consider lifestyle changes and regular health check-ups.";
        } else {
            riskLevel = "Low Risk";
            advice = "Great! You appear to be at low risk. Continue maintaining healthy habits.";
        }

        return {
            totalRisk,
            riskLevel,
            advice,
            maxPossible: quiz.questions.length
        };
    }

    getEducationalContent(query) {
        const lowerQuery = query.toLowerCase();

        // Check for disease-specific queries
        for (const disease of Object.keys(this.diseasePrevention)) {
            if (lowerQuery.includes(disease.replace(/_/g, ' ')) ||
                lowerQuery.includes(disease.replace(/_/g, ''))) {
                return this.generatePreventionResponse(disease.replace(/_/g, ' '));
            }
        }

        // Check for general health categories
        for (const category of Object.keys(this.generalHealthTips)) {
            if (lowerQuery.includes(category)) {
                return this.generateGeneralHealthResponse(category);
            }
        }

        // Check for quiz requests
        if (lowerQuery.includes('quiz') || lowerQuery.includes('assessment') ||
            lowerQuery.includes('risk')) {
            if (lowerQuery.includes('diabetes')) {
                return this.generateQuizResponse('diabetes_risk');
            }
        }

        // General educational response
        return `I can provide health education on various topics including disease prevention, nutrition, exercise, and mental health. I also have interactive health risk assessments. What specific health topic interests you?

Examples:
• "Tell me about diabetes prevention"
• "Give me nutrition tips"
• "What's a diabetes risk assessment?"
• "Heart disease prevention tips"`;
    }
}

// Export for use in other modules
export default HealthEducation;

// For browser usage
if (typeof window !== 'undefined') {
    window.HealthEducation = HealthEducation;
}
