// frontend/src/services/notificationService.js

// Simulate sending email (in real app, this would call backend)
export const sendNotification = async (type, data) => {
  const notifications = {
    leaveApproved: {
      subject: 'Your Leave Request Approved',
      message: `Your leave request from ${data.startDate} to ${data.endDate} has been approved!`,
      icon: '✅'
    },
    leaveRejected: {
      subject: 'Your Leave Request Rejected',
      message: `Your leave request from ${data.startDate} to ${data.endDate} was rejected.`,
      icon: '❌'
    },
    complaintUpdated: {
      subject: 'Your Complaint Status Updated',
      message: `Your complaint "${data.title}" status changed to ${data.status}`,
      icon: '📋'
    },
    newNotice: {
      subject: 'New Hostel Notice',
      message: `New notice: ${data.title}`,
      icon: '📢'
    },
    leaveApplied: {
      subject: 'Leave Request Submitted',
      message: `Your leave request from ${data.startDate} to ${data.endDate} has been submitted for approval.`,
      icon: '📤'
    }
  };

  const notification = notifications[type];

  if (notification) {
    // Show toast notification
    showToast(notification.icon, notification.subject, notification.message);

    // In real app, send email here:
    // await API.post('/send-email', {
    //   to: user.email,
    //   subject: notification.subject,
    //   message: notification.message
    // });

    console.log('📧 [EMAIL] Sent to user:', notification);
  }
};

// Toast notification component
export const showToast = (icon, title, message) => {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: white;
    padding: 1.5rem;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 9999;
    max-width: 300px;
    animation: slideIn 0.3s ease-out;
  `;

  toast.innerHTML = `
    <div style="display: flex; gap: 1rem; align-items: start;">
      <div style="font-size: 24px;">${icon}</div>
      <div>
        <p style="font-weight: 600; margin: 0; color: #1f2937;">${title}</p>
        <p style="margin: 0.5rem 0 0 0; color: #6b7280; font-size: 14px;">${message}</p>
      </div>
      <button onclick="this.parentElement.parentElement.remove()" 
        style="background: none; border: none; cursor: pointer; font-size: 18px; color: #9ca3af;">×</button>
    </div>
    <style>
      @keyframes slideIn {
        from {
          transform: translateX(400px);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
    </style>
  `;

  document.body.appendChild(toast);

  // Auto remove after 5 seconds
  setTimeout(() => toast.remove(), 5000);
};