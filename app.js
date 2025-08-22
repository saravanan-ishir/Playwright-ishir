// Elements
const screenshotBtn = document.getElementById('screenshotBtn');
const uploadBtn = document.getElementById('uploadBtn');
const uploadInput = document.getElementById('uploadInput');
const aiBtn = document.getElementById('aiBtn');
const canvas = document.getElementById('screenshotCanvas');
const ctx = canvas.getContext('2d');
const drawTool = document.getElementById('drawTool');
const highlightTool = document.getElementById('highlightTool');
const textTool = document.getElementById('textTool');
const clearTool = document.getElementById('clearTool');
const feedbackForm = document.getElementById('feedbackForm');
const feedbackText = document.getElementById('feedbackText');
const aiResult = document.getElementById('aiResult');

// Login functionality
const loginForm = document.getElementById('loginForm');
const mainApp = document.getElementById('mainApp');
const logoutBtn = document.getElementById('logoutBtn');
const loginError = document.getElementById('loginError');

// Elements for auth forms
const signUpForm = document.getElementById('signUpInnerForm'); // Changed from signUpForm to signUpInnerForm
const forgotForm = document.getElementById('forgotForm');
// const showSignUp = document.getElementById('showSignUp');
// const showForgot = document.getElementById('showForgot');
// const showLoginFromSignUp = document.getElementById('showLoginFromSignUp');
// const showLoginFromForgot = document.getElementById('showLoginFromForgot');
const signUpError = document.getElementById('signUpError');
const forgotError = document.getElementById('forgotError');
// Navigation links
const homeLink = document.getElementById('homeLink');
const loginLink = document.getElementById('loginLink');
const signupLink = document.getElementById('signupLink'); // Added
const forgotPasswordLink = document.getElementById('forgotPasswordLink'); // Added

