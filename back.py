from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from chat import get_response

app = Flask(_name_)
CORS(app)

@app.get("/")

def index_get():
    return render_template("index.html")

@app.route('/login')
def login():
    return render_template("login.html")

@app.route('/signup')
def admin():
    return render_template("signup.html")

@app.route('/about')
def about_us():
    return render_template("about.html")

@app.route('/contactus')
def about_us():
    return render_template("contactus.html")

@app.route('/about')
def about_us():
    return render_template("about.html")
from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from chat import get_response

app = Flask(_name_)
CORS(app)

@app.get("/")

def index_get():
    return render_template("index.html")

@app.route('/login')
def login():
    return render_template("login.html")

@app.route('/signup')
def admin():
    return render_template("signup.html")

@app.route('/about')
def about_us():
    return render_template("about.html")

@app.route('/contactus')
def about_us():
    return render_template("contactus.html")

@app.route('/appointment')
def about_us():
    return render_template("appointment.html")




@app.post("/predict")

def predict():
    text = request.get_json().get("message")
    #TODO : check if text is valid
    response = get_response(text)
    message = {"answer" : response}
    return jsonify(message)

if _name_ == "_main_":
    app.run(debug=True)




@app.post("/predict")

def predict():
    text = request.get_json().get("message")
    #TODO : check if text is valid
    response = get_response(text)
    message = {"answer" : response}
    return jsonify(message)

if _name_ == "_main_":
    app.run(debug=True)