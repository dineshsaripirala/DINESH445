document.addEventListener('DOMContentLoaded', function () {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function () {
      mobileMenu.classList.toggle('open');
    });
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => mobileMenu.classList.remove('open'));
    });
  }

  const page = document.body.dataset.page;
  if (page) {
    const activeLink = document.querySelector(`a[data-page="${page}"]`);
    if (activeLink) activeLink.classList.add('active');
  }

  function clearFormErrors(formId) {
    const form = document.getElementById(formId);
    if (!form) return;
    form.querySelectorAll('.form-error').forEach(el => el.textContent = '');
    form.querySelectorAll('input').forEach(input => input.classList.remove('input-error'));
  }

  function setError(id, message) {
    const el = document.getElementById(id);
    if (el) el.textContent = message;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function getUsers() {
    return JSON.parse(localStorage.getItem('stacklyUsers') || '[]');
  }

  function saveUsers(users) {
    localStorage.setItem('stacklyUsers', JSON.stringify(users));
  }

  function setCurrentUser(user) {
    localStorage.setItem('stacklyUser', JSON.stringify(user));
  }

  function getCurrentUser() {
    return JSON.parse(localStorage.getItem('stacklyUser') || 'null');
  }

  function updateAuthLinks() {
    const currentUser = getCurrentUser();
    document.querySelectorAll('#sign-in-btn-nav, a[href="signin.html"]').forEach(link => {
      if (link.textContent.trim().toLowerCase() !== 'sign in') return;
      if (currentUser && currentUser.email) {
        link.textContent = 'Dashboard';
        link.href = 'dashboard.html';
      } else {
        link.textContent = 'Sign In';
        link.href = 'signin.html';
      }
    });
  }

  updateAuthLinks();

  const signinForm = document.getElementById('signin-form');
  if (signinForm) {
    signinForm.addEventListener('submit', function (event) {
      event.preventDefault();
      clearFormErrors('signin-form');
      const email = document.getElementById('signin-email').value.trim();
      const password = document.getElementById('signin-password').value;
      const submitButton = signinForm.querySelector('button[type="submit"]');
      
      // Accept ANY email and password - no validation
      if (!email || !password) {
        return;
      }
      
      // Create a user object and set as current user
      const user = { name: email.split('@')[0], email: email };
      setCurrentUser(user);
      updateAuthLinks();
      
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = 'Logging in...';
      }

      // Redirect to the separate dashboard page after the login state is saved.
      window.setTimeout(function () {
        window.location.href = 'dashboard.html';
      }, 500);
    });
  }

  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', function (event) {
      event.preventDefault();
      clearFormErrors('register-form');
      const name = document.getElementById('register-name').value.trim();
      const email = document.getElementById('register-email').value.trim();
      const password = document.getElementById('register-password').value;
      const confirm = document.getElementById('register-confirm').value;
      let valid = true;
      if (!name) {
        setError('register-name-error', 'Name is required.');
        document.getElementById('register-name').classList.add('input-error');
        valid = false;
      }
      if (!email) {
        setError('register-email-error', 'Email is required.');
        document.getElementById('register-email').classList.add('input-error');
        valid = false;
      } else if (!emailPattern.test(email)) {
        setError('register-email-error', 'Enter a valid email address.');
        document.getElementById('register-email').classList.add('input-error');
        valid = false;
      }
      if (!password || password.length < 6) {
        setError('register-password-error', 'Password must be at least 6 characters.');
        document.getElementById('register-password').classList.add('input-error');
        valid = false;
      }
      if (password !== confirm) {
        setError('register-confirm-error', 'Passwords do not match.');
        document.getElementById('register-confirm').classList.add('input-error');
        valid = false;
      }
      if (!valid) return;
      const users = getUsers();
      const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        setError('register-email-error', 'An account already exists with this email.');
        document.getElementById('register-email').classList.add('input-error');
        return;
      }
      const user = { name, email, password };
      users.push(user);
      saveUsers(users);
      setCurrentUser({ name: user.name, email: user.email });
      window.location.href = 'dashboard.html';
    });
  }

  const dashboardWelcome = document.getElementById('dashboard-welcome');
  if (dashboardWelcome) {
    const currentUser = getCurrentUser();
    if (!currentUser || !currentUser.email) {
      window.location.href = 'signin.html';
      return;
    }
    document.body.classList.remove('auth-pending');
    dashboardWelcome.textContent = `Hello, ${currentUser.name}`;
    const dashboardEmail = document.getElementById('dashboard-email');
    if (dashboardEmail) {
      dashboardEmail.textContent = `Email: ${currentUser.email}`;
    }
    const signOutLink = document.getElementById('sign-out-link');
    if (signOutLink) {
      signOutLink.addEventListener('click', function (event) {
        event.preventDefault();
        localStorage.removeItem('stacklyUser');
        updateAuthLinks();
        window.location.href = 'signin.html';
      });
    }
  }

  // Logo click functionality - redirect to home
  document.querySelectorAll('.brand').forEach(brand => {
    brand.addEventListener('click', function(e) {
      e.preventDefault();
      window.location.href = 'index.html';
    });
  });

  // Replace brand icons with logo images
  document.querySelectorAll('.brand-icon').forEach(icon => {
    // Create an img element
    const img = document.createElement('img');
    img.src = 'assets/images/logo.svg';
    img.alt = 'Stackly Logo';
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.objectFit = 'contain';
    
    // Clear the icon and append image
    icon.textContent = '';
    icon.appendChild(img);
  });

  // Redirect specific buttons to 404 page
  const buttonTexts404 = [
    'Start Your Project',
    'Explore Services',
    'View Solutions',
    'View All Solutions',
    'Get In Touch',
    'Request a Quote',
    'Work with us',
    'Request Quote',
    'Email Us',
    'Send Message'
  ];

  // Handle all button and link clicks
  document.querySelectorAll('a.button, a.button-outline, button').forEach(button => {
    const text = button.textContent.trim();
    // Don't redirect Sign In, Sign Out, or dashboard action buttons
    if (!text.includes('Sign In') && !text.includes('Sign Out') && 
        !text.includes('New Project') && !text.includes('View Reports') &&
        !text.includes('Schedule Meeting') && !text.includes('Download Invoice') &&
        !text.includes('Contact Support') && !text.includes('View Settings') &&
        buttonTexts404.includes(text)) {
      button.href = '404.html';
      button.addEventListener('click', function(e) {
        e.preventDefault();
        window.location.href = '404.html';
      });
    }
  });

  // Handle mailto and tel links - redirect to 404
  document.querySelectorAll('a[href^="mailto:"], a[href^="tel:"]').forEach(link => {
    link.href = '404.html';
    link.addEventListener('click', function(e) {
      e.preventDefault();
      window.location.href = '404.html';
    });
  });

  // Add click handlers to all images to redirect to 404
  document.querySelectorAll('img').forEach(img => {
    // Skip brand/logo images
    if (!img.closest('.brand')) {
      img.style.cursor = 'pointer';
      img.addEventListener('click', function(e) {
        e.preventDefault();
        window.location.href = '404.html';
      });
    }
  });

  // Add click handlers to cards that contain images
  document.querySelectorAll('.card').forEach(card => {
    const img = card.querySelector('img');
    if (img) {
      card.style.cursor = 'pointer';
      card.addEventListener('click', function(e) {
        if (e.target.tagName === 'IMG' || e.target.closest('img')) {
          e.preventDefault();
          window.location.href = '404.html';
        }
      });
    }
  });

  // Redirect footer links that don't point to valid pages
  document.querySelectorAll('.footer-link').forEach(link => {
    const href = link.getAttribute('href') || '';
    // Redirect mailto, tel, or links without .html extension
    if (href.includes('mailto:') || href.includes('tel:')) {
      link.href = '404.html';
      link.addEventListener('click', function(e) {
        e.preventDefault();
        window.location.href = '404.html';
      });
    }
  });

  // Handle dashboard quick action buttons
  window.handleAction = function(action) {
    const messages = {
      'New Project': 'Creating a new project...',
      'View Reports': 'Loading your reports...',
      'Schedule Meeting': 'Opening meeting scheduler...',
      'Download Invoice': 'Preparing your invoice...',
      'Contact Support': 'Opening support portal...',
      'View Settings': 'Loading settings...'
    };

    const message = messages[action] || 'Processing...';
    alert(message);
    
    // You can add specific actions here
    switch(action) {
      case 'Download Invoice':
        // Create a simple invoice download
        const invoice = `
STACKLY IT SOLUTIONS
Invoice

Client: ${getCurrentUser()?.name || 'User'}
Email: ${getCurrentUser()?.email || 'user@example.com'}
Date: ${new Date().toLocaleDateString()}

Services Rendered:
- Project Development: $2,500
- Cloud Setup: $1,200
- Support & Maintenance: $800

Total Amount Due: $4,500

Thank you for choosing Stackly!
        `;
        const blob = new Blob([invoice], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'invoice.txt';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        break;
      case 'Contact Support':
        window.location.href = 'contact.html';
        break;
      case 'View Settings':
        alert('Settings page - Coming soon!');
        break;
    }
  };
});