// Admin/Review features
const ADMIN_EMAIL = 'admin@example.com'; // Change as needed
const adminSection = document.getElementById('adminReviewSection');
const feedbackList = document.getElementById('feedbackList');
const feedbackModal = document.getElementById('feedbackModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const modalDetails = document.getElementById('modalDetails');
const adminUserSection = document.getElementById('adminUserSection');
const createUserForm = document.getElementById('createUserForm');
const userList = document.getElementById('userList');
const userFormMsg = document.getElementById('userFormMsg');
const assignToSelect = document.getElementById('assignTo');
const feedbackSection = document.getElementById('feedbackSection');
const devDashboardSection = document.getElementById('devDashboardSection');
// document.querySelector('.main-content')?.appendChild(devDashboardSection);
const devFeedbackList = document.getElementById('devFeedbackList');

// State
let currentTool = 'draw';
let drawing = false;
let lastX = 0, lastY = 0;
let imageLoaded = false;
let textInput = null;
let currentModalFeedback = null;

// Helpers
function setTool(tool) {
  currentTool = tool;
  [drawTool, highlightTool, textTool].forEach(btn => btn.classList.remove('active'));
  if (tool === 'draw') drawTool.classList.add('active');
  if (tool === 'highlight') highlightTool.classList.add('active');
  if (tool === 'text') textTool.classList.add('active');
  
  // Add visual feedback for maximized mode
  const canvasWrapper = document.querySelector('.canvas-wrapper');
  if (canvasWrapper && canvasWrapper.classList.contains('maximized')) {
    // Show a brief tool indicator
    showToolIndicator(tool);
  }
}

// Show tool indicator in maximized mode
function showToolIndicator(tool) {
  const toolNames = {
    'draw': '✏️ Draw Tool',
    'highlight': '🟡 Highlight Tool', 
    'text': '📝 Text Tool'
  };
  
  // Create or update tool indicator
  let indicator = document.getElementById('toolIndicator');
  if (!indicator) {
    indicator = document.createElement('div');
    indicator.id = 'toolIndicator';
    indicator.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background-color: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 10px 20px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: bold;
      z-index: 10002;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.3s ease;
    `;
    document.body.appendChild(indicator);
  }
  
  indicator.textContent = toolNames[tool] || tool;
  indicator.style.opacity = '1';
  
  // Hide after 1 second
  setTimeout(() => {
    indicator.style.opacity = '0';
  }, 1000);
}

function resetCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (canvas._image) ctx.drawImage(canvas._image, 0, 0, canvas.width, canvas.height);
}

// Function to completely reset the feedback form
function resetFeedbackForm() {
  console.log('🔄 Starting feedback form reset...');
  
  // Reset the form completely
  if (feedbackForm) {
    feedbackForm.reset();
    console.log('✅ Form reset');
  }
  
  // Clear AI result
  if (aiResult) {
    aiResult.style.display = 'none';
    aiResult.innerHTML = '';
    console.log('✅ AI result cleared');
  }
  
  // Hide AI include option
  const aiIncludeOption = document.getElementById('aiIncludeOption');
  if (aiIncludeOption) {
    aiIncludeOption.style.display = 'none';
    console.log('✅ AI include option hidden');
  }
  
  // Completely clear canvas and reset image state
  if (canvas && ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas._image = null;
    imageLoaded = false;
    console.log('✅ Canvas cleared');
  }
  
  // Clear file input
  if (uploadInput) {
    uploadInput.value = '';
    console.log('✅ File input cleared');
  }
  
  // Reset tool selection to default
  setTool('draw');
  console.log('✅ Tool reset to draw');
  
  // Clear any text annotation inputs that might be on the canvas wrapper
  if (canvas) {
    const canvasWrapper = canvas.closest('.canvas-wrapper');
    if (canvasWrapper) {
      const wrapperTextInputs = canvasWrapper.querySelectorAll('input[type="text"]');
      wrapperTextInputs.forEach(input => input.remove());
      console.log(`✅ Removed ${wrapperTextInputs.length} text annotation inputs from canvas wrapper`);
    }
  }
  
  // Clear any text annotation inputs from body (for maximized canvas)
  const bodyTextInputs = document.body.querySelectorAll('input[type="text"]');
  bodyTextInputs.forEach(input => input.remove());
  console.log(`✅ Removed ${bodyTextInputs.length} text annotation inputs from body`);
  
  // Reset developer dropdown to default
  if (assignToSelect) {
    assignToSelect.selectedIndex = 0;
    console.log('✅ Developer dropdown reset');
  }
  
  // Focus on the feedback text area for next submission
  setTimeout(() => {
    if (feedbackText) {
      feedbackText.focus();
      console.log('✅ Focused on feedback text area');
    }
  }, 100);
  
  console.log('✅ Feedback form reset completed');
}

function loadImageToCanvas(img) {
  // Store the original image
  canvas._image = img;
  imageLoaded = true;
  
  // Redraw the canvas with proper scaling
  redrawCanvas();
}

// Canvas Maximize/Minimize functionality
function toggleCanvasMaximize() {
  const canvasWrapper = document.querySelector('.canvas-wrapper');
  const maximizeBtn = document.getElementById('maximizeCanvasBtn');
  const maximizeIcon = maximizeBtn.querySelector('.maximize-icon');
  const minimizeIcon = maximizeBtn.querySelector('.minimize-icon');
  const instructions = document.querySelector('.maximized-instructions');
  
  // Create overlay if it doesn't exist
  let overlay = document.querySelector('.canvas-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'canvas-overlay';
    document.body.appendChild(overlay);
  }
  
  if (canvasWrapper.classList.contains('maximized')) {
    // Minimize
    canvasWrapper.classList.add('minimizing');
    overlay.style.display = 'none';
    if (instructions) instructions.style.display = 'none';
    setTimeout(() => {
      canvasWrapper.classList.remove('maximized', 'minimizing');
      maximizeIcon.style.display = 'inline';
      minimizeIcon.style.display = 'none';
      maximizeBtn.title = 'Maximize Canvas';
      // Re-enable body scroll
      document.body.style.overflow = 'auto';
      // Redraw image after minimizing
      if (imageLoaded && canvas._image) {
        redrawCanvas();
      }
    }, 300);
  } else {
    // Maximize
    canvasWrapper.classList.add('maximizing');
    canvasWrapper.classList.add('maximized');
    overlay.style.display = 'block';
    maximizeIcon.style.display = 'none';
    minimizeIcon.style.display = 'inline';
    maximizeBtn.title = 'Minimize Canvas';
    // Show instructions
    if (instructions) instructions.style.display = 'block';
    // Disable body scroll when maximized
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      canvasWrapper.classList.remove('maximizing');
      // Redraw image after maximizing with a small delay to prevent flickering
      setTimeout(() => {
        if (imageLoaded && canvas._image) {
          redrawCanvas();
        }
      }, 100);
    }, 300);
  }
}

// Function to redraw canvas with proper scaling
function redrawCanvas() {
  if (!canvas._image || !imageLoaded) return;
  
  const img = canvas._image;
  const rect = canvas.getBoundingClientRect();
  
  // Store current canvas state if it exists
  const currentCanvasData = canvas.toDataURL();
  
  // Set canvas size to match display size
  canvas.width = rect.width;
  canvas.height = rect.height;
  
  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Calculate scaling to fit image within canvas while maintaining aspect ratio
  const scale = Math.min(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
  const scaledWidth = img.naturalWidth * scale;
  const scaledHeight = img.naturalHeight * scale;
  
  // Center the image
  const x = (canvas.width - scaledWidth) / 2;
  const y = (canvas.height - scaledHeight) / 2;
  
  // Draw the image
  ctx.drawImage(img, x, y, scaledWidth, scaledHeight);
  
  // Update toolbar position to align with the actual image content
  updateToolbarPosition(x, y, scaledWidth, scaledHeight);
}

// Function to update toolbar position based on image content
function updateToolbarPosition(imageX, imageY, imageWidth, imageHeight) {
  const canvasWrapper = document.querySelector('.canvas-wrapper.maximized');
  const toolbar = document.querySelector('.annotation-toolbar');
  
  if (!canvasWrapper || !toolbar) return;
  
  const wrapperRect = canvasWrapper.getBoundingClientRect();
  const canvasRect = canvas.getBoundingClientRect();
  
  // Calculate the position relative to the actual image content
  const imageBottom = imageY + imageHeight;
  const toolbarBottom = wrapperRect.height - (canvasRect.top - wrapperRect.top + imageBottom) - 20;
  
  // Position toolbar at the bottom of the image content
  toolbar.style.bottom = Math.max(20, toolbarBottom) + 'px';
  toolbar.style.left = '50%';
  toolbar.style.transform = 'translateX(-50%)';
}

// Handle escape key to minimize canvas
function handleEscapeKey(event) {
  if (event.key === 'Escape') {
    const canvasWrapper = document.querySelector('.canvas-wrapper');
    if (canvasWrapper && canvasWrapper.classList.contains('maximized')) {
      toggleCanvasMaximize();
    }
  }
}



// Helper to set text content with a fade-in transition
function setTextWithTransition(element, text) {
  element.innerHTML = ''; // Clear existing content
  const span = document.createElement('span');
  span.innerHTML = text; // Use innerHTML to render HTML entities as emojis
  span.classList.add('fade-in-text');
  element.appendChild(span);
}

function showMainApp() {
  loginForm.style.display = 'none';
  mainApp.style.display = '';
}
function showLogin() {
  loginForm.style.display = '';
  mainApp.style.display = 'none';
}
function isLoggedIn() {
  return localStorage.getItem('loggedIn') === 'true';
}
function setLoggedIn(val) {
  localStorage.setItem('loggedIn', val ? 'true' : 'false');
}

// Helper to render comment thread
function renderCommentThread(comments) {
  if (!Array.isArray(comments) || !comments.length) return '<div style="color:#888;">No comments yet.</div>';
  return `<div class='comment-thread-container'>` + comments.map(c => `
    <div class="comment-bubble ${c.author === 'developer' ? 'comment-dev' : 'comment-tester'}">
      <div class="comment-meta">${c.author === 'developer' ? 'Developer' : 'Tester'} · ${new Date(c.timestamp).toLocaleString()}</div>
      <div>${c.text}</div>
    </div>
  `).join('') + `</div>`;
}

function renderFeedbackTable(feedbacks) {
  if (!feedbacks.length) {
    setTextWithTransition(feedbackList, '<div style="text-align:center;color:#888;">No feedback submitted yet.</div>');
    return;
  }
  let html = '<table class="feedback-table"><thead><tr><th>Email</th><th>Comment</th><th>Status</th><th>Assigned To</th><th>Time</th><th>Screenshot</th><th>AI</th><th></th></tr></thead><tbody>';
  for (let i = 0; i < feedbacks.length; i++) {
    const fb = feedbacks[i];
    const statusClass = fb.resolved ? 'status-resolved' : 'status-unresolved';
    const statusText = fb.resolved ? '✅ Resolved' : '⏳ Pending';
    const notificationBadge = fb.hasNewCommentForTester ? '🔔' : '';
    const rowClass = fb.resolved ? 'resolved-row' : '';
    const aiIndicator = fb.aiAnalysis ? '<span class="ai-indicator" title="AI Analysis Available">🤖</span>' : '';
    
    html += `<tr class="${rowClass}">
      <td>${fb.email}</td>
      <td>${fb.feedback.length > 40 ? fb.feedback.slice(0, 40) + '…' : fb.feedback}</td>
      <td><span class="status-badge ${statusClass}">${statusText}</span></td>
      <td>${fb.assignedTo || 'Unassigned'}</td>
      <td>${new Date(fb.timestamp).toLocaleString()}</td>
      <td><img class="feedback-thumb" src="${fb.image}" alt="Screenshot thumbnail"></td>
      <td>${aiIndicator}</td>
      <td><button class="review-btn" data-id="${fb.id}">View ${notificationBadge}</button></td>
    </tr>`;
  }
  html += '</tbody></table>';
  feedbackList.innerHTML = html;
  document.querySelectorAll('.review-btn').forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.id;
      // If tester, show tester modal; if admin, show normal modal
      const role = localStorage.getItem('currentUserRole');
      if (role === 'tester') {
        // For tester, we still need the full object to check hasNewCommentForTester initially
        // but also pass id for fetching fresh data inside the modal.
        // Find the original feedback object using the ID
        const feedbackItem = feedbacks.find(item => item.id == id);
        showTesterFeedbackModal(feedbackItem, id);
      } else {
        showFeedbackModal(id); // Pass only ID, modal will fetch
      }
    };
  });
}

async function showFeedbackModal(id) {
  let fb = null;
  try {
    const res = await fetch('http://localhost:4001/api/feedback/' + id, {
      headers: { Authorization: 'Bearer ' + getToken() }
    });
    if (res.ok) {
      fb = await res.json();
    } else {
      throw new Error('Feedback not found on backend.');
    }
  } catch (err) {
    setTextWithTransition(modalDetails, '<div style="color:red;">Feedback not found.</div>');
    feedbackModal.classList.add('active');
    feedbackModal.querySelector('.modal-content').classList.add('active');
    return;
  }
  
  // Format AI analysis if available
  let aiAnalysisHTML = '';
  if (fb.aiAnalysis) {
    const formattedAnalysis = formatAIAnalysis(fb.aiAnalysis);
    aiAnalysisHTML = `
      <div class="ai-analysis-section">
        <h3 style="color: #007bff; margin: 15px 0 10px 0;">🤖 AI Analysis Report</h3>
        ${formattedAnalysis}
      </div>
    `;
  }
  
  modalDetails.innerHTML = `
    <div><b>Email:</b> ${fb.email}</div>
    <div><b>Time:</b> ${new Date(fb.timestamp).toLocaleString()}</div>
    <div><b>Comment:</b><br>${fb.feedback}</div>
    ${aiAnalysisHTML}
    <div><b>Status:</b> <span class="status-text">${fb.resolved ? '✅ Resolved' : '⏳ Pending'}</span></div>
    <div><b>Developer Comment:</b><br>${fb.developerComment || 'N/A'}</div>
    <img src="${fb.image}" alt="Full annotated screenshot">
  `;
  showModal();
}
// Function to show modal with proper CSS classes
function showModal() {
  feedbackModal.classList.add('active');
  feedbackModal.querySelector('.modal-content').classList.add('active');
}

// Function to hide modal with proper CSS classes
function hideModal() {
  feedbackModal.classList.remove('active');
  feedbackModal.querySelector('.modal-content').classList.remove('active');
}

// Close button click handler
closeModalBtn.onclick = () => {
  hideModal();
};

// Click outside modal to close
window.onclick = e => {
  if (e.target === feedbackModal) {
    hideModal();
  }
};

// ESC key to close modal
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && feedbackModal.classList.contains('active')) {
    hideModal();
  }
});

async function loadAdminFeedback() {
  try {
    const res = await fetch('http://localhost:4001/api/feedback', {
      headers: { Authorization: 'Bearer ' + getToken() }
    });
    const data = await res.json();
    renderFeedbackTable(data.slice().reverse()); // Use a copy for reverse
  } catch (err) {
    setTextWithTransition(feedbackList, '<div style="color:#ef4444;">Failed to load feedback.</div>');
  }
}

// Function to delete a user
async function deleteUser(email) {
  try {
    console.log('Deleting user:', email);
    
    // Show loading state
    const deleteBtn = document.querySelector(`[data-email="${email}"]`);
    if (deleteBtn) {
      deleteBtn.disabled = true;
      deleteBtn.textContent = 'Deleting...';
    }
    
    const response = await fetch(`http://localhost:4001/api/users/${encodeURIComponent(email)}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Delete response status:', response.status);
    
    if (response.ok) {
      console.log('User deleted successfully');
      
      // Show success notification
      showNotification(`User ${email} deleted successfully! 🗑️`, 'success');
      
      // Reload the user list
      await loadUsers();
      
      // Reload feedback if needed
      const role = localStorage.getItem('currentUserRole');
      if (role === 'admin') {
        loadAdminFeedback();
      } else if (role === 'developer') {
        loadDevFeedback(localStorage.getItem('currentUser'));
      }
      
      return true;
    } else {
      const errorData = await response.json().catch(() => ({}));
      console.error('Delete failed. Status:', response.status, 'Error:', errorData);
      
      // Show error notification
      showNotification(`Failed to delete user: ${errorData.error || 'Unknown error'} ❌`, 'error');
      
      return false;
    }
  } catch (error) {
    console.error('Error deleting user:', error);
    showNotification(`Failed to delete user: ${error.message} ❌`, 'error');
    return false;
  }
}

function renderUserTable(users) {
  console.log('renderUserTable called with users:', users);
  const currentUser = localStorage.getItem('currentUser');
  
  // Explicitly check userList before proceeding
  const userListElement = document.getElementById('userList');
  if (!userListElement) {
    console.error('Error: userList element not found in the DOM! Cannot render user table.');
    return;
  }

  if (!users.length) {
    console.log('No users found, displaying message.');
    setTextWithTransition(userListElement, '<div style="text-align:center;color:#888;">No users found.</div>');
    return;
  }
  
  console.log('Attempting to render user table with', users.length, 'users.');
  
  let html = `
    <table class="user-table">
      <thead>
        <tr>
          <th>Email</th>
          <th>Role</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
  `;
  
  for (const user of users) {
    const isCurrentUser = user.email === currentUser;
    html += `
      <tr>
        <td>${user.email}</td>
        <td><span class="role-badge role-${user.role}">${user.role}</span></td>
        <td>
    `;
    
    if (isCurrentUser) {
      html += `<span class="current-user-indicator">Current User</span>`;
    } else {
      html += `<button class="delete-user-btn" data-email="${user.email}" title="Delete user ${user.email}">
        <span class="delete-icon">🗑️</span> Delete
      </button>`;
    }
    
    html += `
        </td>
      </tr>
    `;
  }
  
  html += `
      </tbody>
    </table>
  `;
  
  userListElement.innerHTML = html;
  console.log('User table rendered successfully');
  
  // Set up delete button event listeners
  setupDeleteButtons();
}

// Function to set up delete button event listeners
function setupDeleteButtons() {
  const deleteButtons = document.querySelectorAll('.delete-user-btn');
  console.log(`Setting up ${deleteButtons.length} delete buttons`);
  
  deleteButtons.forEach(button => {
    const email = button.dataset.email;
    console.log('Setting up delete button for:', email);
    
    // Remove any existing event listeners
    button.replaceWith(button.cloneNode(true));
    
    // Get the new button reference
    const newButton = document.querySelector(`[data-email="${email}"]`);
    
    newButton.addEventListener('click', async (event) => {
      event.preventDefault();
      event.stopPropagation();
      
      console.log('Delete button clicked for:', email);
      
      // Confirm deletion
      const confirmed = confirm(`Are you sure you want to delete user "${email}"?\n\nThis action cannot be undone.`);
      if (!confirmed) {
        console.log('User cancelled deletion');
        return;
      }
      
      // Delete the user
      const success = await deleteUser(email);
      
      if (success) {
        console.log('User deletion completed successfully');
      } else {
        console.log('User deletion failed');
      }
    });
  });
}

async function loadUsers() {
  console.log('loadUsers called');
  try {
    const res = await fetch('http://localhost:4001/api/users', {
      headers: { Authorization: 'Bearer ' + getToken() }
    });
    console.log('loadUsers response status:', res.status);
    const data = await res.json();
    console.log('loadUsers data:', data);
    renderUserTable(data);
  } catch (err) {
    console.error('loadUsers error:', err);
    setTextWithTransition(userList, '<div style="color:#ef4444;">Failed to load users.</div>');
  }
}

if (createUserForm) {
  createUserForm.onsubmit = async e => {
    e.preventDefault();
    setTextWithTransition(userFormMsg, '');
    const email = document.getElementById('userEmail').value.trim().toLowerCase();
    const password = document.getElementById('userPassword').value;
    const role = document.getElementById('userRole').value;
    if (!email || !password || !role) {
      setTextWithTransition(userFormMsg, 'All fields are required.');
      return;
    }
    try {
          const res = await fetch('http://localhost:4001/api/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + getToken()
      },
      body: JSON.stringify({ email, password, role })
    });
      if (res.ok) {
        userFormMsg.className = 'user-form-message success-message';
        setTextWithTransition(userFormMsg, 'User created! 🎉');
        createUserForm.reset();
        loadUsers();
        
        // Auto-remove success message after 4 seconds
        setTimeout(() => {
          userFormMsg.innerHTML = '';
          userFormMsg.className = 'user-form-message';
        }, 4000);
      } else {
        const err = await res.json();
        userFormMsg.className = 'user-form-message error-message';
        setTextWithTransition(userFormMsg, (err.error || 'Failed to create user.') + ' ❌');
        
        // Auto-remove error message after 4 seconds
        setTimeout(() => {
          userFormMsg.innerHTML = '';
          userFormMsg.className = 'user-form-message';
        }, 4000);
      }
    } catch (err) {
      userFormMsg.className = 'user-form-message error-message';
      setTextWithTransition(userFormMsg, 'Failed to create user. ❌');
      
      // Auto-remove error message after 4 seconds
      setTimeout(() => {
        userFormMsg.innerHTML = '';
        userFormMsg.className = 'user-form-message';
      }, 4000);
    }
  };
}

