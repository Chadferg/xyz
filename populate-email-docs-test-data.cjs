const { emailTestData, documentTestData, combinedTestData } = require('./test/test-data/email-and-docs-test-data.js');

/**
 * Script to populate test data for email and document management pages
 * This script can be used to load test data into the application for testing purposes
 */

console.log('📧 Email and Document Test Data Summary');
console.log('=====================================');
console.log(`📨 Total Emails: ${emailTestData.length}`);
console.log(`📄 Total Documents: ${documentTestData.length}`);
console.log('');

// Email data breakdown
const emailsByPriority = emailTestData.reduce((acc, email) => {
  acc[email.priority] = (acc[email.priority] || 0) + 1;
  return acc;
}, {});

const emailsByStatus = emailTestData.reduce((acc, email) => {
  acc[email.status] = (acc[email.status] || 0) + 1;
  return acc;
}, {});

console.log('📧 Email Breakdown:');
console.log('  By Priority:');
Object.entries(emailsByPriority).forEach(([priority, count]) => {
  console.log(`    ${priority}: ${count}`);
});

console.log('  By Status:');
Object.entries(emailsByStatus).forEach(([status, count]) => {
  console.log(`    ${status}: ${count}`);
});

// Document data breakdown
const docsByType = documentTestData.reduce((acc, doc) => {
  acc[doc.type] = (acc[doc.type] || 0) + 1;
  return acc;
}, {});

const docsByStatus = documentTestData.reduce((acc, doc) => {
  acc[doc.status] = (acc[doc.status] || 0) + 1;
  return acc;
}, {});

const docsByDepartment = documentTestData.reduce((acc, doc) => {
  acc[doc.department] = (acc[doc.department] || 0) + 1;
  return acc;
}, {});

console.log('');
console.log('📄 Document Breakdown:');
console.log('  By Type:');
Object.entries(docsByType).forEach(([type, count]) => {
  console.log(`    ${type}: ${count}`);
});

console.log('  By Status:');
Object.entries(docsByStatus).forEach(([status, count]) => {
  console.log(`    ${status}: ${count}`);
});

console.log('  By Department:');
Object.entries(docsByDepartment).forEach(([dept, count]) => {
  console.log(`    ${dept}: ${count}`);
});

console.log('');
console.log('✅ Test data is ready for use!');
console.log('');
console.log('Usage Examples:');
console.log('- Import in React components: import { emailTestData, documentTestData } from "../../test/test-data/email-and-docs-test-data.js"');
console.log('- Use for testing email management page functionality');
console.log('- Use for testing document management page functionality');
console.log('- Test filtering, sorting, and search capabilities');
console.log('- Test AI features with realistic data');

// Export functions for programmatic use
module.exports = {
  emailTestData,
  documentTestData,
  combinedTestData,
  getEmailsByPriority: (priority) => emailTestData.filter(email => email.priority === priority),
  getEmailsByStatus: (status) => emailTestData.filter(email => email.status === status),
  getDocumentsByType: (type) => documentTestData.filter(doc => doc.type === type),
  getDocumentsByDepartment: (dept) => documentTestData.filter(doc => doc.department === dept),
  getUnreadEmails: () => emailTestData.filter(email => !email.isRead),
  getHighPriorityEmails: () => emailTestData.filter(email => email.priority === 'high'),
  getRecentDocuments: () => documentTestData.filter(doc => {
    const lastModified = new Date(doc.lastModified);
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    return lastModified > oneWeekAgo;
  })
};
