
import { useMemo, useState } from 'react'
import {
  CalendarDays,
  Clock,
  LogIn,
  LogOut,
  CheckCircle,
  Timer,
  CalendarCheck,
  BriefcaseBusiness,
  History,
  Coffee,
} from 'lucide-react'
import './EmployeeAttendance.css'

type AttendanceStatus = 'Present' | 'Late' | 'Absent'

interface AttendanceRecord {
  id: number
  date: string
  day: string
  checkIn: string
  checkOut: string
  hours: string
  status: AttendanceStatus
}

const initialRecords: AttendanceRecord[] = [
  {
    id: 1,
    date: 'Nov 27, 2026',
    day: 'Friday',
    checkIn: '08:30 AM',
    checkOut: '05:00 PM',
    hours: '8h 30m',
    status: 'Present',
  },
  {
    id: 2,
    date: 'Nov 26, 2026',
    day: 'Thursday',
    checkIn: '08:45 AM',
    checkOut: '05:00 PM',
    hours: '8h 15m',
    status: 'Present',
  },
  {
    id: 3,
    date: 'Nov 25, 2026',
    day: 'Wednesday',
    checkIn: '09:15 AM',
    checkOut: '05:00 PM',
    hours: '7h 45m',
    status: 'Late',
  },
  {
    id: 4,
    date: 'Nov 24, 2026',
    day: 'Tuesday',
    checkIn: '08:30 AM',
    checkOut: '05:00 PM',
    hours: '8h 30m',
    status: 'Present',
  },
  {
    id: 5,
    date: 'Nov 23, 2026',
    day: 'Monday',
    checkIn: '08:40 AM',
    checkOut: '05:00 PM',
    hours: '8h 20m',
    status: 'Present',
  },
]