async function populateDeveloperDropdown() {
  if (!assignToSelect) return;
  assignToSelect.innerHTML = '<option value="">Select Developer</option>';
  try {
    const res = await fetch('http://localhost:4001/api/users?role=developer', {
      headers: { Authorization: 'Bearer ' + getToken() }
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      console.error('populateDeveloperDropdown: Failed to fetch developers, status:', res.status, 'error:', errorData.error);
      setTextWithTransition(assignToSelect.parentElement, '<div style="color:red;">Failed to load developers.</div>');
      return;
    }
    const devs = await res.json();
    for (const dev of devs) {
      const opt = document.createElement('option');
      opt.value = dev.email;
      opt.textContent = dev.email;
      assignToSelect.appendChild(opt);
    }
  } catch (err) {
    console.error('populateDeveloperDropdown: Error fetching developers:', err);
    setTextWithTransition(assignToSelect.parentElement, '<div style="color:red;">Failed to load developers.</div>');
  }
}

// Update feedback form submission to include assignedTo
document.addEventListener('DOMContentLoaded', () => {
  // Screen capture availability hint
  const isSecure = location.protocol === 'https:' || location.hostname === 'localhost';
  const captureSupported = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);
  if (!isSecure || !captureSupported) {
    if (screenshotBtn) {
      screenshotBtn.disabled = true;
      const reasons = [];
      if (!isSecure) reasons.push('open this page via https:// or http://localhost');
      if (!captureSupported) reasons.push('use a browser that supports screen capture (e.g., Chrome/Edge)');
      screenshotBtn.title = 'Screen capture unavailable: ' + reasons.join('; ') + '. Use Upload instead.';
    }
  }
});

