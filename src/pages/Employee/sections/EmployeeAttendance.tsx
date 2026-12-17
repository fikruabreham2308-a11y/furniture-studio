
import { useEffect, useMemo, useState } from 'react'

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

import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  Timestamp,
} from 'firebase/firestore'

import { db } from '../../../config/firebase'
import { useAuth } from '../../../context/AuthContext'

import './EmployeeAttendance.css'

type AttendanceStatus = 'Present' | 'Late'

interface AttendanceRecord {
  id: string
  employeeId: string
  employeeName: string
  dateKey: string
  date: string
  day: string
  checkIn: string
  checkOut: string
  checkInAt: Timestamp | null
  checkOutAt: Timestamp | null
  workingMinutes: number
  status: AttendanceStatus
}

function getDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function formatTime(date: Date) {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatDate(date: Date) {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatDuration(totalSeconds: number) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds))

  const hours = Math.floor(safeSeconds / 3600)
  const minutes = Math.floor((safeSeconds % 3600) / 60)
  const seconds = safeSeconds % 60

  return [
    String(hours).padStart(2, '0'),
    String(minutes).padStart(2, '0'),
    String(seconds).padStart(2, '0'),
  ].join(':')
}

function getRecordWorkingSeconds(record: AttendanceRecord) {
  if (record.checkInAt && record.checkOutAt) {
    return Math.max(
      0,
      Math.floor(
        (record.checkOutAt.toMillis() -
          record.checkInAt.toMillis()) / 1000
      )
    )
  }

  return Math.max(0, record.workingMinutes * 60)
}

function getMonthLabel(dateKey: string) {
  const [year, month] = dateKey.split('-').map(Number)

  return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message
  }

  return 'An unexpected error occurred.'
}

