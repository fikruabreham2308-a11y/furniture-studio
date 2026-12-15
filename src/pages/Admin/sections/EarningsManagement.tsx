
import { useEffect, useMemo, useState } from 'react'
import {
  collection,
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import {
  BadgeDollarSign,
  CheckCircle2,
  Clock,
  DollarSign,
  Search,
  Truck,
} from 'lucide-react'

import { db } from '../../../config/firebase'
import './EarningsManagement.css'

type PaymentStatus = 'Pending' | 'Processing' | 'Paid'

interface Assignment {
  id: string
  deliveryAgentId: string
  deliveryAgentName?: string
  orderId?: string
  customerName?: string
  customer?: string
  sellerName?: string
  productName?: string
  status: string
}

interface Earning {
  id: string
  assignmentId: string
  deliveryAgentId: string
  deliveryAgentName?: string
  orderId: string
  customerName?: string
  sellerName?: string
  deliveryFee: number
  bonus: number
  total: number
  paymentStatus: PaymentStatus
  paymentMethod: string
  paymentReference: string
}

const formatMoney = (amount: number) =>
  `ETB ${amount.toLocaleString('en-ET')}`

export default function EarningsManagement() {
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [earnings, setEarnings] = useState<Earning[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')

  const [selectedAssignment, setSelectedAssignment] =
    useState('')

  const [deliveryFee, setDeliveryFee] = useState('')

  const [bonus, setBonus] = useState('0')

  const [paymentMethod, setPaymentMethod] =
    useState('Bank Transfer')

  const [paymentReference, setPaymentReference] =
    useState('')

  useEffect(() => {
    const unsubscribeAssignments = onSnapshot(
      collection(db, 'deliveryAssignments'),
      (snapshot) => {
        const records = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })) as Assignment[]

        setAssignments(
          records.filter((item) => item.status === 'Delivered')
        )

        setLoading(false)
      },
      (err) => {
        console.error(err)
        setError('Unable to load delivery assignments.')
        setLoading(false)
      }
    )

    const unsubscribeEarnings = onSnapshot(
      collection(db, 'deliveryEarnings'),
      (snapshot) => {
        const records = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })) as Earning[]

        setEarnings(records)
      },
      (err) => {
        console.error(err)
        setError('Unable to load delivery earnings.')
      }
    )

    return () => {
      unsubscribeAssignments()
      unsubscribeEarnings()
    }
  }, [])

  const existingAssignmentIds = useMemo(
    () => new Set(earnings.map((item) => item.assignmentId)),
    [earnings]
  )

  const eligibleAssignments = useMemo(
    () =>
      assignments.filter(
        (item) => !existingAssignmentIds.has(item.id)
      ),
    [assignments, existingAssignmentIds]
  )

  const selected = assignments.find(
    (item) => item.id === selectedAssignment
  )

  const total =
    Math.max(0, Number(deliveryFee) || 0) +
    Math.max(0, Number(bonus) || 0)

  const filteredEarnings = earnings.filter((item) => {
    const term = search.toLowerCase()

    return (
      (item.orderId || '').toLowerCase().includes(term) ||
      (item.deliveryAgentName || '').toLowerCase().includes(term) ||
      (item.customerName || '').toLowerCase().includes(term)
    )
  })

  const totalPaid = earnings
    .filter((item) => item.paymentStatus === 'Paid')
    .reduce((sum, item) => sum + item.total, 0)

  const totalPending = earnings
    .filter((item) => item.paymentStatus !== 'Paid')
    .reduce((sum, item) => sum + item.total, 0)

  const handleCreateEarning = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (!selected) {
      setError('Please select a completed delivery.')
      return
    }

    const fee = Number(deliveryFee)
    const extra = Number(bonus)

    if (
      !Number.isFinite(fee) ||
      !Number.isFinite(extra) ||
      fee < 0 ||
      extra < 0
    ) {
      setError('Enter valid non-negative fee and bonus amounts.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      // One earnings document per delivery assignment.
      const earningRef = doc(
        db,
        'deliveryEarnings',
        selected.id
      )

      await runTransaction(db, async (transaction) => {
        const existing = await transaction.get(earningRef)

        if (existing.exists()) {
          throw new Error(
            'An earnings record already exists for this delivery.'
          )
        }

        transaction.set(earningRef, {
          deliveryAgentId: selected.deliveryAgentId,
          deliveryAgentName:
            selected.deliveryAgentName || 'Not provided',
          assignmentId: selected.id,
          orderId: selected.orderId || selected.id,
          customerName:
            selected.customerName ||
            selected.customer ||
            'Not provided',
          sellerName: selected.sellerName || 'Not provided',
          deliveryFee: fee,
          bonus: extra,
          total: fee + extra,
          paymentStatus: 'Pending',
          paymentMethod,
          paymentReference,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      })

      setSuccess('Delivery earnings record created successfully.')
      setSelectedAssignment('')
      setDeliveryFee('')
      setBonus('0')
      setPaymentReference('')
    } catch (err) {
      console.error(err)
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to create earnings record.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handlePaymentStatus = async (
    earningId: string,
    status: PaymentStatus
  ) => {
    setError('')
    setSuccess('')

    try {
      await updateDoc(
        doc(db, 'deliveryEarnings', earningId),
        {
          paymentStatus: status,
          updatedAt: serverTimestamp(),
        }
      )

      setSuccess(`Payment status updated to ${status}.`)
    } catch (err) {
      console.error(err)
      setError('Unable to update payment status.')
    }
  }

  if (loading) {
    return (
      <div className="earnings-loading">
        Loading delivery earnings...
      </div>
    )
  }

  return (
    <div className="delivery-earnings-page">
      <div className="earnings-heading">
        <div>
          <h2>Delivery Earnings Management</h2>
          <p>
            Manage completed delivery fees, bonuses and agent payments.
          </p>
        </div>
      </div>

      {error && <div className="earnings-alert error">{error}</div>}
      {success && <div className="earnings-alert success">{success}</div>}

      <div className="earnings-stats">
        <div className="earnings-stat-card">
          <span>Total Records</span>
          <strong>{earnings.length}</strong>
          <Truck />
        </div>

        <div className="earnings-stat-card">
          <span>Total Earnings</span>
          <strong>
            {formatMoney(
              earnings.reduce((sum, item) => sum + item.total, 0)
            )}
          </strong>
          <DollarSign />
        </div>

        <div className="earnings-stat-card">
          <span>Paid</span>
          <strong>{formatMoney(totalPaid)}</strong>
          <CheckCircle2 />
        </div>

        <div className="earnings-stat-card">
          <span>Unpaid</span>
          <strong>{formatMoney(totalPending)}</strong>
          <Clock />
        </div>
      </div>

      <div className="earnings-form-card">
        <h3>
          <BadgeDollarSign size={20} />
          Create Delivery Earnings
        </h3>

        <p>
          Only completed deliveries without an existing earnings record
          can be selected.
        </p>

        <form onSubmit={handleCreateEarning}>
          <div className="earnings-form-grid">
            <label>
              Completed Delivery
              <select
                value={selectedAssignment}
                onChange={(event) =>
                  setSelectedAssignment(event.target.value)
                }
                required
              >
                <option value="">Select delivery</option>

                {eligibleAssignments.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.orderId || item.id} —{' '}
                    {item.deliveryAgentName || 'Delivery agent'}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Delivery Fee (ETB)
              <input
                type="number"
                min="0"
                step="0.01"
                value={deliveryFee}
                onChange={(event) =>
                  setDeliveryFee(event.target.value)
                }
                placeholder="Enter delivery fee"
                required
              />
            </label>

            <label>
              Bonus (ETB)
              <input
                type="number"
                min="0"
                step="0.01"
                value={bonus}
                onChange={(event) => setBonus(event.target.value)}
              />
            </label>

            <label>
              Payment Method
              <select
                value={paymentMethod}
                onChange={(event) =>
                  setPaymentMethod(event.target.value)
                }
              >
                <option>Bank Transfer</option>
                <option>Cash</option>
                <option>Mobile Money</option>
              </select>
            </label>

            <label className="earnings-full-width">
              Payment Reference
              <input
                value={paymentReference}
                onChange={(event) =>
                  setPaymentReference(event.target.value)
                }
                placeholder="Optional payment reference"
              />
            </label>
          </div>

          {selected && (
            <div className="earnings-selected-info">
              <span>
                Delivery agent:{' '}
                <strong>
                  {selected.deliveryAgentName || 'Not provided'}
                </strong>
              </span>
              <span>
                Customer:{' '}
                <strong>
                  {selected.customerName ||
                    selected.customer ||
                    'Not provided'}
                </strong>
              </span>
              <span>
                Total earnings:{' '}
                <strong>{formatMoney(total)}</strong>
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={saving || !selectedAssignment}
            className="earnings-submit-button"
          >
            {saving ? 'Saving...' : 'Create Earnings Record'}
          </button>
        </form>

        {eligibleAssignments.length === 0 && (
          <p className="earnings-empty-note">
            No completed deliveries are currently waiting for earnings
            records.
          </p>
        )}
      </div>

      <div className="earnings-table-card">
        <div className="earnings-table-heading">
          <div>
            <h3>Delivery Earnings Records</h3>
            <p>Review earnings and update payment statuses.</p>
          </div>

          <div className="earnings-search">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search order or agent..."
            />
          </div>
        </div>

        <div className="earnings-table-scroll">
          <table className="earnings-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Delivery Agent</th>
                <th>Customer</th>
                <th>Delivery Fee</th>
                <th>Bonus</th>
                <th>Total</th>
                <th>Payment Status</th>
                <th>Update Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredEarnings.map((item) => (
                <tr key={item.id}>
                  <td>{item.orderId}</td>
                  <td>{item.deliveryAgentName || 'Not provided'}</td>
                  <td>{item.customerName || 'Not provided'}</td>
                  <td>{formatMoney(item.deliveryFee)}</td>
                  <td>{formatMoney(item.bonus)}</td>
                  <td><strong>{formatMoney(item.total)}</strong></td>
                  <td>
                    <span
                      className={`earnings-status ${item.paymentStatus.toLowerCase()}`}
                    >
                      {item.paymentStatus}
                    </span>
                  </td>
                  <td>
                    <select
                      value={item.paymentStatus}
                      onChange={(event) =>
                        handlePaymentStatus(
                          item.id,
                          event.target.value as PaymentStatus
                        )
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Paid">Paid</option>
                    </select>
                  </td>
                </tr>
              ))}

              {filteredEarnings.length === 0 && (
                <tr>
                  <td colSpan={8} className="earnings-no-records">
                    No earnings records found.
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
