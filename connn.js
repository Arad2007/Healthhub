// Function to fetch and display reports
const fetchReports = () => {
    const reportsList = document.getElementById('reports-list');
    reportsList.innerHTML = ''; // Clear existing reports

    // Get reports from localStorage
    const reports = JSON.parse(localStorage.getItem('reports')) || [];

    reports.forEach((report) => {
        const reportElement = document.createElement('div');
        reportElement.classList.add('report');
        reportElement.innerHTML = `
            <h3>${report.patientName}</h3>
            <p><strong>Test Name:</strong> ${report.testName}</p>
            <p><strong>Test Result:</strong> ${report.result}</p>
            <p><strong>Patient ID:</strong> ${report.patientId}</p>
            <p><strong>Status:</strong> ${report.status || 'Pending'}</p>
        `;
        reportsList.appendChild(reportElement);
    });
};

// Function to submit a new report
const submitReport = (event) => {
    event.preventDefault();

    const patientName = document.getElementById('patientName').value;
    const patientId = document.getElementById('patientId').value;
    const testName = document.getElementById('testName').value;
    const result = document.getElementById('result').value;

    const newReport = {
        patientName,
        patientId,
        testName,
        result,
        status: 'Pending'
    };

    // Save new report to localStorage
    const reports = JSON.parse(localStorage.getItem('reports')) || [];
    reports.push(newReport);
    localStorage.setItem('reports', JSON.stringify(reports));

    // Clear form fields
    document.getElementById('new-report-form').reset();

    // Fetch and display updated reports
    fetchReports();
};

// Event listener for form submission
document.getElementById('new-report-form').addEventListener('submit', submitReport);

// Function to search reports
const searchReports = () => {
    const searchTerm = document.getElementById('search-bar').value.toLowerCase();
    const reportsList = document.getElementById('reports-list');
    reportsList.innerHTML = ''; // Clear existing reports

    // Get reports from localStorage
    const reports = JSON.parse(localStorage.getItem('reports')) || [];

    // Filter reports based on search term
    const filteredReports = reports.filter(report => {
        return report.patientName.toLowerCase().includes(searchTerm) ||
            report.patientId.toLowerCase().includes(searchTerm) ||
            report.testName.toLowerCase().includes(searchTerm);
    });

    // Display filtered reports
    if (filteredReports.length > 0) {
        filteredReports.forEach((report) => {
            const reportElement = document.createElement('div');
            reportElement.classList.add('report');
            reportElement.innerHTML = `
                <h3>${report.patientName}</h3>
                <p><strong>Test Name:</strong> ${report.testName}</p>
                <p><strong>Test Result:</strong> ${report.result}</p>
                <p><strong>Patient ID:</strong> ${report.patientId}</p>
                <p><strong>Status:</strong> ${report.status || 'Pending'}</p>
            `;
            reportsList.appendChild(reportElement);
        });
    } else {
        reportsList.innerHTML = '<p>No reports found matching the search criteria.</p>';
    }
};

// Fetch reports on page load
window.onload = fetchReports;