feedbackForm?.addEventListener('submit', async e => {
  e.preventDefault();
  if (!imageLoaded) {
    alert('Please upload or capture a screenshot first.');
    return;
  }
  const annotatedImage = canvas.toDataURL('image/png');
  const feedback = feedbackText.value;
  const email = localStorage.getItem('currentUser') || '';
  const assignedTo = assignToSelect.value;
  if (!assignedTo) {
    alert('Please select a developer to assign this feedback.');
    return;
  }
  // Get AI analysis if available and checkbox is checked
  let aiAnalysis = null;
  const includeAICheckbox = document.getElementById('includeAIAnalysis');
  if (includeAICheckbox && includeAICheckbox.checked && aiResult && aiResult.style.display !== 'none' && aiResult.innerHTML) {
    // Extract the raw AI analysis text from the formatted HTML
    const aiAnalysisElement = aiResult.querySelector('.ai-analysis-container');
    if (aiAnalysisElement) {
      // Convert the formatted HTML back to the original AI analysis text
      aiAnalysis = extractAIAnalysisFromHTML(aiAnalysisElement);
    }
  }
  
  try {
    const res = await fetch('http://localhost:4001/api/feedback', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + getToken() // Include JWT token
      },
      body: JSON.stringify({ 
        email, 
        feedback, 
        image: annotatedImage, 
        assignedTo,
        aiAnalysis 
      })
    });
    if (res.ok) {
      const hasAI = aiAnalysis ? ' (with AI Analysis)' : '';
      const developerEmoji = getDeveloperEmoji(assignedTo);
      showNotification(`${developerEmoji} Feedback submitted successfully! Email notification sent to assigned developer: ${assignedTo}${hasAI} 📧`, 'success');
      
      // Use the comprehensive reset function
      resetFeedbackForm();
      
    } else {
      const err = await res.json();
      showNotification('Failed to submit feedback: ' + (err.error || 'Unknown error') + ' 😔', 'error');
    }
  } catch (err) {
    showNotification('Failed to submit feedback: ' + err.message + ' 😔', 'error');
  }
});

// Function to get developer-specific emoji
function getDeveloperEmoji(developerEmail) {
  const emojis = [
    '👨‍💻', '👩‍💻', '🚀', '⚡', '🎯', '💡', '🔧', '🛠️', 
    '🎨', '🌟', '🔥', '💪', '🎪', '🎭', '🎪', '🎨'
  ];
  
  // Use developer email to consistently assign the same emoji
  const hash = developerEmail.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0);
    return a & a;
  }, 0);
  
  return emojis[Math.abs(hash) % emojis.length];
}

// Function to extract AI analysis text from formatted HTML
function extractAIAnalysisFromHTML(container) {
  if (!container) return null;
  
  let analysis = '';
  
  // Get all priority sections
  const sections = container.querySelectorAll('.priority-section');
  
  sections.forEach(section => {
    const title = section.querySelector('.priority-title');
    const content = section.querySelector('.priority-content');
    
    if (title && content) {
      // Extract the original title text (without HTML formatting)
      const titleText = title.textContent.trim();
      analysis += `## ${titleText}\n`;
      
      // Extract content and convert back to bullet points
      const contentText = content.innerHTML
        .replace(/<ul>/g, '')
        .replace(/<\/ul>/g, '')
        .replace(/<li>/g, '- ')
        .replace(/<\/li>/g, '\n')
        .replace(/<p>/g, '')
        .replace(/<\/p>/g, '\n')
        .replace(/<br>/g, '\n')
        .replace(/&nbsp;/g, ' ')
        .trim();
      
      analysis += contentText + '\n\n';
    }
  });
  
  return analysis.trim();
}

// Developer dashboard: show only assigned feedback
async function loadDevFeedback(email) {
  try {
    const res = await fetch('http://localhost:4001/api/feedback', {
      headers: { Authorization: 'Bearer ' + getToken() }
    });
    const data = await res.json();
    renderDevFeedbackTable(data.reverse());
  } catch (err) {
    setTextWithTransition(devFeedbackList, '<div style="color:#ef4444;">Failed to load feedback. ❌</div>');
  }
}
function renderDevFeedbackTable(feedbacks) {
  if (!feedbacks.length) {
    setTextWithTransition(devFeedbackList, '<div style="text-align:center;color:#888;">No feedback assigned to you yet. &#x1F60C;</div>');
    return;
  }
  let html = '<table class="feedback-table"><thead><tr><th>From</th><th>Comment</th><th>Status</th><th>Time</th><th>Screenshot</th><th>AI</th><th></th></tr></thead><tbody>';
  for (let i = 0; i < feedbacks.length; i++) {
    const fb = feedbacks[i];
    const statusClass = fb.resolved ? 'status-resolved' : 'status-unresolved';
    const statusText = fb.resolved ? '✅ Resolved' : '⏳ Pending';
    const rowClass = fb.resolved ? 'resolved-row' : '';
    const aiIndicator = fb.aiAnalysis ? '<span class="ai-indicator" title="AI Analysis Available">🤖</span>' : '';
    
    html += `<tr class="${rowClass}">
      <td>${fb.email}</td>
      <td>${fb.feedback.length > 40 ? fb.feedback.slice(0, 40) + '…' : fb.feedback}</td>
      <td><span class="status-badge ${statusClass}">${statusText}</span></td>
      <td>${new Date(fb.timestamp).toLocaleString()}</td>
      <td><img class="feedback-thumb" src="${fb.image}" alt="Screenshot thumbnail"></td>
      <td>${aiIndicator}</td>
      <td><button class="review-btn" data-id="${fb.id}" data-index="${i}">View</button></td>
    </tr>`;
  }
  html += '</tbody></table>';
  devFeedbackList.innerHTML = html;
  const buttons = document.querySelectorAll('#devFeedbackList .review-btn');
  buttons.forEach(btn => {
    btn.onclick = async () => {
      const id = btn.getAttribute('data-id');
      const index = parseInt(btn.getAttribute('data-index'));
      // Use the feedback data that's already loaded
      const feedback = feedbacks[index]; // Still passing full object to tester modal
      showDevFeedbackModal(feedback, id);
    };
  });
}