function EmployeeAttendance() {
  const [records, setRecords] = useState<AttendanceRecord[]>(initialRecords)
  const [isClockedIn, setIsClockedIn] = useState(false)
  const [checkInTime, setCheckInTime] = useState<string | null>(null)
  const [checkOutTime, setCheckOutTime] = useState<string | null>(null)
  const [selectedMonth, setSelectedMonth] = useState('November 2026')

  const today = new Date()

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    })

  const formatDate = (date: Date) =>
    date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })

  const formatHours = (start: Date, end: Date) => {
    const minutes = Math.max(0, Math.floor((end.getTime() - start.getTime()) / 60000))
    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60
    return `${hours}h ${remainingMinutes}m`
  }

  const presentDays = records.filter(
    (record) => record.status === 'Present',
  ).length

  const lateDays = records.filter(
    (record) => record.status === 'Late',
  ).length

  const totalDays = records.length

  const handleClockIn = () => {
    if (isClockedIn || checkOutTime) return

    const now = new Date()
    setCheckInTime(formatTime(now))
    setIsClockedIn(true)
  }

  const handleClockOut = () => {
    if (!isClockedIn || !checkInTime) return

    const now = new Date()
    const checkOut = formatTime(now)

    const [time, period] = checkInTime.split(' ')
    const [hours, minutes] = time.split(':').map(Number)

    let startHour = hours % 12
    if (period === 'PM') startHour += 12

    const start = new Date(now)
    start.setHours(startHour, minutes, 0, 0)

    const newRecord: AttendanceRecord = {
      id: Date.now(),
      date: formatDate(now),
      day: now.toLocaleDateString('en-US', { weekday: 'long' }),
      checkIn: checkInTime,
      checkOut,
      hours: formatHours(start, now),
      status: startHour > 8 || (startHour === 8 && minutes > 30)
        ? 'Late'
        : 'Present',
    }

    setRecords((previous) => [
      newRecord,
      ...previous.filter((record) => record.date !== newRecord.date),
    ])

    setCheckOutTime(checkOut)
    setIsClockedIn(false)
  }

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const date = new Date(record.date)
      const month = date.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      })

      return month === selectedMonth
    })
  }, [records, selectedMonth])

  const currentStatus = isClockedIn
    ? 'Currently Working'
    : checkOutTime
      ? 'Work Completed'
      : 'Not Clocked In'

  return (
    <div className="employee-attendance-section">

      {/* Page Heading */}
      <div className="employee-attendance-heading">
        <div>
          <span className="employee-attendance-eyebrow">
            EMPLOYEE WORKSPACE
          </span>
          <h1>Attendance</h1>
          <p>
            Track your working hours, manage daily attendance,
            and review your attendance history.
          </p>
        </div>

        <div className="employee-attendance-date">
          <CalendarDays size={17} />
          <span>
            {today.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
        </div>
      </div>

      {/* Attendance Statistics */}
      <div className="employee-attendance-stats">

        <div className="employee-attendance-stat">
          <div className="employee-attendance-stat-icon gold">
            <CalendarCheck size={21} />
          </div>
          <div>
            <span>Present Days</span>
            <h2>{presentDays}</h2>
            <small>Recorded attendance</small>
          </div>
        </div>

        <div className="employee-attendance-stat">
          <div className="employee-attendance-stat-icon green">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Attendance Rate</span>
            <h2>
              {totalDays
                ? `${Math.round((presentDays / totalDays) * 100)}%`
                : '0%'}
            </h2>
            <small>Based on recorded days</small>
          </div>
        </div>

        <div className="employee-attendance-stat">
          <div className="employee-attendance-stat-icon orange">
            <Clock size={21} />
          </div>
          <div>
            <span>Late Days</span>
            <h2>{lateDays}</h2>
            <small>Recorded late arrivals</small>
          </div>
        </div>

        <div className="employee-attendance-stat">
          <div className="employee-attendance-stat-icon blue">
            <BriefcaseBusiness size={21} />
          </div>
          <div>
            <span>Recorded Days</span>
            <h2>{totalDays}</h2>
            <small>Attendance history</small>
          </div>
        </div>

      </div>

      {/* Clock In / Clock Out */}
      <div className="employee-attendance-main-grid">

        <div className="employee-clock-card">
          <div className="employee-clock-card-top">
            <div>
              <span className="employee-clock-eyebrow">
                DAILY ATTENDANCE
              </span>
              <h2>Time Tracking</h2>
              <p>Record your working time for today.</p>
            </div>

            <div className={`employee-clock-status ${
              isClockedIn ? 'working' : checkOutTime ? 'completed' : 'waiting'
            }`}>
              <span />
              {currentStatus}
            </div>
          </div>

          <div className="employee-clock-time">
            {today.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })}
          </div>

          <div className="employee-clock-date">
            {today.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </div>

          <div className="employee-clock-actions">
            <button
              className="employee-clock-in-btn"
              onClick={handleClockIn}
              disabled={isClockedIn || !!checkOutTime}
            >
              <LogIn size={18} />
              Clock In
            </button>

            <button
              className="employee-clock-out-btn"
              onClick={handleClockOut}
              disabled={!isClockedIn}
            >
              <LogOut size={18} />
              Clock Out
            </button>
          </div>

          <div className="employee-clock-info">
            <div>
              <span>Check In</span>
              <strong>{checkInTime || '--:--'}</strong>
            </div>

            <div>
              <span>Check Out</span>
              <strong>{checkOutTime || '--:--'}</strong>
            </div>
          </div>
        </div>

        {/* Today's Summary */}
        <div className="employee-attendance-summary">
          <div className="employee-attendance-summary-heading">
            <div>
              <span>YOUR DAILY OVERVIEW</span>
              <h2>Today's Summary</h2>
            </div>
            <Timer size={21} />
          </div>

          <div className="employee-attendance-summary-item">
            <div className="employee-attendance-summary-icon gold">
              <LogIn size={17} />
            </div>
            <div>
              <span>Clock In Time</span>
              <strong>{checkInTime || 'Not started'}</strong>
            </div>
          </div>

          <div className="employee-attendance-summary-item">
            <div className="employee-attendance-summary-icon orange">
              <LogOut size={17} />
            </div>
            <div>
              <span>Clock Out Time</span>
              <strong>{checkOutTime || 'Not completed'}</strong>
            </div>
          </div>

          <div className="employee-attendance-summary-item">
            <div className="employee-attendance-summary-icon green">
              <Clock size={17} />
            </div>
            <div>
              <span>Working Status</span>
              <strong>{currentStatus}</strong>
            </div>
          </div>

          <div className="employee-attendance-note">
            <Coffee size={16} />
            <p>
              Remember to clock out when you finish your working day.
            </p>
          </div>
        </div>

      </div>

      {/* Attendance History */}
      <div className="employee-attendance-history">

        <div className="employee-attendance-history-heading">
          <div>
            <span>ATTENDANCE RECORDS</span>
            <h2>Attendance History</h2>
            <p>Review your previous attendance records.</p>
          </div>

          <div className="employee-attendance-month-filter">
            <CalendarDays size={16} />
            <select
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
            >
              <option value="November 2026">November 2026</option>
              <option value="December 2026">December 2026</option>
            </select>
          </div>
        </div>

        <div className="employee-attendance-table-wrapper">
          <table className="employee-attendance-table">
            <thead>
              <tr>
                <th>DATE</th>
                <th>DAY</th>
                <th>CHECK IN</th>
                <th>CHECK OUT</th>
                <th>WORKING HOURS</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {filteredRecords.map((record) => (
                <tr key={record.id}>
                  <td>
                    <strong>{record.date}</strong>
                  </td>
                  <td>{record.day}</td>
                  <td>{record.checkIn}</td>
                  <td>{record.checkOut}</td>
                  <td>
                    <strong>{record.hours}</strong>
                  </td>
                  <td>
                    <span className={`employee-attendance-badge ${
                      record.status.toLowerCase()
                    }`}>
                      <span />
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="employee-attendance-empty">
                      <History size={30} />
                      <h3>No Attendance Records</h3>
                      <p>No records are available for this month.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  )
}

export default EmployeeAttendance
