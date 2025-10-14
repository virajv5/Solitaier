// Registration functionality with comprehensive validation
document.addEventListener('DOMContentLoaded', function() {
    const registrationForm = document.getElementById('registrationForm');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const termsCheckbox = document.getElementById('terms');
    const passwordStrength = document.getElementById('passwordStrength');

    // Real-time validation
    nameInput.addEventListener('input', validateName);
    emailInput.addEventListener('input', validateEmail);
    passwordInput.addEventListener('input', validatePassword);
    confirmPasswordInput.addEventListener('input', validateConfirmPassword);
    termsCheckbox.addEventListener('change', validateTerms);

    // Password strength indicator
    passwordInput.addEventListener('input', updatePasswordStrength);

    // Handle form submission
    registrationForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Clear previous messages
        clearMessages();
        
        // Validate all fields
        const isNameValid = validateName();
        const isEmailValid = validateEmail();
        const isPasswordValid = validatePassword();
        const isConfirmPasswordValid = validateConfirmPassword();
        const isTermsValid = validateTerms();
        
        if (isNameValid && isEmailValid && isPasswordValid && isConfirmPasswordValid && isTermsValid) {
            // Show loading state
            const submitBtn = registrationForm.querySelector('.register-btn');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Creating Account...';
            
            // Simulate registration process
            setTimeout(() => {
                // Check if email already exists
                const users = JSON.parse(localStorage.getItem('users') || '[]');
                const existingUser = users.find(u => u.email === emailInput.value.trim());
                
                if (existingUser) {
                    showError('An account with this email already exists');
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Create Account';
                    return;
                }
                
                // Create new user
                const newUser = {
                    id: Date.now().toString(),
                    name: nameInput.value.trim(),
                    email: emailInput.value.trim(),
                    password: passwordInput.value,
                    createdAt: new Date().toISOString(),
                    gamesPlayed: 0,
                    gamesWon: 0,
                    bestTime: null
                };
                
                // Save user to localStorage
                users.push(newUser);
                localStorage.setItem('users', JSON.stringify(users));
                
                // Auto-login the user
                localStorage.setItem('currentUser', JSON.stringify({
                    name: newUser.name,
                    email: newUser.email,
                    id: newUser.id
                }));
                
                showSuccess('Account created successfully! Redirecting to game...');
                
                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = '../dashboard/index.html';
                }, 1500);
            }, 1000);
        }
    });

    // Validation functions
    function validateName() {
        const name = nameInput.value.trim();
        const nameError = document.getElementById('nameError');
        
        if (!name) {
            showFieldError(nameInput, nameError, 'Name is required');
            return false;
        }
        
        if (name.length < 2) {
            showFieldError(nameInput, nameError, 'Name must be at least 2 characters');
            return false;
        }
        
        if (!/^[a-zA-Z\s]+$/.test(name)) {
            showFieldError(nameInput, nameError, 'Name can only contain letters and spaces');
            return false;
        }
        
        showFieldSuccess(nameInput, nameError);
        return true;
    }

    function validateEmail() {
        const email = emailInput.value.trim();
        const emailError = document.getElementById('emailError');
        
        if (!email) {
            showFieldError(emailInput, emailError, 'Email is required');
            return false;
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showFieldError(emailInput, emailError, 'Please enter a valid email address');
            return false;
        }
        
        showFieldSuccess(emailInput, emailError);
        return true;
    }

    function validatePassword() {
        const password = passwordInput.value;
        const passwordError = document.getElementById('passwordError');
        
        if (!password) {
            showFieldError(passwordInput, passwordError, 'Password is required');
            return false;
        }
        
        if (password.length < 8) {
            showFieldError(passwordInput, passwordError, 'Password must be at least 8 characters');
            return false;
        }
        
        if (!/(?=.*[a-z])/.test(password)) {
            showFieldError(passwordInput, passwordError, 'Password must contain at least one lowercase letter');
            return false;
        }
        
        if (!/(?=.*[A-Z])/.test(password)) {
            showFieldError(passwordInput, passwordError, 'Password must contain at least one uppercase letter');
            return false;
        }
        
        if (!/(?=.*\d)/.test(password)) {
            showFieldError(passwordInput, passwordError, 'Password must contain at least one number');
            return false;
        }
        
        showFieldSuccess(passwordInput, passwordError);
        return true;
    }

    function validateConfirmPassword() {
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;
        const confirmPasswordError = document.getElementById('confirmPasswordError');
        
        if (!confirmPassword) {
            showFieldError(confirmPasswordInput, confirmPasswordError, 'Please confirm your password');
            return false;
        }
        
        if (password !== confirmPassword) {
            showFieldError(confirmPasswordInput, confirmPasswordError, 'Passwords do not match');
            return false;
        }
        
        showFieldSuccess(confirmPasswordInput, confirmPasswordError);
        return true;
    }

    function validateTerms() {
        const termsError = document.getElementById('termsError');
        
        if (!termsCheckbox.checked) {
            showFieldError(termsCheckbox, termsError, 'You must agree to the terms and conditions');
            return false;
        }
        
        showFieldSuccess(termsCheckbox, termsError);
        return true;
    }

    function updatePasswordStrength() {
        const password = passwordInput.value;
        const strength = calculatePasswordStrength(password);
        
        passwordStrength.className = 'password-strength';
        
        if (password.length > 0) {
            if (strength < 2) {
                passwordStrength.classList.add('weak');
            } else if (strength < 3) {
                passwordStrength.classList.add('fair');
            } else if (strength < 4) {
                passwordStrength.classList.add('good');
            } else {
                passwordStrength.classList.add('strong');
            }
        }
    }

    function calculatePasswordStrength(password) {
        let strength = 0;
        
        if (password.length >= 8) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/\d/.test(password)) strength++;
        if (/[^a-zA-Z\d]/.test(password)) strength++;
        
        return strength;
    }

    function showFieldError(input, errorElement, message) {
        input.classList.remove('success');
        input.classList.add('error');
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }

    function showFieldSuccess(input, errorElement) {
        input.classList.remove('error');
        input.classList.add('success');
        errorElement.classList.remove('show');
    }

    function showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        registrationForm.insertBefore(errorDiv, registrationForm.firstChild);
    }

    function showSuccess(message) {
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message';
        successDiv.textContent = message;
        registrationForm.insertBefore(successDiv, registrationForm.firstChild);
    }

    function clearMessages() {
        const messages = registrationForm.querySelectorAll('.error-message, .success-message');
        messages.forEach(msg => msg.remove());
    }
});