function EmployeeAttendance() {
  const { firebaseUser } = useAuth()

  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // The real-world clock updates every second.
  const [currentTime, setCurrentTime] = useState(Date.now())

  // Temporary record used while Clock In is being saved.
  const [optimisticTodayRecord, setOptimisticTodayRecord] =
    useState<AttendanceRecord | null>(null)

  // Local checkout time freezes the timer immediately.
  const [localClockOutAt, setLocalClockOutAt] =
    useState<number | null>(null)

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentTime(Date.now())
    }, 1000)

    return () => window.clearInterval(interval)
  }, [])

  const today = new Date(currentTime)
  const todayKey = getDateKey(today)
  const todayMonth = getMonthLabel(todayKey)

  const [selectedMonth, setSelectedMonth] = useState(todayMonth)

  // Reset temporary state when a new day begins.
  useEffect(() => {
    setLocalClockOutAt(null)
    setOptimisticTodayRecord(null)
  }, [todayKey])

  // Listen to the logged-in employee's attendance records.
  useEffect(() => {
    if (!firebaseUser?.uid) {
      setRecords([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    const attendanceQuery = query(
      collection(db, 'employeeAttendance'),
      where('employeeId', '==', firebaseUser.uid)
    )

    const unsubscribe = onSnapshot(
      attendanceQuery,
      (snapshot) => {
        const loadedRecords: AttendanceRecord[] =
          snapshot.docs.map((document) => {
            // Estimate pending server timestamps.
            const data = document.data({
              serverTimestamps: 'estimate',
            })

            return {
              id: document.id,
              employeeId: data.employeeId ?? '',
              employeeName: data.employeeName ?? 'Employee',
              dateKey: data.dateKey ?? '',
              date: data.date ?? '',
              day: data.day ?? '',
              checkIn: data.checkInTime ?? '',
              checkOut: data.checkOutTime ?? '',

              checkInAt:
                data.checkInAt instanceof Timestamp
                  ? data.checkInAt
                  : null,

              checkOutAt:
                data.checkOutAt instanceof Timestamp
                  ? data.checkOutAt
                  : null,

              workingMinutes: Number(data.workingMinutes ?? 0),

              status:
                data.status === 'Late' ? 'Late' : 'Present',
            }
          })

        loadedRecords.sort((a, b) =>
          b.dateKey.localeCompare(a.dateKey)
        )

        setRecords(loadedRecords)

        // Clear the temporary record once Firestore has received it.
        setOptimisticTodayRecord((current) => {
          if (
            current &&
            snapshot.docs.some(
              (document) => document.id === current.id
            )
          ) {
            return null
          }

          return current
        })

        setLoading(false)
      },
      (firebaseError) => {
        console.error('Attendance loading error:', firebaseError)

        setError(
          `Unable to load attendance: ${getErrorMessage(firebaseError)}`
        )

        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [firebaseUser?.uid])

  // Get today's attendance record.
  const todayRecord =
    records.find((record) => record.dateKey === todayKey) ??
    (optimisticTodayRecord?.dateKey === todayKey
      ? optimisticTodayRecord
      : undefined)

  // A valid check-in with no checkout means the employee is working.
  const isClockedIn = Boolean(
    todayRecord?.checkInAt &&
    !todayRecord?.checkOutAt &&
    localClockOutAt === null
  )

  const checkInTime = todayRecord?.checkIn || ''
  const checkOutTime = todayRecord?.checkOut || ''

  const hasCheckedOut = Boolean(
    todayRecord?.checkOutAt ||
    todayRecord?.checkOut ||
    localClockOutAt !== null
  )

  const currentStatus = isClockedIn
    ? 'Currently Working'
    : hasCheckedOut
      ? 'Work Completed'
      : 'Not Clocked In'

  // Calculate working duration.
  const currentWorkingSeconds = useMemo(() => {
    if (!todayRecord?.checkInAt) {
      return 0
    }

    const checkInMilliseconds =
      todayRecord.checkInAt.toMillis()

    // Freeze immediately when Clock Out is clicked.
    if (localClockOutAt !== null) {
      return Math.max(
        0,
        Math.floor(
          (localClockOutAt - checkInMilliseconds) / 1000
        )
      )
    }

    // After refreshing, use the saved Firestore timestamps.
    if (todayRecord.checkOutAt) {
      return getRecordWorkingSeconds(todayRecord)
    }

    // Only run the timer after a valid Clock In.
    if (isClockedIn) {
      return Math.max(
        0,
        Math.floor(
          (currentTime - checkInMilliseconds) / 1000
        )
      )
    }

    return Math.max(0, todayRecord.workingMinutes * 60)
  }, [
    todayRecord,
    isClockedIn,
    localClockOutAt,
    currentTime,
  ])

  // Attendance statistics.
  const presentDays = records.filter(
    (record) => record.status === 'Present'
  ).length

  const lateDays = records.filter(
    (record) => record.status === 'Late'
  ).length

  const totalDays = records.length

  const attendanceRate = totalDays
    ? Math.round((presentDays / totalDays) * 100)
    : 0

  // Month options.
  const monthOptions = useMemo(() => {
    const months = new Set<string>([todayMonth])

    records.forEach((record) => {
      if (record.dateKey) {
        months.add(getMonthLabel(record.dateKey))
      }
    })

    return Array.from(months).sort((a, b) => {
      return new Date(b).getTime() - new Date(a).getTime()
    })
  }, [records, todayMonth])

  const filteredRecords = records.filter(
    (record) =>
      record.dateKey &&
      getMonthLabel(record.dateKey) === selectedMonth
  )

  // =====================================
  // CLOCK IN
  // =====================================

  const handleClockIn = async () => {
    if (!firebaseUser?.uid || loading || saving) {
      return
    }

    // One attendance session per employee per day.
    if (todayRecord) {
      setError(
        'You already have an attendance record for today.'
      )
      return
    }

    try {
      setSaving(true)
      setError('')
      setLocalClockOutAt(null)

      const now = new Date()
      const dateKey = getDateKey(now)

      const attendanceId = `${firebaseUser.uid}_${dateKey}`

      const attendanceRef = doc(
        db,
        'employeeAttendance',
        attendanceId
      )

      // Late arrival after 8:30 AM.
      const late =
        now.getHours() > 8 ||
        (now.getHours() === 8 && now.getMinutes() > 30)

      const status: AttendanceStatus = late
        ? 'Late'
        : 'Present'

      // Start the local timer immediately.
      const immediateRecord: AttendanceRecord = {
        id: attendanceId,
        employeeId: firebaseUser.uid,
        employeeName: firebaseUser.displayName || 'Employee',
        dateKey,
        date: formatDate(now),

        day: now.toLocaleDateString('en-US', {
          weekday: 'long',
        }),

        checkIn: formatTime(now),
        checkOut: '',

        checkInAt: Timestamp.fromDate(now),
        checkOutAt: null,

        workingMinutes: 0,
        status,
      }

      setOptimisticTodayRecord(immediateRecord)

      // These fields match your Firestore CREATE rule.
      await setDoc(attendanceRef, {
        employeeId: firebaseUser.uid,
        employeeName: firebaseUser.displayName || 'Employee',

        dateKey,
        date: formatDate(now),

        day: now.toLocaleDateString('en-US', {
          weekday: 'long',
        }),

        checkInTime: formatTime(now),
        checkOutTime: '',

        checkInAt: serverTimestamp(),
        checkOutAt: null,

        workingMinutes: 0,
        status,

        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })

      setError('')
    } catch (firebaseError) {
      console.error('Clock in error:', firebaseError)

      setOptimisticTodayRecord(null)

      setError(
        `Unable to check in: ${getErrorMessage(firebaseError)}`
      )
    } finally {
      setSaving(false)
    }
  }

  // =====================================
  // CLOCK OUT
  // =====================================

  const handleClockOut = async () => {
    if (
      !firebaseUser?.uid ||
      loading ||
      saving ||
      !todayRecord ||
      !isClockedIn
    ) {
      return
    }

    if (!todayRecord.checkInAt) {
      setError('Your check-in timestamp is missing.')
      return
    }

    try {
      setSaving(true)
      setError('')

      // Capture the checkout moment.
      const clockOutMilliseconds = Date.now()
      const now = new Date(clockOutMilliseconds)

      // Freeze the timer immediately.
      setLocalClockOutAt(clockOutMilliseconds)

      const checkInMilliseconds =
        todayRecord.checkInAt.toMillis()

      const workingSeconds = Math.max(
        0,
        Math.floor(
          (clockOutMilliseconds - checkInMilliseconds) / 1000
        )
      )

      // Preserve the existing workingMinutes field.
      const workingMinutes = Math.floor(workingSeconds / 60)

      const attendanceRef = doc(
        db,
        'employeeAttendance',
        todayRecord.id
      )

      // These fields match your Firestore UPDATE rule.
      await updateDoc(attendanceRef, {
        checkOutTime: formatTime(now),
        checkOutAt: serverTimestamp(),
        workingMinutes,
        updatedAt: serverTimestamp(),
      })

      setError('')
    } catch (firebaseError) {
      console.error('Clock out error:', firebaseError)

      // Restore the running state if saving fails.
      setLocalClockOutAt(null)

      setError(
        `Unable to check out: ${getErrorMessage(firebaseError)}`
      )
    } finally {
      setSaving(false)
    }
  }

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

      {/* Error Message */}
      {error && (
        <div className="employee-attendance-note" role="alert">
          <Clock size={16} />
          <p>{error}</p>
        </div>
      )}

      {/* Attendance Statistics */}
      <div className="employee-attendance-stats">

        <div className="employee-attendance-stat">
          <div className="employee-attendance-stat-icon gold">
            <CalendarCheck size={21} />
          </div>

          <div>
            <span>Present Days</span>
            <h2>{loading ? '...' : presentDays}</h2>
            <small>Recorded attendance</small>
          </div>
        </div>

        <div className="employee-attendance-stat">
          <div className="employee-attendance-stat-icon green">
            <CheckCircle size={21} />
          </div>

          <div>
            <span>Attendance Rate</span>
            <h2>{loading ? '...' : `${attendanceRate}%`}</h2>
            <small>Based on recorded days</small>
          </div>
        </div>

        <div className="employee-attendance-stat">
          <div className="employee-attendance-stat-icon orange">
            <Clock size={21} />
          </div>

          <div>
            <span>Late Days</span>
            <h2>{loading ? '...' : lateDays}</h2>
            <small>Recorded late arrivals</small>
          </div>
        </div>

        <div className="employee-attendance-stat">
          <div className="employee-attendance-stat-icon blue">
            <BriefcaseBusiness size={21} />
          </div>

          <div>
            <span>Recorded Days</span>
            <h2>{loading ? '...' : totalDays}</h2>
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

            <div
              className={`employee-clock-status ${
                isClockedIn
                  ? 'working'
                  : hasCheckedOut
                    ? 'completed'
                    : 'waiting'
              }`}
            >
              <span />
              {currentStatus}
            </div>
          </div>

          {/* Current real-world clock */}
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

          {/* Working Duration */}
          <div className="employee-clock-date">
            Working Duration:{' '}
            <strong>
              {formatDuration(currentWorkingSeconds)}
            </strong>
          </div>

          <div className="employee-clock-actions">

            <button
              type="button"
              className="employee-clock-in-btn"
              onClick={handleClockIn}
              disabled={loading || saving || !!todayRecord}
            >
              <LogIn size={18} />
              {saving && !localClockOutAt
                ? 'Saving...'
                : 'Clock In'}
            </button>

            <button
              type="button"
              className="employee-clock-out-btn"
              onClick={handleClockOut}
              disabled={
                loading ||
                saving ||
                !isClockedIn ||
                localClockOutAt !== null
              }
            >
              <LogOut size={18} />
              {saving && localClockOutAt !== null
                ? 'Saving...'
                : 'Clock Out'}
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

          <div className="employee-attendance-summary-item">
            <div className="employee-attendance-summary-icon gold">
              <Timer size={17} />
            </div>

            <div>
              <span>Working Hours</span>
              <strong>
                {formatDuration(currentWorkingSeconds)}
              </strong>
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
              onChange={(event) =>
                setSelectedMonth(event.target.value)
              }
            >
              {monthOptions.map((month) => (
                <option key={month} value={month}>
                  {month}
                </option>
              ))}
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

              {loading ? (
                <tr>
                  <td colSpan={6}>
                    <div className="employee-attendance-empty">
                      Loading attendance records...
                    </div>
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <strong>{record.date}</strong>
                    </td>

                    <td>{record.day}</td>

                    <td>{record.checkIn || '--:--'}</td>

                    <td>
                      {record.checkOut || 'Not checked out'}
                    </td>

                    <td>
                      <strong>
                        {formatDuration(
                          getRecordWorkingSeconds(record)
                        )}
                      </strong>
                    </td>

                    <td>
                      <span
                        className={`employee-attendance-badge ${record.status.toLowerCase()}`}
                      >
                        <span />
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}

              {!loading && filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="employee-attendance-empty">
                      <History size={30} />
                      <h3>No Attendance Records</h3>
                      <p>
                        No records are available for this month.
                      </p>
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
