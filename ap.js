// Function to add a new medicine reminder
const addReminder = (event) => {
    event.preventDefault();

    const medicineName = document.getElementById('medicine-name').value;
    const dosage = document.getElementById('dosage').value;
    const reminderTime = document.getElementById('reminder-time').value;

    // Create a new reminder object
    const reminder = {
        medicineName,
        dosage,
        reminderTime,
    };

    // Save the reminder in localStorage
    const reminders = JSON.parse(localStorage.getItem('reminders')) || [];
    reminders.push(reminder);
    localStorage.setItem('reminders', JSON.stringify(reminders));

    // Clear the form
    document.getElementById('reminder-form').reset();

    // Display the updated reminder list
    displayReminders();
};

// Function to display reminders
const displayReminders = () => {
    const reminderList = document.getElementById('reminder-list');
    reminderList.innerHTML = ''; // Clear existing reminders

    const reminders = JSON.parse(localStorage.getItem('reminders')) || [];

    reminders.forEach((reminder) => {
        const reminderItem = document.createElement('li');
        reminderItem.innerHTML = `
            <strong>${reminder.medicineName}</strong> - ${reminder.dosage} mg at ${reminder.reminderTime}
        `;
        reminderList.appendChild(reminderItem);

        // Set up the reminder alarm
        setReminderAlarm(reminder);
    });
};

// Function to set up the alarm for the reminder time
const setReminderAlarm = (reminder) => {
    const reminderTime = reminder.reminderTime.split(':');
    const reminderHour = parseInt(reminderTime[0]);
    const reminderMinute = parseInt(reminderTime[1]);

    // Get the current time
    const now = new Date();
    const reminderDate = new Date(now.setHours(reminderHour, reminderMinute, 0));

    // If the reminder time is in the future, set the alarm
    if (reminderDate > new Date()) {
        const timeUntilReminder = reminderDate.getTime() - new Date().getTime();

        setTimeout(() => {
            alert(`Time to take your medicine: ${reminder.medicineName}`);
        }, timeUntilReminder);
    }
};

// Event listener for form submission
document.getElementById('reminder-form').addEventListener('submit', addReminder);

// Fetch and display reminders on page load
window.onload = displayReminders;