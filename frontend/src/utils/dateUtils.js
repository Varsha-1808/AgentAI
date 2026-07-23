export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(date);
};

export const formatRelativeDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);
  
  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  
  return formatDate(dateString);
};

export const daysUntil = (dateString) => {
  if (!dateString) return null;
  const date = new Date(dateString);
  const now = new Date();
  // Set both to midnight to count full days
  date.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  const diffTime = date - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const isOverdue = (dateString) => {
  const days = daysUntil(dateString);
  return days !== null && days < 0;
};

export const formatDeadline = (dateString) => {
  const days = daysUntil(dateString);
  if (days === null) return { text: 'No deadline', color: 'text-gray-500', urgency: 'none' };
  
  if (days < 0) return { text: `Overdue by ${Math.abs(days)} days`, color: 'text-red-600', urgency: 'high' };
  if (days === 0) return { text: 'Due today', color: 'text-red-600', urgency: 'high' };
  if (days <= 3) return { text: `Due in ${days} days`, color: 'text-red-500', urgency: 'high' };
  if (days <= 7) return { text: `Due in ${days} days`, color: 'text-yellow-600', urgency: 'medium' };
  return { text: `Due in ${days} days`, color: 'text-green-600', urgency: 'low' };
};

export const getMonthDays = (year, month) => {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  return { daysInMonth, firstDay };
};

export const getMonthName = (monthIndex) => {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return months[monthIndex];
};