// Update developer feedback modal to show thread and allow commenting
async function showDevFeedbackModal(fb, id) { // Now consistently use the ID to fetch fresh data
  let fetchedFb = null;
  try {
    const res = await fetch(`http://localhost:4001/api/feedback/${id}`, { headers: { Authorization: 'Bearer ' + getToken() } });
    if (res.ok) {
      fetchedFb = await res.json();
    } else {
      throw new Error('Feedback not found on backend.');
    }
  } catch (err) {
    setTextWithTransition(modalDetails, '<div style="color:red;">Feedback not found. &#x274C;</div>');
    feedbackModal.style.display = 'flex';
    return;
  }
  // Use fetchedFb instead of fb from now on
  fb = fetchedFb;

  const statusClass = fb.resolved ? 'status-resolved' : 'status-unresolved';
  const statusText = fb.resolved ? '✅ Resolved' : '⏳ Pending';
  
  // Format AI analysis if available
  let aiAnalysisHTML = '';
  if (fb.aiAnalysis) {
    const formattedAnalysis = formatAIAnalysis(fb.aiAnalysis);
    aiAnalysisHTML = `
      <div class="ai-analysis-section">
        <h3 style="color: #007bff; margin: 15px 0 10px 0;">🤖 AI Analysis Report</h3>
        ${formattedAnalysis}
      </div>
    `;
  }
  
  modalDetails.innerHTML = `
    <div class="feedback-header">
      <div><b>From (Tester):</b> ${fb.email}</div>
      <div><b>Time:</b> ${new Date(fb.timestamp).toLocaleString()}</div>
      <div><b>Status:</b> <span id="devStatus" class="status-badge ${statusClass}">${statusText}</span></div>
    </div>
    <div class="feedback-content">
      <div><b>Comment:</b><br>${fb.feedback}</div>
      ${aiAnalysisHTML}
      <div><b>Threaded Comments:</b><br><div id="commentThread">${renderCommentThread(fb.comments)}</div></div>
      <img src="${fb.image}" alt="Full annotated screenshot" style="max-width:100%;margin:10px 0;">
    </div>
    <div class="feedback-actions">
      <button id="markResolvedBtn" class="${fb.resolved ? 'resolved-btn' : 'resolve-btn'}">
        ${fb.resolved ? '✅ Resolved' : '🔧 Mark as Resolved'}
      </button>
      <div class="comment-section">
        <input type="text" id="devCommentInput" placeholder="Add a comment/question..." style="width:60%;margin-left:10px;">
        <button id="addDevCommentBtn">💬 Add Comment</button>
      </div>
    </div>
  `;
  showModal();
  
  document.getElementById('markResolvedBtn').onclick = async () => {
    const btn = document.getElementById('markResolvedBtn');
    const originalText = btn.textContent;
    btn.disabled = true;
    btn.textContent = '⏳ Updating...';
    
    try {
      await updateDevFeedback(id, { resolved: !fb.resolved });
      const newStatus = !fb.resolved;
      setTextWithTransition(document.getElementById('devStatus'), newStatus ? '✅ Resolved' : '⏳ Pending');
      document.getElementById('devStatus').className = `status-badge ${newStatus ? 'status-resolved' : 'status-unresolved'}`;
      btn.textContent = newStatus ? '✅ Resolved' : '🔧 Mark as Resolved';
      btn.className = newStatus ? 'resolved-btn' : 'resolve-btn';
      
      // Show success message
      showNotification(newStatus ? 'Feedback marked as resolved! Email notification sent to tester. &#x2705;' : 'Feedback marked as unresolved. &#x23F3;', 'success');
    } catch (err) {
      btn.textContent = originalText;
      showNotification('Failed to update status. Please try again. &#x274C;', 'error');
    } finally {
      btn.disabled = false;
    }
  };
  
  document.getElementById('addDevCommentBtn').onclick = async () => {
    const text = document.getElementById('devCommentInput').value.trim();
    if (!text) return;
    
    const btn = document.getElementById('addDevCommentBtn');
    const originalText = btn.textContent;
    btn.disabled = true;
    btn.textContent = '⏳ Sending...';
    
    try {
      await updateDevFeedback(id, { comment: { author: 'developer', text } });
      // Reload thread
      const res = await fetch(`http://localhost:4001/api/feedback/${id}`, { headers: { Authorization: 'Bearer ' + getToken() } });
      const updated = await res.json();
      document.getElementById('commentThread').innerHTML = renderCommentThread(updated.comments);
      document.getElementById('devCommentInput').value = '';
      
              showNotification('💬 Comment added! Email notification sent to tester 📧', 'success');
    } catch (err) {
              showNotification('Failed to add comment. Please try again. 😔', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = originalText;
    }
  };
}

// Tester feedback modal: show thread, allow tester to comment, show badge if hasNewCommentForTester
async function showTesterFeedbackModal(fb, id) { // Now consistently use the ID to fetch fresh data
  let fetchedFb = null;
  try {
    const res = await fetch(`http://localhost:4001/api/feedback/${id}`, { headers: { Authorization: 'Bearer ' + getToken() } });
    if (res.ok) {
      fetchedFb = await res.json();
    } else {
      throw new Error('Feedback not found on backend.');
    }
  } catch (err) {
    setTextWithTransition(modalDetails, '<div style="color:red;">Feedback not found. &#x274C;</div>');
    showModal();
    return;
  }
  // Use fetchedFb instead of fb from now on
  fb = fetchedFb;

  const statusClass = fb.resolved ? 'status-resolved' : 'status-unresolved';
  const statusText = fb.resolved ? '✅ Resolved' : '⏳ Pending';
  
  modalDetails.innerHTML = `
    <div class="feedback-header">
      <div><b>Assigned Developer:</b> ${fb.assignedTo}</div>
      <div><b>Time:</b> ${new Date(fb.timestamp).toLocaleString()}</div>
      <div><b>Status:</b> <span id="testerStatus" class="status-badge ${statusClass}">${statusText}</span></div>
    </div>
    <div class="feedback-content">
      <div><b>Comment:</b><br>${fb.feedback}</div>
      <div><b>Threaded Comments:</b><br><div id="commentThread">${renderCommentThread(fb.comments)}</div></div>
      <img src="${fb.image}" alt="Full annotated screenshot" style="max-width:100%;margin:10px 0;">
    </div>
    <div class="feedback-actions">
      <button id="markResolvedBtn" class="${fb.resolved ? 'resolved-btn' : 'resolve-btn'}" style="margin-right: 10px;">
        ${fb.resolved ? '✅ Resolved' : '🔧 Mark as Resolved'}
      </button>
      <div class="comment-section">
        <input type="text" id="testerCommentInput" placeholder="Reply to developer..." style="width:60%;margin-left:10px;">
        <button id="addTesterCommentBtn">💬 Reply</button>
      </div>
    </div>
  ` + (fb.hasNewCommentForTester ? '<div class="notification-badge">🔔 New developer comment!</div>' : '');
  
  showModal();
  
  document.getElementById('addTesterCommentBtn').onclick = async () => {
    const text = document.getElementById('testerCommentInput').value.trim();
    if (!text) return;
    
    const btn = document.getElementById('addTesterCommentBtn');
    const originalText = btn.textContent;
    btn.disabled = true;
    btn.textContent = '⏳ Sending...';
    
    try {
      await updateDevFeedback(id, { comment: { author: 'tester', text } });
      // Reload thread
      const fbRes = await fetch('http://localhost:4001/api/feedback', { headers: { Authorization: 'Bearer ' + getToken() } });
      const allFeedback = await fbRes.json();
      const updated = allFeedback[index];
      document.getElementById('commentThread').innerHTML = renderCommentThread(updated.comments);
      document.getElementById('testerCommentInput').value = '';
      
      showNotification('💬 Reply sent! Email notification sent to developer 📧', 'success');
    } catch (err) {
              showNotification('Failed to send reply. Please try again. 😔', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = originalText;
    }
  };

  // Add mark resolved button logic for testers
  document.getElementById('markResolvedBtn').onclick = async () => {
    const btn = document.getElementById('markResolvedBtn');
    const originalText = btn.textContent;
    btn.disabled = true;
    btn.textContent = '⏳ Updating...';

    try {
      await updateDevFeedback(fb.id, { resolved: !fb.resolved });
      const newStatus = !fb.resolved;
      setTextWithTransition(document.getElementById('testerStatus'), newStatus ? '✅ Resolved' : '⏳ Pending');
      document.getElementById('testerStatus').className = `status-badge ${newStatus ? 'status-resolved' : 'status-unresolved'}`;
      btn.textContent = newStatus ? '✅ Resolved' : '🔧 Mark as Resolved';
      btn.className = newStatus ? 'resolved-btn' : 'resolve-btn';

      showNotification(newStatus ? 'Feedback marked as resolved! Email notification sent. &#x2705;' : 'Feedback marked as unresolved. &#x23F3;', 'success');
    } catch (err) {
      btn.textContent = originalText;
      showNotification('Failed to update status. Please try again. &#x274C;', 'error');
    } finally {
      btn.disabled = false;
    }
  };
}

async function updateDevFeedback(id, update) {
  try {
    const res = await fetch('http://localhost:4001/api/feedback/' + id, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + getToken()
      },
      body: JSON.stringify(update)
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      console.error('updateDevFeedback: Failed to update feedback, status:', res.status, 'error:', errorData.error);
      throw new Error('Failed to update feedback');
    }
    
    // Refresh the appropriate feedback list based on user role
    const role = localStorage.getItem('currentUserRole');
    if (role === 'developer') {
      await loadDevFeedback(localStorage.getItem('currentUser'));
    } else if (role === 'tester') {
      await loadAdminFeedback(); // This loads tester feedback too
    }
    
    return res.json();
  } catch (err) {
    showNotification('Failed to update feedback: ' + err.message + ' &#x274C;', 'error');
    throw err;
  }
}

// Function to update navigation visibility
function updateNavigationVisibility(isLoggedIn) {
  console.log('🔄 updateNavigationVisibility called with isLoggedIn:', isLoggedIn);
  
  if (homeLink) {
    homeLink.parentElement.style.display = isLoggedIn ? 'none' : 'block';
    console.log('🔄 Home link visibility:', isLoggedIn ? 'hidden' : 'visible');
  }
  if (loginLink) {
    loginLink.parentElement.style.display = isLoggedIn ? 'none' : 'block';
    console.log('🔄 Login link visibility:', isLoggedIn ? 'hidden' : 'visible');
  }
  if (signupLink) {
    signupLink.parentElement.style.display = isLoggedIn ? 'none' : 'block';
    console.log('🔄 Signup link visibility:', isLoggedIn ? 'hidden' : 'visible');
  }
  if (forgotPasswordLink) {
    forgotPasswordLink.parentElement.style.display = isLoggedIn ? 'none' : 'block';
    console.log('🔄 Forgot password link visibility:', isLoggedIn ? 'hidden' : 'visible');
  }
  // Logout button is now in the header, so it's always visible when main app is shown
  if (logoutBtn) {
    logoutBtn.style.display = isLoggedIn ? 'block' : 'none';
    console.log('🔄 Logout button visibility:', isLoggedIn ? 'visible' : 'hidden');
  }
}

// Helper function to safely set form display
function setFormDisplay(formElement, display) {
  if (formElement && typeof formElement.style !== 'undefined') {
    formElement.style.display = display;
  }
}

// Show/hide sections based on user role
function showOnly(form) {
  console.log('🔄 showOnly called with form:', form);
  
  setFormDisplay(loginForm, form === 'login' ? '' : 'none');
  setFormDisplay(signUpForm, form === 'signup' ? '' : 'none');
  setFormDisplay(forgotForm, form === 'forgot' ? '' : 'none');
  setFormDisplay(mainApp, form === 'main' ? '' : 'none');
  
  console.log('🔄 Form visibility set:', {
    login: loginForm.style.display,
    signup: signUpForm.style.display,
    forgot: forgotForm.style.display,
    main: mainApp.style.display
  });

  // Update navigation visibility based on form state
  const isLoggedIn = form === 'main';
  updateNavigationVisibility(isLoggedIn);

  if (form === 'main') {
    const email = localStorage.getItem('currentUser') || '';
    const role = localStorage.getItem('currentUserRole'); // Get the user's role
    
    const welcomeMessage = document.getElementById('welcomeMessage');
    if (welcomeMessage) setTextWithTransition(welcomeMessage, `Welcome, ${email}!`);
    const sidebarUserEmail = document.getElementById('sidebarUserEmail');
    if (sidebarUserEmail) sidebarUserEmail.textContent = email;

    // Hide all sections by default and then show based on role
    feedbackSection.style.display = 'none';
    adminReviewSection.style.display = 'none';
    adminUserSection.style.display = 'none';
    devDashboardSection.style.display = 'none';

    // Get parent bento grid items for user management, dev dashboard, and review feedback
    const userManagementSectionParent = document.getElementById('userManagementSectionParent');
    const devDashboardSectionParent = devDashboardSection.parentElement;
    const reviewFeedbackSectionParent = document.getElementById('reviewFeedbackSectionParent');

    // Hide parent bento grid items by default
    if (userManagementSectionParent) userManagementSectionParent.style.display = 'none';
    if (devDashboardSectionParent) devDashboardSectionParent.style.display = 'none';
    if (reviewFeedbackSectionParent) reviewFeedbackSectionParent.style.display = 'none';

    if (role === 'admin') {
      if (userManagementSectionParent) userManagementSectionParent.style.display = '';
      adminUserSection.style.display = 'block';
      if (reviewFeedbackSectionParent) reviewFeedbackSectionParent.style.display = '';
      adminReviewSection.style.display = '';
      if (submitFeedbackSectionParent) submitFeedbackSectionParent.style.display = 'none';
      feedbackSection.style.display = 'none';
      loadUsers();
      loadAdminFeedback();
    } else if (role === 'tester') {
      if (submitFeedbackSectionParent) submitFeedbackSectionParent.style.display = ''; // Submit Feedback
      feedbackSection.style.display = ''; // Submit Feedback
      if (reviewFeedbackSectionParent) reviewFeedbackSectionParent.style.display = ''; // Review Feedback
      adminReviewSection.style.display = ''; // Review Feedback (for their own submitted feedback)
      loadAdminFeedback(); // Load all feedback for testers to review their own or others
      if (assignToSelect) populateDeveloperDropdown(); // Testers still need to assign feedback
    } else if (role === 'developer') {
      if (devDashboardSectionParent) devDashboardSectionParent.style.display = '';
      devDashboardSection.style.display = 'block';
      if (submitFeedbackSectionParent) submitFeedbackSectionParent.style.display = 'none'; // Explicitly hide Submit Feedback for developers
      if (reviewFeedbackSectionParent) reviewFeedbackSectionParent.style.display = 'none'; // Hide Review Feedback for developers
      loadDevFeedback(email);
    } else {
      // Default or unassigned role - show only feedback submission
      if (submitFeedbackSectionParent) submitFeedbackSectionParent.style.display = '';
      feedbackSection.style.display = '';
    }
  }
}

// User storage helpers
function getUsers() {
  return JSON.parse(localStorage.getItem('users') || '{}');
}
function setUsers(users) {
  localStorage.setItem('users', JSON.stringify(users));
}

function getToken() {
  return localStorage.getItem('jwtToken') || '';
}
function setToken(token) {
  localStorage.setItem('jwtToken', token);
}
function clearAuth() {
  // Clear all authentication and user data
  localStorage.removeItem('jwtToken');
  localStorage.removeItem('currentUser');
  localStorage.removeItem('currentUserRole');
  
  // Clear any session storage data
  sessionStorage.clear();
  
  // Clear any cached data
  if (typeof caches !== 'undefined') {
    caches.keys().then(names => {
      names.forEach(name => {
        caches.delete(name);
      });
    });
  }
  
  // Reset application state
  setLoggedIn(false);
  
  // Clear any form data
  if (loginForm && typeof loginForm.reset === 'function') loginForm.reset();
  if (signUpForm && typeof signUpForm.reset === 'function') signUpForm.reset();
  if (forgotForm && typeof forgotForm.reset === 'function') forgotForm.reset();
  if (feedbackForm && typeof feedbackForm.reset === 'function') feedbackForm.reset();
  
  // Clear any canvas data
  if (canvas && ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas._image = null;
    imageLoaded = false;
  }
  
  // Clear any text annotation inputs
  const canvasWrapper = canvas ? canvas.closest('.canvas-wrapper') : null;
  if (canvasWrapper) {
    const wrapperInputs = canvasWrapper.querySelectorAll('input[type="text"]');
    wrapperInputs.forEach(input => input.remove());
  }
  const bodyInputs = document.body.querySelectorAll('input[type="text"]');
  bodyInputs.forEach(input => input.remove());
  
  // Clear file input
  if (uploadInput) uploadInput.value = '';
  
  // Reset tool selection
  setTool('draw');
  
  // Clear any AI results
  if (aiResult) {
    aiResult.style.display = 'none';
    aiResult.innerHTML = '';
  }
  
  // Hide AI include option
  const aiIncludeOption = document.getElementById('aiIncludeOption');
  if (aiIncludeOption) {
    aiIncludeOption.style.display = 'none';
  }
  
  // Reset developer dropdown
  if (assignToSelect) {
    assignToSelect.selectedIndex = 0;
  }
  
  // Clear any modal data
  if (feedbackModal) {
    modalDetails.innerHTML = '';
  }
  
  // Reset drawing state
  drawing = false;
  lastX = 0;
  lastY = 0;
  textInput = null;
  currentModalFeedback = null;
  
  console.log('✅ All user data and application state cleared');
}

// Notification system
let notificationTimeout;
function showNotification(message, type = 'info') {
  const notification = document.getElementById('notification');
  const notificationMessage = document.getElementById('notificationMessage');
  const closeButton = notification.querySelector('.close-notification');

  // Clear any existing timeout
  if (notificationTimeout) {
    clearTimeout(notificationTimeout);
  }

  // Set notification content and type
  notification.className = `notification notification-${type}`;
  setTextWithTransition(notificationMessage, message);
  
  // Show notification with animation
  notification.style.display = 'flex';
  // Force a reflow to ensure the transition works
  notification.offsetHeight;
  notification.classList.add('show');

  // Auto-hide after 4 seconds (4000ms)
  notificationTimeout = setTimeout(() => {
    hideNotification();
  }, 4000);

  // Add click listener for the close button
  if (closeButton) {
    closeButton.onclick = () => {
      hideNotification();
    };
  }
}

// Function to hide notification with animation
function hideNotification() {
  const notification = document.getElementById('notification');
  
  // Clear the timeout if it exists
  if (notificationTimeout) {
    clearTimeout(notificationTimeout);
    notificationTimeout = null;
  }
  
  // Remove show class to trigger animation
  notification.classList.remove('show');
  
  // Hide after animation completes
  notification.addEventListener('transitionend', function handler() {
    notification.style.display = 'none';
    notification.removeEventListener('transitionend', handler);
  }, { once: true });
}

// Close notification button - now removed from HTML, so this listener is not needed.
// document.getElementById('notificationClose')?.addEventListener('click', () => {
//   const notification = document.getElementById('notification');
//   notification.classList.remove('show');
//   if (notificationTimeout) clearTimeout(notificationTimeout);
//   notification.addEventListener('transitionend', function handler() {
//     notification.style.display = 'none';
//     notification.removeEventListener('transitionend', handler);
//   }, { once: true });
// });

// On load
if (isLoggedIn()) {
  // Verify token is still valid
  const token = getToken();
  if (token) {
    showOnly('main');
    updateNavigationVisibility(true);
  } else {
    // Token is invalid, clear everything and show login
    clearAuth();
    showOnly('login');
    updateNavigationVisibility(false);
  }
} else {
  // Just show login screen without clearing anything
  showOnly('login');
  updateNavigationVisibility(false);
}

// Update login, signup, forgot to use email
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Switch forms
if (signupLink) signupLink.addEventListener('click', e => { e.preventDefault(); showOnly('signup'); setTextWithTransition(signUpError, ''); });
if (forgotPasswordLink) forgotPasswordLink.addEventListener('click', e => { e.preventDefault(); showOnly('forgot'); setTextWithTransition(forgotError, ''); });
if (loginLink) loginLink.addEventListener('click', e => { e.preventDefault(); showOnly('login'); });
if (homeLink) homeLink.addEventListener('click', e => { e.preventDefault(); showOnly('login'); }); // Home link goes to login screen

// Sign Up logic
signUpForm.addEventListener('submit', async e => {
  e.preventDefault();
  const email = document.getElementById('signUpEmail').value.trim().toLowerCase();
  const password = document.getElementById('signUpPassword').value;
  const confirm = document.getElementById('signUpConfirm').value;
  if (!email || !password || !confirm) {
    setTextWithTransition(signUpError, 'All fields are required.');
    return;
  }
  if (!validateEmail(email)) {
    setTextWithTransition(signUpError, 'Please enter a valid email address.');
    return;
  }
  if (password !== confirm) {
    setTextWithTransition(signUpError, 'Passwords do not match.');
    return;
  }
  try {
    // Create user in backend with default role 'tester'
    const createRes = await fetch('http://localhost:4001/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role: 'tester' })
    });
    if (!createRes.ok) {
      const err = await createRes.json().catch(() => ({}));
      setTextWithTransition(signUpError, err.error || 'Failed to create user.');
      return;
    }
    // Auto-login after successful sign-up
    const loginRes = await fetch('http://localhost:4001/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!loginRes.ok) {
      setTextWithTransition(signUpError, 'Account created, but auto-login failed. Please log in.');
      return;
    }
    const data = await loginRes.json();
    setLoggedIn(true);
    localStorage.setItem('currentUser', data.email);
    localStorage.setItem('currentUserRole', data.role);
    setToken(data.token); // Store the JWT token after auto-login
    showOnly('main');
    signUpForm.reset();
    setTextWithTransition(signUpError, '');
  } catch (err) {
    setTextWithTransition(signUpError, 'Failed to sign up. Please try again.');
  }
});

