// database.js - Database operations
import { getFirebaseDatabase } from './firebase.js';
import { ref, onValue, set, push, update, remove } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-database.js';

let db = null;

export function initializeDatabase() {
  db = getFirebaseDatabase();
  return db;
}

// Stats operations
export function subscribeToStats(callback) {
  if (!db) initializeDatabase();
  const statsRef = ref(db, 'stats');
  return onValue(statsRef, (snapshot) => {
    const data = snapshot.val() || {
      citizens: 0,
      requests: 0,
      revenue: 0,
      resolutionTime: 0
    };
    callback(data);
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
      // Default data
      const defaultOperators = [];
      callback(defaultOperators);
    }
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

// Reports operations
export function subscribeToReports(callback) {
  if (!db) initializeDatabase();
  const reportsRef = ref(db, 'reports');
  return onValue(reportsRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      const reports = Object.keys(data).map(key => ({ id: key, ...data[key] }));
      callback(reports);
    } else {
      // Default data
      const defaultReports = [];
      callback(defaultReports);
    }
  });
}

export function updateReport(reportId, updates) {
  if (!db) initializeDatabase();
  const reportRef = ref(db, `reports/${reportId}`);
  return update(reportRef, updates);
}

export function addReport(report) {
  if (!db) initializeDatabase();
  const reportsRef = ref(db, 'reports');
  const newRef = push(reportsRef);
  return set(newRef, report);
}

// Alerts operations
export function subscribeToAlerts(callback) {
  if (!db) initializeDatabase();
  const alertsRef = ref(db, 'alerts');
  return onValue(alertsRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      const alerts = Object.keys(data).map(key => ({ id: key, ...data[key] }));
      callback(alerts);
    } else {
      // Default data
      const defaultAlerts = [];
      callback(defaultAlerts);
    }
  });
}

export function updateOperatorStatus(operatorId, status) {
  if (!db) initializeDatabase();
  const operatorRef = ref(db, `operators/${operatorId}`);
  return update(operatorRef, { status });
}

export function updateReportStatus(reportId, status) {
  if (!db) initializeDatabase();
  const reportRef = ref(db, `reports/${reportId}`);
  return update(reportRef, { status });
}