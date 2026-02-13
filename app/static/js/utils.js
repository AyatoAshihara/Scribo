/**
 * Scribo Design System - JavaScript Utilities
 * 
 * Includes:
 * - cn() function for class name composition
 * - showToast() for toast notifications
 * - AlertDialog for destructive actions
 */

/**
 * Compose class names (simplified clsx + tailwind-merge)
 * @param {...(string|boolean|null|undefined)} classes
 * @returns {string}
 */
function cn(...classes) {
  return classes
    .flat()
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Show toast notification
 * @param {string} message - Toast message
 * @param {'info'|'success'|'error'|'warning'} type - Toast type
 * @param {number} duration - Duration in ms (default: 3000)
 */
function showToast(message, type = 'info', duration = 3000) {
  let container = document.getElementById('sc-toast-container');
  
  // Create container if it doesn't exist
  if (!container) {
    container = document.createElement('div');
    container.id = 'sc-toast-container';
    container.className = 'sc-toast-container';
    document.body.appendChild(container);
  }
  
  const toast = document.createElement('div');
  toast.className = cn('sc-toast', `sc-toast-${type}`);
  toast.textContent = message;
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  
  container.appendChild(toast);
  
  // Trigger animation (compositor props only: opacity + transform)
  requestAnimationFrame(() => {
    toast.classList.add('show');
  });
  
  // Remove after duration
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 150);
  }, duration);
}

/**
 * AlertDialog for destructive/irreversible actions
 * (baseline-ui required: must use AlertDialog for destructive actions)
 * 
 * @param {Object} options
 * @param {string} options.title - Dialog title
 * @param {string} options.description - Dialog description
 * @param {string} options.confirmText - Confirm button text
 * @param {string} options.cancelText - Cancel button text (default: 'キャンセル')
 * @param {boolean} options.destructive - Is this a destructive action?
 * @returns {Promise<boolean>}
 */
function showAlertDialog({ 
  title, 
  description, 
  confirmText, 
  cancelText = 'キャンセル',
  destructive = false 
}) {
  return new Promise((resolve) => {
    // Create backdrop
    const backdrop = document.createElement('div');
    backdrop.className = 'sc-modal-backdrop animate-fade-in';
    backdrop.setAttribute('aria-hidden', 'true');
    
    // Create modal container
    const modal = document.createElement('div');
    modal.className = 'sc-modal';
    modal.setAttribute('role', 'alertdialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'alert-title');
    modal.setAttribute('aria-describedby', 'alert-desc');
    
    // Create modal content
    const content = document.createElement('div');
    content.className = 'sc-modal-content animate-scale-in';
    content.innerHTML = `
      <h2 id="alert-title" class="sc-modal-title">${title}</h2>
      <p id="alert-desc" class="sc-modal-description">${description}</p>
      <div class="sc-modal-actions">
        <button type="button" class="sc-btn sc-btn-secondary" data-action="cancel">
          ${cancelText}
        </button>
        <button type="button" class="sc-btn ${destructive ? 'sc-btn-danger' : 'sc-btn-primary'}" data-action="confirm">
          ${confirmText}
        </button>
      </div>
    `;
    
    modal.appendChild(content);
    document.body.appendChild(backdrop);
    document.body.appendChild(modal);
    
    // Focus management
    const confirmBtn = content.querySelector('[data-action="confirm"]');
    const cancelBtn = content.querySelector('[data-action="cancel"]');
    confirmBtn.focus();
    
    // Keyboard: Escape to cancel
    const handleKeydown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close(false);
      }
      // Trap focus within modal
      if (e.key === 'Tab') {
        const focusable = [cancelBtn, confirmBtn];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    
    document.addEventListener('keydown', handleKeydown);
    
    // Handle close (cleanup listener here)
    const close = (result) => {
      document.removeEventListener('keydown', handleKeydown);
      
      backdrop.style.opacity = '0';
      content.style.opacity = '0';
      content.style.transform = 'scale(0.95)';
      
      setTimeout(() => {
        backdrop.remove();
        modal.remove();
        resolve(result);
      }, 150);
    };
    
    // Event listeners
    confirmBtn.addEventListener('click', () => close(true));
    cancelBtn.addEventListener('click', () => close(false));
    backdrop.addEventListener('click', () => close(false));
  });
}

/**
 * Format time for timer display (tabular-nums)
 * @param {number} seconds
 * @returns {string}
 */
function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Format number with commas (tabular-nums)
 * @param {number} num
 * @returns {string}
 */
function formatNumber(num) {
  return num.toLocaleString('ja-JP');
}

/**
 * Debounce function
 * @param {Function} fn
 * @param {number} delay
 * @returns {Function}
 */
function debounce(fn, delay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), delay);
  };
}

// Export for use in other scripts
window.ScriboUtils = {
  cn,
  showToast,
  showAlertDialog,
  formatTime,
  formatNumber,
  debounce
};