// Forgot Password logic
forgotForm.addEventListener('submit', e => {
  e.preventDefault();
  const email = document.getElementById('forgotEmail').value.trim().toLowerCase();
  const newPassword = document.getElementById('forgotNewPassword').value;
  if (!validateEmail(email)) {
    setTextWithTransition(forgotError, 'Please enter a valid email address.');
    return;
  }
  let users = getUsers();
  if (!users[email]) {
    setTextWithTransition(forgotError, 'Email not found.');
    return;
  }
  users[email] = newPassword;
  setUsers(users);
  setTextWithTransition(forgotError, 'Password reset! You can now log in.');
  setTimeout(() => {
    showOnly('login');
    forgotForm.reset();
    setTextWithTransition(forgotError, '');
  }, 1200);
});

// Update login to store JWT token
if (loginForm) {
  loginForm.addEventListener('submit', async e => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value;
  
  console.log('🔐 Attempting login for:', email);
  
  if (!validateEmail(email)) {
    setTextWithTransition(loginError, 'Please enter a valid email address.');
    return;
  }
  try {
    const res = await fetch('http://localhost:4001/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (res.ok) {
      const data = await res.json();
      console.log('✅ Login successful:', data);
      
      setLoggedIn(true);
      localStorage.setItem('currentUser', data.email);
      localStorage.setItem('currentUserRole', data.role);
      setToken(data.token);
      
      // Show success notification
      showNotification(`🎉 Welcome back, ${data.email}!`, 'success');
      
      showOnly('main');
      setTextWithTransition(loginError, '');
      if (loginForm && typeof loginForm.reset === 'function') {
        loginForm.reset();
      }
      
      console.log('✅ Login state set:', {
        loggedIn: isLoggedIn(),
        user: localStorage.getItem('currentUser'),
        role: localStorage.getItem('currentUserRole'),
        token: getToken()
      });
    } else {
      const err = await res.json();
      console.log('❌ Login failed:', err);
      setTextWithTransition(loginError, err.error || 'Invalid email or password.');
    }
  } catch (err) {
    console.log('❌ Login error:', err);
    setTextWithTransition(loginError, 'Failed to login. Please check your connection.');
  }
  });
}

