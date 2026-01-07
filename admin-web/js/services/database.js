// database.js - Database operations
import { getFirebaseDatabase } from './firebase.js';
import { ref, onValue, set, push, update, remove, get } from 'firebase/database';

let db = null;

export function initializeDatabase() {
  db = getFirebaseDatabase();
  return db;
}

// Issues operations (matching Android app structure)
export function subscribeToIssues(callback) {
  if (!db) initializeDatabase();
  const issuesRef = ref(db, 'issues');
  return onValue(issuesRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      const issues = Object.keys(data).map(key => ({ 
        id: key, 
        issueId: key,
        ...data[key] 
      }));
      callback(issues);
    } else {
      callback([]);
    }
  }, (error) => {
    console.error('Error subscribing to issues:', error);
    callback([]);
  });
}

export function updateIssue(issueId, updates) {
  if (!db) initializeDatabase();
  const issueRef = ref(db, `issues/${issueId}`);
  return update(issueRef, updates);
}

export function addIssue(issue) {
  if (!db) initializeDatabase();
  const issuesRef = ref(db, 'issues');
  const newRef = push(issuesRef);
  return set(newRef, issue);
}

export function deleteIssue(issueId) {
  if (!db) initializeDatabase();
  const issueRef = ref(db, `issues/${issueId}`);
  return remove(issueRef);
}

// Stats operations - calculated from issues
export function subscribeToStats(callback) {
  if (!db) initializeDatabase();
  const issuesRef = ref(db, 'issues');
  
  return onValue(issuesRef, (snapshot) => {
    const data = snapshot.val();
    let stats = {
      citizens: 0,
      requests: 0,
      revenue: 0,
      resolutionTime: 0
    };

    if (data) {
      const issues = Object.values(data);
      stats.requests = issues.filter(issue => issue.status === 'Pending' || issue.status === 'pending').length;
      stats.citizens = issues.length; // Total issues as proxy for citizen engagement
      
      // Calculate resolved issues for revenue estimation
      const resolvedIssues = issues.filter(issue => issue.status === 'Resolved' || issue.status === 'resolved');
      stats.revenue = resolvedIssues.length * 50; // Example calculation
      
      // Calculate average resolution time if available
      const issuesWithTime = issues.filter(issue => issue.resolvedAt && issue.timestamp);
      if (issuesWithTime.length > 0) {
        const totalTime = issuesWithTime.reduce((sum, issue) => {
          const time = new Date(issue.resolvedAt) - new Date(issue.timestamp);
          return sum + time;
        }, 0);
        stats.resolutionTime = Math.floor(totalTime / issuesWithTime.length / (1000 * 60 * 60)); // hours
      }
    }
    
    callback(stats);
  }, (error) => {
    console.error('Error subscribing to stats:', error);
    callback({
      citizens: 0,
      requests: 0,
      revenue: 0,
      resolutionTime: 0
    });
  });
}

export function updateStats(updates) {
  if (!db) initializeDatabase();
  const statsRef = ref(db, 'stats');
  return update(statsRef, updates);
}

// Operators operations
export function subscribeToOperators(callback) {
  if (!db) initializeDatabase();
  const operatorsRef = ref(db, 'operators');
  return onValue(operatorsRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      const operators = Object.keys(data).map(key => ({ id: key, ...data[key] }));
      callback(operators);
    } else {
      callback([]);
    }
  }, (error) => {
    console.error('Error subscribing to operators:', error);
    callback([]);
  });
}

export function updateOperator(operatorId, updates) {
  if (!db) initializeDatabase();
  const operatorRef = ref(db, `operators/${operatorId}`);
  return update(operatorRef, updates);
}

export function addOperator(operator) {
  if (!db) initializeDatabase();
  const operatorsRef = ref(db, 'operators');
  const newRef = push(operatorsRef);
  return set(newRef, operator);
}

// Reports operations - using issues as reports
export function subscribeToReports(callback) {
  if (!db) initializeDatabase();
  // Reports are essentially the same as issues in this context
  return subscribeToIssues(callback);
}

export function updateReport(reportId, updates) {
  if (!db) initializeDatabase();
  const reportRef = ref(db, `issues/${reportId}`);
  return update(reportRef, updates);
}

export function addReport(report) {
  if (!db) initializeDatabase();
  return addIssue(report);
}

// Alerts operations - derived from pending/urgent issues
export function subscribeToAlerts(callback) {
  if (!db) initializeDatabase();
  const issuesRef = ref(db, 'issues');
  
  return onValue(issuesRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      const issues = Object.keys(data).map(key => ({ id: key, ...data[key] }));
      
      // Convert recent pending issues to alerts
      const alerts = issues
        .filter(issue => issue.status === 'Pending' || issue.status === 'pending')
        .slice(0, 5) // Get most recent 5
        .map(issue => ({
          id: issue.id || issue.issueId,
          type: issue.issueType || issue.type || 'Issue',
          message: issue.description || 'New issue reported',
          timestamp: issue.timestamp || Date.now(),
          severity: 'medium'
        }));
      
      callback(alerts);
    } else {
      callback([]);
    }
  }, (error) => {
    console.error('Error subscribing to alerts:', error);
    callback([]);
  });
}

export function updateOperatorStatus(operatorId, status) {
  if (!db) initializeDatabase();
  const operatorRef = ref(db, `operators/${operatorId}`);
  return update(operatorRef, { status });
}

export function updateReportStatus(reportId, status) {
  if (!db) initializeDatabase();
  const reportRef = ref(db, `issues/${reportId}`);
  return update(reportRef, { status });
}

// Get single issue
export async function getIssue(issueId) {
  if (!db) initializeDatabase();
  const issueRef = ref(db, `issues/${issueId}`);
  const snapshot = await get(issueRef);
  if (snapshot.exists()) {
    return { id: issueId, issueId, ...snapshot.val() };
  }
  return null;
}