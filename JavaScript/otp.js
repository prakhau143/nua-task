// Firebase Web SDK integration for OTP
// Add Firebase scripts in your HTML before this script:
// <script src="https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js"></script>
// <script src="https://www.gstatic.com/firebasejs/9.6.1/firebase-auth.js"></script>

// Your Firebase config (replace with your actual config)
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();

// Define RESEND_COOLDOWN_SECONDS at the top of the file
const RESEND_COOLDOWN_SECONDS = 60;

// Function to send OTP using Firebase
async function sendOTP() {
  const phoneInput = document.getElementById('phone');
  const phoneNumber = '+91' + phoneInput.value;
  const appVerifier = window.recaptchaVerifier;

  try {
    const confirmationResult = await auth.signInWithPhoneNumber(phoneNumber, appVerifier);
    window.confirmationResult = confirmationResult;
    updateOTPInputUI();
    showSuccessMessage('OTP sent successfully!');
    startResendCooldown();
  } catch (error) {
    showErrorMessage(error.message);
  }
}

// Function to verify OTP using Firebase
async function verifyOTP() {
  const otpInput = document.getElementById('otp');
  try {
    const result = await window.confirmationResult.confirm(otpInput.value);
    const idToken = await result.user.getIdToken();
    // Send idToken to backend for verification
    const response = await fetch('http://localhost:3000/api/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Verification failed');
    showSuccessMessage('Phone number verified successfully!');
    document.getElementById('btn-login').disabled = false;
    localStorage.setItem('phoneNumber', phoneInput.value);
    return true;
  } catch (error) {
    showErrorMessage(error.message);
    otpInput.value = '';
    otpInput.focus();
    return false;
  }
}

// Add reCAPTCHA verifier on page load
window.onload = function() {
  window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('sendOtpBtn', {
    size: 'invisible',
    callback: function(response) {
      // reCAPTCHA solved, allow sendOTP
      sendOTP();
    }
  });
};

// Function to format phone number as user types
function formatPhoneNumber(input) {
    // Remove any non-digit characters
    let value = input.value.replace(/\D/g, '');
    
    // Limit to 10 digits
    value = value.substring(0, 10);
    
    // Update input value
    input.value = value;
    
    // Validate phone number
    validatePhone();
}

// Function to show success message
function showSuccessMessage(message) {
    const successMessage = document.createElement('div');
    successMessage.className = 'success-message';
    successMessage.textContent = message;
    
    const form = document.getElementById('form');
    form.insertBefore(successMessage, form.firstChild);
    
    // Remove message after 3 seconds
    setTimeout(() => {
        successMessage.remove();
    }, 3000);
}

// Function to show error message
function showErrorMessage(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    document.querySelector('.phone-section').appendChild(errorDiv);
    setTimeout(() => errorDiv.remove(), 3000);
}

// Function to update OTP input UI
function updateOTPInputUI() {
    const otpInput = document.getElementById('otp');
    const otpSection = document.getElementById('otpSection');
    const verifyBtn = document.getElementById('verifyOtpBtn');
    
    // Clear previous OTP input
    otpInput.value = '';
    
    // Show OTP section with animation
    otpSection.style.display = 'block';
    otpSection.classList.add('show');
    
    // Focus on OTP input
    setTimeout(() => otpInput.focus(), 500);
}

// Function to start resend cooldown
function startResendCooldown() {
    const sendOtpBtn = document.getElementById('sendOtpBtn');
    let timeLeft = RESEND_COOLDOWN_SECONDS;
    
    sendOtpBtn.disabled = true;
    
    const timer = setInterval(() => {
        timeLeft--;
        sendOtpBtn.textContent = `Resend OTP (${timeLeft}s)`;
        
        if (timeLeft <= 0) {
            clearInterval(timer);
            sendOtpBtn.textContent = 'Send OTP';
            sendOtpBtn.disabled = false;
        }
    }, 1000);
}

// Add event listeners when the document loads
document.addEventListener('DOMContentLoaded', function() {
    const phoneInput = document.getElementById('phone');
    const otpInput = document.getElementById('otp');
    const toggleButtons = document.querySelectorAll('.toggle-btn');
    const signInBtn = document.getElementById('btn-login');
    
    // Initially disable sign in button
    signInBtn.disabled = true;
    
    // Handle verification type toggle
    toggleButtons.forEach(button => {
        button.addEventListener('click', function() {
            const type = this.dataset.type;
            currentVerificationType = type;
            
            // Update active button
            toggleButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Show/hide appropriate section
            document.getElementById('emailSection').style.display = type === 'email' ? 'block' : 'none';
            document.getElementById('phoneSection').style.display = type === 'phone' ? 'block' : 'none';
            
            // Hide OTP section when switching
            document.getElementById('otpSection').style.display = 'none';
        });
    });
    
    // Format phone number as user types
    phoneInput.addEventListener('input', function(e) {
        formatPhoneNumber(this);
    });
    
    // Only allow numbers in OTP input
    otpInput.addEventListener('input', function(e) {
        this.value = this.value.replace(/\D/g, '');
        if (this.value.length === 6) {
            verifyOTP();
        }
    });
    
    // Handle Enter key in OTP input
    otpInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && this.value.length === 6) {
            verifyOTP();
        }
    });
    
    // Add loading state to buttons
    sendOtpBtn.addEventListener('click', function() {
        this.classList.add('loading');
        setTimeout(() => this.classList.remove('loading'), 1000);
    });
});