-- ============================================================
-- Guru ka Langar — MySQL Schema
-- Run: mysql -u root -p guru_ka_langar < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS guru_ka_langar CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE guru_ka_langar;

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id            CHAR(36)      PRIMARY KEY DEFAULT (UUID()),
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(150)  UNIQUE NULL,
  phone         VARCHAR(15)   UNIQUE NULL,
  login_type    ENUM('email','phone') NOT NULL,
  otp_code      VARCHAR(6)    NULL,
  otp_expires_at DATETIME     NULL,
  otp_verified  TINYINT(1)    DEFAULT 0,
  is_suspended  TINYINT(1)    DEFAULT 0,
  suspend_reason TEXT         NULL,
  fake_strike   INT           DEFAULT 0,
  created_at    DATETIME      DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_contact CHECK (email IS NOT NULL OR phone IS NOT NULL)
) ENGINE=InnoDB;

-- ============================================================
-- LANGARS
-- ============================================================
CREATE TABLE IF NOT EXISTS langars (
  id              CHAR(36)      PRIMARY KEY DEFAULT (UUID()),
  user_id         CHAR(36)      NOT NULL,
  title           VARCHAR(200)  NOT NULL,
  description     TEXT          NULL,
  address         TEXT          NOT NULL,
  lat             DECIMAL(10,7) NOT NULL,
  lng             DECIMAL(10,7) NOT NULL,
  langar_date     DATE          NOT NULL,
  time_start      TIME          NOT NULL,
  time_end        TIME          NOT NULL,
  organizer_name  VARCHAR(100)  NULL,
  contact_phone   VARCHAR(15)   NULL,
  photo_url       VARCHAR(500)  NULL,
  status          ENUM('pending','approved','rejected') DEFAULT 'pending',
  confirm_count   INT           DEFAULT 0,
  report_count    INT           DEFAULT 0,
  created_at      DATETIME      DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_date (langar_date),
  INDEX idx_status (status),
  INDEX idx_location (lat, lng)
) ENGINE=InnoDB;

-- ============================================================
-- VERIFICATIONS (confirm or report per langar per user)
-- ============================================================
CREATE TABLE IF NOT EXISTS verifications (
  id          CHAR(36)    PRIMARY KEY DEFAULT (UUID()),
  langar_id   CHAR(36)    NOT NULL,
  user_id     CHAR(36)    NOT NULL,
  verdict     ENUM('confirm','report') NOT NULL,
  created_at  DATETIME    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (langar_id) REFERENCES langars(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)   REFERENCES users(id)   ON DELETE CASCADE,
  UNIQUE KEY uq_vote (langar_id, user_id)
) ENGINE=InnoDB;

-- ============================================================
-- OTP RATE LIMIT
-- ============================================================
CREATE TABLE IF NOT EXISTS otp_attempts (
  id              CHAR(36)    PRIMARY KEY DEFAULT (UUID()),
  identifier      VARCHAR(150) NOT NULL,
  attempt_count   INT          DEFAULT 1,
  window_start    DATETIME     DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_identifier (identifier)
) ENGINE=InnoDB;