// Simple and reliable logout function with auto-refresh
if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
  console.log('🔄 Logout initiated');
  
  // Show logout notification
  showNotification('👋 Logged out successfully! All data cleared.', 'success');
  
  // Clear all authentication data
  clearAuth();
  
  // Use the existing showOnly function which is proven to work
  showOnly('login');
  
  // Focus on login email input for better UX
  setTimeout(() => {
    const loginEmailInput = document.getElementById('loginEmail');
    if (loginEmailInput) {
      loginEmailInput.focus();
      console.log('🔄 Login email input focused');
    }
  }, 100);
  
  console.log('✅ User logged out successfully');
  
  // Auto-refresh the page after logout to ensure clean state
  setTimeout(() => {
    console.log('🔄 Auto-refreshing page for clean login state');
    window.location.reload();
  }, 1500); // 1.5 seconds delay to show notification and allow user to see logout message
  });
}

// Screenshot (browser capture)
screenshotBtn.addEventListener('click', async () => {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
    alert('Screen capture not supported. Please use Upload.');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    const track = stream.getVideoTracks()[0];
    const imageCapture = new ImageCapture(track);
    const bitmap = await imageCapture.grabFrame();
    const img = new Image();
    const offscreen = document.createElement('canvas');
    offscreen.width = bitmap.width;
    offscreen.height = bitmap.height;
    offscreen.getContext('2d').drawImage(bitmap, 0, 0);
    img.onload = () => {
      const targetWidth = 600;
      const targetHeight = 300;
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      const scaledImg = new window.Image();
      scaledImg.src = canvas.toDataURL();
      canvas._image = scaledImg;
      imageLoaded = true;
      // triggerImageLoaded();
    };
    img.src = offscreen.toDataURL();
    track.stop();
  } catch (e) {
    alert('Failed to capture screen: ' + e.message);
  }
});

// Upload
uploadBtn.addEventListener('click', () => uploadInput.click());
uploadInput.addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const img = new Image();
  img.onload = () => {
    const targetWidth = 600;
    const targetHeight = 300;
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
    const scaledImg = new window.Image();
    scaledImg.src = canvas.toDataURL();
    canvas._image = scaledImg;
    imageLoaded = true;
    // triggerImageLoaded();
  };
  img.src = URL.createObjectURL(file);
});

