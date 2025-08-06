import React from 'react';
import { useNotification } from '../../common/js/hooks/useNotification.js';
import './Notification.css';

const Notification = () => {
  const notificationContext = useNotification();

  // Safety check for context
  if (!notificationContext) {
    console.warn('Notification component used outside of NotificationProvider');
    return null;
  }

  const { notification } = notificationContext;

  console.log('Notification component rendered. Notification state:', notification);

  if (!notification) {
    return null;
  }

  const { message, type } = notification;
  const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';

  return (
    <div className={`notification ${type}`}>
      <span className="notification-icon">{icon}</span>
      <p>{message}</p>
    </div>
  );
};

export default Notification;
