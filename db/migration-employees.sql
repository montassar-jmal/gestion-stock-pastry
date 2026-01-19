-- Migration pour la gestion des employés
-- Exécutez ce script dans phpMyAdmin ou via MySQL

-- Table des employés
CREATE TABLE IF NOT EXISTS employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  firstName VARCHAR(100) NOT NULL,
  lastName VARCHAR(100) NOT NULL,
  phone VARCHAR(50) NULL,
  salary DECIMAL(10, 2) NOT NULL DEFAULT 0,
  hireDate DATE NOT NULL DEFAULT (CURRENT_DATE),
  status VARCHAR(50) NOT NULL DEFAULT 'active',
  notes TEXT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table de présence (attendance)
CREATE TABLE IF NOT EXISTS attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employeeId INT NOT NULL,
  workDate DATE NOT NULL,
  checkIn TIME NULL,
  checkOut TIME NULL,
  hoursWorked DECIMAL(4, 2) DEFAULT 0,
  status VARCHAR(50) NOT NULL DEFAULT 'present',
  notes TEXT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_employee_date (employeeId, workDate),
  CONSTRAINT fk_attendance_employee FOREIGN KEY (employeeId) REFERENCES employees(id) ON DELETE CASCADE
);

-- Table des acomptes (advances)
CREATE TABLE IF NOT EXISTS advances (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employeeId INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  advanceDate DATE NOT NULL DEFAULT (CURRENT_DATE),
  reason TEXT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_advances_employee FOREIGN KEY (employeeId) REFERENCES employees(id) ON DELETE CASCADE
);

-- Index pour améliorer les performances
CREATE INDEX idx_attendance_date ON attendance(workDate);
CREATE INDEX idx_attendance_employee ON attendance(employeeId);
CREATE INDEX idx_advances_employee ON advances(employeeId);
CREATE INDEX idx_advances_date ON advances(advanceDate);