// Annotation tools
setTool('draw');
drawTool.addEventListener('click', () => setTool('draw'));
highlightTool.addEventListener('click', () => setTool('highlight'));
textTool.addEventListener('click', () => setTool('text'));
clearTool.addEventListener('click', () => {
  // Remove all annotation input boxes from canvas wrapper and body
  const canvasWrapper = canvas.closest('.canvas-wrapper');
  if (canvasWrapper) {
    const wrapperInputs = canvasWrapper.querySelectorAll('input[type="text"]');
    wrapperInputs.forEach(input => input.remove());
  }
  const bodyInputs = document.body.querySelectorAll('input[type="text"]');
  bodyInputs.forEach(input => input.remove());
  if (imageLoaded) loadImageToCanvas(canvas._image);
});

// Canvas maximize/minimize functionality
const maximizeCanvasBtn = document.getElementById('maximizeCanvasBtn');
if (maximizeCanvasBtn) {
  maximizeCanvasBtn.addEventListener('click', toggleCanvasMaximize);
}



// Add escape key listener for canvas minimize
document.addEventListener('keydown', handleEscapeKey);

// Add resize listener to redraw canvas when window is resized
window.addEventListener('resize', () => {
  if (document.querySelector('.canvas-wrapper.maximized') && imageLoaded && canvas._image) {
    setTimeout(() => {
      redrawCanvas();
    }, 100);
  }
});

canvas.addEventListener('mousedown', e => {
  if (!imageLoaded) return;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  if (currentTool === 'draw' || currentTool === 'highlight') {
    drawing = true;
    lastX = x;
    lastY = y;
    ctx.beginPath();
    ctx.moveTo(x, y);
  } else if (currentTool === 'text') {
    // Allow multiple annotation inputs
    const textInput = document.createElement('input');
    textInput.type = 'text';
    textInput.placeholder = 'Type annotation...';
    textInput.style.position = 'absolute';
    
    // Position relative to the canvas wrapper
    const canvasWrapper = canvas.closest('.canvas-wrapper');
    const wrapperRect = canvasWrapper.getBoundingClientRect();
    const canvasRect = canvas.getBoundingClientRect();
    
    // Calculate position relative to canvas wrapper
    const relativeX = e.clientX - wrapperRect.left;
    const relativeY = e.clientY - wrapperRect.top;
    
    // Ensure the input stays within the canvas wrapper bounds
    const inputWidth = 120;
    const inputHeight = 30;
    const maxX = wrapperRect.width - inputWidth - 10;
    const maxY = wrapperRect.height - inputHeight - 10;
    
    const finalX = Math.max(10, Math.min(relativeX - inputWidth/2, maxX));
    const finalY = Math.max(10, Math.min(relativeY - inputHeight/2, maxY));
    
    textInput.style.left = finalX + 'px';
    textInput.style.top = finalY + 'px';
    textInput.style.zIndex = 10000;
    textInput.style.fontSize = '1rem';
    textInput.style.border = '1px solid #2563eb';
    textInput.style.borderRadius = '4px';
    textInput.style.padding = '2px 6px';
    textInput.style.background = '#fff';
    textInput.style.width = inputWidth + 'px';
    textInput.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.2)';
    
    textInput.onkeydown = ev => {
      if (ev.key === 'Enter') {
        ctx.font = '16px Segoe UI, Arial';
        ctx.fillStyle = '#2563eb';
        ctx.fillText(textInput.value, x, y + 16);
        textInput.remove();
      } else if (ev.key === 'Escape') {
        textInput.remove();
      }
    };
    
    // Append to canvas wrapper instead of body
    canvasWrapper.appendChild(textInput);
    textInput.focus();
  }
});

canvas.addEventListener('mousemove', e => {
  if (!drawing || !imageLoaded) return;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  if (currentTool === 'draw') {
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.lineTo(x, y);
    ctx.stroke();
  } else if (currentTool === 'highlight') {
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.7)';
    ctx.lineWidth = 10;
    ctx.lineTo(x, y);
    ctx.stroke();
  }
});

canvas.addEventListener('mouseup', () => {
  drawing = false;
  ctx.closePath();
});
canvas.addEventListener('mouseleave', () => {
  drawing = false;
  ctx.closePath();
}); 

aiBtn.addEventListener('click', async () => {
  const image = canvas.toDataURL('image/png');
  aiResult.style.display = 'none'; // Hide previous result
  aiBtn.disabled = true;
  const originalAiBtnText = aiBtn.textContent;
  aiBtn.textContent = 'Analyzing... ⏳'; // Set loading text
  try {
    const res = await fetch('http://localhost:4001/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + getToken()
      },
      body: JSON.stringify({ image })
    });
    if (res.ok) {
      const data = await res.json();
      const formattedAnalysis = formatAIAnalysis(data.analysis);
      setTextWithTransition(aiResult, formattedAnalysis);
      aiResult.style.display = 'block';
      
      // Show the AI include option when analysis is available
      const aiIncludeOption = document.getElementById('aiIncludeOption');
      if (aiIncludeOption) {
        aiIncludeOption.style.display = 'block';
      }
    } else {
      const err = await res.json();
      setTextWithTransition(aiResult, `AI analysis failed: ${err.error || 'Unknown error'} ❌`);
      aiResult.style.display = 'block';
      
      // Hide the AI include option if analysis failed
      const aiIncludeOption = document.getElementById('aiIncludeOption');
      if (aiIncludeOption) {
        aiIncludeOption.style.display = 'none';
      }
    }
  } catch (e) {
    setTextWithTransition(aiResult, `AI analysis failed: ${e.message} ❌`);
    aiResult.style.display = 'block';
    
    // Hide the AI include option if analysis failed
    const aiIncludeOption = document.getElementById('aiIncludeOption');
    if (aiIncludeOption) {
      aiIncludeOption.style.display = 'none';
    }
  } finally {
    aiBtn.disabled = false;
    aiBtn.textContent = originalAiBtnText; // Restore original text
  }
});

// Function to format AI analysis with priority-based styling
function formatAIAnalysis(analysis) {
  if (!analysis) return 'No analysis available';
  
  // Split the analysis into sections
  const sections = analysis.split('##');
  let formattedHTML = '<div class="ai-analysis-container">';
  
  sections.forEach(section => {
    if (!section.trim()) return;
    
    const lines = section.trim().split('\n');
    const title = lines[0].trim();
    const content = lines.slice(1).join('\n').trim();
    
    if (title.includes('🔴 HIGH PRIORITY')) {
      formattedHTML += `
        <div class="priority-section high-priority">
          <h3 class="priority-title high">🔴 HIGH PRIORITY ISSUES</h3>
          <div class="priority-content">${formatContent(content)}</div>
        </div>
      `;
    } else if (title.includes('🟡 MEDIUM PRIORITY')) {
      formattedHTML += `
        <div class="priority-section medium-priority">
          <h3 class="priority-title medium">🟡 MEDIUM PRIORITY ISSUES</h3>
          <div class="priority-content">${formatContent(content)}</div>
        </div>
      `;
    } else if (title.includes('🟢 LOW PRIORITY')) {
      formattedHTML += `
        <div class="priority-section low-priority">
          <h3 class="priority-title low">🟢 LOW PRIORITY ISSUES</h3>
          <div class="priority-content">${formatContent(content)}</div>
        </div>
      `;
    } else if (title.includes('📊 SUMMARY')) {
      formattedHTML += `
        <div class="priority-section summary-section">
          <h3 class="priority-title summary">📊 SUMMARY</h3>
          <div class="priority-content">${formatContent(content)}</div>
        </div>
      `;
    } else {
      // Handle any other sections
      formattedHTML += `
        <div class="priority-section">
          <h3 class="priority-title">${title}</h3>
          <div class="priority-content">${formatContent(content)}</div>
        </div>
      `;
    }
  });
  
  formattedHTML += '</div>';
  return formattedHTML;
}

// Function to format content with proper HTML
function formatContent(content) {
  if (!content) return '';
  
  return content
    .split('\n')
    .map(line => {
      line = line.trim();
      if (line.startsWith('- ')) {
        return `<li>${line.substring(2)}</li>`;
      } else if (line.startsWith('• ')) {
        return `<li>${line.substring(2)}</li>`;
      } else if (line.startsWith('* ')) {
        return `<li>${line.substring(2)}</li>`;
      } else if (line) {
        return `<p>${line}</p>`;
      }
      return '';
    })
    .filter(line => line)
    .join('')
    .replace(/<li>/g, '<ul><li>')
    .replace(/<\/li>/g, '</li></ul>')
    .replace(/<\/ul><ul>/g, '')
    .replace(/<ul><\/ul>/g, '');
} 