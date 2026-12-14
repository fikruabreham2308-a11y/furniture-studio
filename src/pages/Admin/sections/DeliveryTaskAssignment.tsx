import { useEffect, useMemo, useState } from 'react'
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore'
import {
  ClipboardList,
  MapPin,
  Package,
  Search,
  Truck,
  User,
  CheckCircle2,
} from 'lucide-react'

import { db } from '../../../config/firebase'
import { useAuth } from '../../../context/AuthContext'
import './DeliveryTaskAssignment.css'

type SourceType = 'sellerOrder' | 'platformOrderItem'

interface AssignmentTask {
  sourceType: SourceType
  sourceId: string
  orderId: string
  sellerOrderId?: string
  sellerId?: string
  sellerName: string
  sellerType: 'External Seller' | 'Furniture Studio'
  productId: string
  productName: string
  quantity: number
  customerId: string
  customerName: string
  customerPhone: string
  destination: string
  date: string
}

interface DeliveryAgent {
  id: string
  fullName: string
  phone: string
}

interface ExistingAssignment {
  id: string
  sourceKey: string
  status: string
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'An unexpected error occurred.'
}

function getOrderItem(
  order: any,
  productId: string,
): any | undefined {
  const items = Array.isArray(order?.items) ? order.items : []

  return items.find(
    (item: any) => String(item.id ?? '') === productId,
  )
}

export default function DeliveryTaskAssignment() {
  const { firebaseUser, profile } = useAuth()

  const [sellerOrders, setSellerOrders] = useState<any[]>([])
  const [orders, setOrders] = useState<any[]>([])
  const [products, setProducts] = useState<Map<string, any>>(new Map())
  const [agents, setAgents] = useState<DeliveryAgent[]>([])
  const [assignments, setAssignments] = useState<ExistingAssignment[]>([])

  const [selectedTask, setSelectedTask] = useState<AssignmentTask | null>(null)
  const [selectedAgentId, setSelectedAgentId] = useState('')
  const [platformPickup, setPlatformPickup] = useState('')
  const [sellerPickup, setSellerPickup] = useState('')

  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')

  // Load all Admin assignment data in real time.
  useEffect(() => {
    if (!firebaseUser) {
      setLoading(false)
      return
    }

    let completed = 0
    const markLoaded = () => {
      completed += 1
      if (completed >= 5) setLoading(false)
    }

    const unsubscribers = [
      onSnapshot(
        collection(db, 'sellerOrders'),
        (snapshot) => {
          setSellerOrders(
            snapshot.docs.map((item) => ({
              firestoreId: item.id,
              ...item.data(),
            })),
          )
          markLoaded()
        },
        (error) => {
          console.error('Seller orders listener failed:', error)
          setMessage('Unable to load seller orders. Check Firestore permissions.')
          setMessageType('error')
          markLoaded()
        },
      ),

      onSnapshot(
        collection(db, 'orders'),
        (snapshot) => {
          setOrders(
            snapshot.docs.map((item) => ({
              firestoreId: item.id,
              ...item.data(),
            })),
          )
          markLoaded()
        },
        (error) => {
          console.error('Orders listener failed:', error)
          setMessage('Unable to load customer orders.')
          setMessageType('error')
          markLoaded()
        },
      ),

      onSnapshot(
        collection(db, 'products'),
        (snapshot) => {
          const nextProducts = new Map<string, any>()

          snapshot.docs.forEach((item) => {
            nextProducts.set(item.id, {
              firestoreId: item.id,
              ...item.data(),
            })
          })

          setProducts(nextProducts)
          markLoaded()
        },
        (error) => {
          console.error('Products listener failed:', error)
          setMessage('Unable to load product information.')
          setMessageType('error')
          markLoaded()
        },
      ),

      onSnapshot(
        collection(db, 'users'),
        (snapshot) => {
          const activeAgents = snapshot.docs
            .map((item) => ({
              id: item.id,
              fullName: String(item.data().fullName ?? 'Delivery Agent'),
              phone: String(item.data().phone ?? ''),
              role: String(item.data().role ?? ''),
              status: String(item.data().status ?? ''),
            }))
            .filter(
              (user) =>
                user.role === 'delivery' &&
                user.status === 'active',
            )
            .map(({ id, fullName, phone }) => ({
              id,
              fullName,
              phone,
            }))

          setAgents(activeAgents)
          markLoaded()
        },
        (error) => {
          console.error('Delivery agents listener failed:', error)
          setMessage('Unable to load active delivery agents.')
          setMessageType('error')
          markLoaded()
        },
      ),

      onSnapshot(
        collection(db, 'deliveryAssignments'),
        (snapshot) => {
          setAssignments(
            snapshot.docs.map((item) => ({
              id: item.id,
              sourceKey: String(item.data().sourceKey ?? ''),
              status: String(item.data().status ?? ''),
            })),
          )
          markLoaded()
        },
        (error) => {
          console.error('Assignments listener failed:', error)
          setMessage('Unable to load existing delivery assignments.')
          setMessageType('error')
          markLoaded()
        },
      ),
    ]

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe())
    }
  }, [firebaseUser])

  // Index parent orders by their order number.
  const orderMap = useMemo(() => {
    const result = new Map<string, any>()

    orders.forEach((order) => {
      result.set(
        String(order.id ?? order.firestoreId),
        order,
      )
    })

    return result
  }, [orders])

  // Build delivery tasks from seller orders and platform-owned products.
  const availableTasks = useMemo(() => {
    const tasks: AssignmentTask[] = []
    const assignedKeys = new Set(
      assignments.map((item) => item.sourceKey),
    )

    // External seller products have individual sellerOrders documents.
    sellerOrders.forEach((sellerOrder) => {
      const orderId = String(sellerOrder.orderId ?? '')
      const productId = String(sellerOrder.productId ?? '')
      const order = orderMap.get(orderId)

      if (!order || !productId) return

      const product = products.get(productId)

      // Platform-owned items are handled through parent orders below.
      if (
        product?.ownerType === 'platform' ||
        Boolean(product?.uploadedBy)
      ) {
        return
      }

      const status = String(sellerOrder.status ?? 'Processing')

      if (['Delivered', 'Cancelled'].includes(status)) return

      const sourceId = sellerOrder.firestoreId
      const sourceKey = `sellerOrder_${sourceId}`

      if (assignedKeys.has(sourceKey)) return

      const orderItem = getOrderItem(order, productId)

      tasks.push({
        sourceType: 'sellerOrder',
        sourceId,
        orderId,
        sellerOrderId: sourceId,
        sellerId: String(sellerOrder.sellerId ?? ''),
        sellerName: 'External Seller',
        sellerType: 'External Seller',
        productId,
        productName: String(
          sellerOrder.product ??
          orderItem?.name ??
          product?.name ??
          'Furniture Product',
        ),
        quantity: Math.max(
          1,
          Number(orderItem?.quantity ?? sellerOrder.quantity ?? 1),
        ),
        customerId: String(order.customerId ?? sellerOrder.customerId ?? ''),
        customerName: String(
          order.customerName ?? sellerOrder.customer ?? 'Customer',
        ),
        customerPhone: String(
          order.customerPhone ?? sellerOrder.customerPhone ?? '',
        ),
        destination: String(
          order.address ?? sellerOrder.address ?? '',
        ),
        date: String(order.date ?? sellerOrder.date ?? ''),
      })
    })

    // Platform products have no sellerOrders document.
    orders.forEach((order) => {
      const items = Array.isArray(order.items) ? order.items : []

      items.forEach((item: any, index: number) => {
        const productId = String(item.id ?? '')
        if (!productId) return

        const product = products.get(productId)

        if (
          product?.ownerType !== 'platform' &&
          !product?.uploadedBy
        ) {
          return
        }

        const orderId = String(order.id ?? order.firestoreId)
        const sourceId = `${orderId}_${productId}_${index}`
        const sourceKey = `platformOrderItem_${sourceId}`

        if (assignedKeys.has(sourceKey)) return

        tasks.push({
          sourceType: 'platformOrderItem',
          sourceId,
          orderId,
          sellerName: 'Furniture Studio',
          sellerType: 'Furniture Studio',
          productId,
          productName: String(item.name ?? product.name ?? 'Furniture Product'),
          quantity: Math.max(1, Number(item.quantity ?? 1)),
          customerId: String(order.customerId ?? ''),
          customerName: String(order.customerName ?? 'Customer'),
          customerPhone: String(order.customerPhone ?? ''),
          destination: String(order.address ?? ''),
          date: String(order.date ?? ''),
        })
      })
    })

    return tasks
  }, [sellerOrders, orders, products, orderMap, assignments])

  const filteredTasks = useMemo(() => {
    const search = searchTerm.trim().toLowerCase()

    if (!search) return availableTasks

    return availableTasks.filter((task) =>
      [
        task.orderId,
        task.productName,
        task.customerName,
        task.sellerName,
        task.destination,
      ].some((value) => value.toLowerCase().includes(search)),
    )
  }, [availableTasks, searchTerm])

  // Retrieve the selected external seller's registered store address.
  useEffect(() => {
    let cancelled = false

    const loadSellerStore = async () => {
      setSellerPickup('')

      if (
        !selectedTask ||
        selectedTask.sourceType !== 'sellerOrder' ||
        !selectedTask.sellerId
      ) {
        return
      }

      try {
        const storeSnapshot = await getDoc(
          doc(db, 'stores', selectedTask.sellerId),
        )

        if (cancelled) return

        if (storeSnapshot.exists()) {
          const store = storeSnapshot.data()
          setSellerPickup(String(store.location ?? ''))
        } else {
          setSellerPickup('')
        }
      } catch (error) {
        console.error('Could not load seller pickup location:', error)
        if (!cancelled) {
          setSellerPickup('')
          setMessage('Could not retrieve the seller pickup address.')
          setMessageType('error')
        }
      }
    }

    void loadSellerStore()

    return () => {
      cancelled = true
    }
  }, [selectedTask])

  const handleAssignment = async () => {
    if (!firebaseUser || !profile || !selectedTask) {
      setMessage('Select a delivery task first.')
      setMessageType('error')
      return
    }

    if (
      !['admin', 'superAdmin'].includes(profile.role) ||
      profile.status !== 'active'
    ) {
      setMessage('Only an active Admin or Super Admin can assign deliveries.')
      setMessageType('error')
      return
    }

    const agent = agents.find((item) => item.id === selectedAgentId)

    if (!agent) {
      setMessage('Please select an active delivery agent.')
      setMessageType('error')
      return
    }

    const pickupLocation =
      selectedTask.sourceType === 'platformOrderItem'
        ? platformPickup.trim()
        : sellerPickup.trim()

    if (!pickupLocation) {
      setMessage(
        selectedTask.sourceType === 'platformOrderItem'
          ? 'Enter the Furniture Studio pickup address.'
          : 'The seller must register a pickup location before assignment.',
      )
      setMessageType('error')
      return
    }

    if (!selectedTask.destination.trim()) {
      setMessage('The customer delivery address is missing.')
      setMessageType('error')
      return
    }

    const sourceKey = `${selectedTask.sourceType}_${selectedTask.sourceId}`
    const assignmentId = encodeURIComponent(sourceKey)
    const assignmentRef = doc(db, 'deliveryAssignments', assignmentId)

    setSaving(true)
    setMessage('')

    try {
      await runTransaction(db, async (transaction) => {
        const existing = await transaction.get(assignmentRef)

        if (existing.exists()) {
          throw new Error('This delivery task has already been assigned.')
        }

        transaction.set(assignmentRef, {
          sourceKey,
          sourceType: selectedTask.sourceType,
          sourceId: selectedTask.sourceId,

          orderId: selectedTask.orderId,
          ...(selectedTask.sellerOrderId
            ? { sellerOrderId: selectedTask.sellerOrderId }
            : {}),

          deliveryAgentId: agent.id,
          deliveryAgentName: agent.fullName,
          deliveryAgentPhone: agent.phone,

          customerId: selectedTask.customerId,
          customerName: selectedTask.customerName,
          customer: selectedTask.customerName,
          customerPhone: selectedTask.customerPhone,
          destination: selectedTask.destination,

          pickupLocation,
          sellerId: selectedTask.sellerId ?? null,
          sellerName: selectedTask.sellerName,
          sellerType: selectedTask.sellerType,

          productId: selectedTask.productId,
          productName: selectedTask.productName,
          itemSummary: `${selectedTask.productName} × ${selectedTask.quantity}`,
          quantity: selectedTask.quantity,

          date: selectedTask.date,
          status: 'Assigned',
          assignedBy: firebaseUser.uid,
          assignedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      })

      setMessage('Delivery task assigned successfully.')
      setMessageType('success')
      setSelectedTask(null)
      setSelectedAgentId('')
      setPlatformPickup('')
    } catch (error) {
      console.error('Delivery assignment failed:', error)
      setMessage(getErrorMessage(error))
      setMessageType('error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="delivery-assignment">
      <div className="delivery-assignment-heading">
        <div>
          <span className="delivery-assignment-eyebrow">
            DELIVERY MANAGEMENT
          </span>
          <h2>Delivery Task Assignment</h2>
          <p>Assign customer orders to active delivery agents.</p>
        </div>

        <div className="delivery-assignment-count">
          <ClipboardList size={22} />
          <div>
            <strong>{availableTasks.length}</strong>
            <span>Unassigned tasks</span>
          </div>
        </div>
      </div>

      {message && (
        <div className={`delivery-assignment-message ${messageType}`}>
          {message}
        </div>
      )}

      <div className="delivery-assignment-toolbar">
        <div className="delivery-assignment-search">
          <Search size={18} />
          <input
            type="search"
            placeholder="Search order, product, customer or address..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="delivery-agent-count">
          <Truck size={17} />
          {agents.length} active delivery agents
        </div>
      </div>

      <div className="delivery-assignment-grid">
        <div className="delivery-task-list">
          {loading ? (
            <div className="delivery-assignment-empty">
              <Package size={30} />
              <h3>Loading delivery tasks</h3>
              <p>Retrieving orders and active delivery agents...</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="delivery-assignment-empty">
              <CheckCircle2 size={30} />
              <h3>No unassigned tasks</h3>
              <p>New eligible orders will appear here automatically.</p>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <button
                type="button"
                className={`delivery-task-card ${
                  selectedTask?.sourceType === task.sourceType &&
                  selectedTask?.sourceId === task.sourceId
                    ? 'selected'
                    : ''
                }`}
                key={`${task.sourceType}_${task.sourceId}`}
                onClick={() => {
                  setSelectedTask(task)
                  setPlatformPickup('')
                  setSelectedAgentId('')
                  setMessage('')
                }}
              >
                <div className="delivery-task-card-top">
                  <strong>Order #{task.orderId}</strong>
                  <span>{task.sellerType}</span>
                </div>

                <h3>{task.productName}</h3>
                <p>{task.quantity} item(s) · {task.customerName}</p>

                <div className="delivery-task-card-meta">
                  <span>
                    <User size={15} />
                    {task.customerName} · {task.customerPhone || 'No phone'}
                  </span>
                  <span>
                    <MapPin size={15} />
                    {task.destination || 'Destination unavailable'}
                  </span>
                  <span>
                    <Package size={15} />
                    Pickup: {task.sellerName}
                  </span>
                </div>

                {!task.destination && (
                  <small className="delivery-task-warning">
                    Customer address is missing
                  </small>
                )}
              </button>
            ))
          )}
        </div>

        <div className="delivery-assignment-form">
          <h3>Assign Delivery Agent</h3>

          {!selectedTask ? (
            <p className="delivery-assignment-hint">
              Select an unassigned delivery task to view its details and
              assign an active delivery agent.
            </p>
          ) : (
            <>
              <div className="delivery-selected-summary">
                <span>SELECTED ORDER</span>
                <strong>#{selectedTask.orderId}</strong>
                <p>{selectedTask.productName}</p>
                <p>Quantity: {selectedTask.quantity}</p>
                <p>Customer: {selectedTask.customerName}</p>
              </div>

              <div className="delivery-form-field">
                <label htmlFor="delivery-agent">Active delivery agent</label>
                <select
                  id="delivery-agent"
                  value={selectedAgentId}
                  onChange={(event) => setSelectedAgentId(event.target.value)}
                >
                  <option value="">Select delivery agent</option>
                  {agents.map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.fullName}
                      {agent.phone ? ` (${agent.phone})` : ''}
                    </option>
                  ))}
                </select>
                {agents.length === 0 && (
                  <small>No active delivery agents are available.</small>
                )}
              </div>

              <div className="delivery-form-field">
                <label>Pickup location</label>

                {selectedTask.sourceType === 'platformOrderItem' ? (
                  <>
                    <input
                      type="text"
                      placeholder="Enter Furniture Studio pickup address"
                      value={platformPickup}
                      onChange={(event) => setPlatformPickup(event.target.value)}
                    />
                    <small>Enter the pickup address for this platform-owned product.</small>
                  </>
                ) : (
                  <div className="delivery-readonly-value">
                    {sellerPickup || 'Loading seller store location...'}
                  </div>
                )}
              </div>

              <div className="delivery-form-field">
                <label>Customer destination</label>
                <div className="delivery-readonly-value">
                  {selectedTask.destination || 'Address not available'}
                </div>
              </div>

              <button
                type="button"
                className="delivery-assign-button"
                onClick={handleAssignment}
                disabled={
                  saving ||
                  agents.length === 0 ||
                  !selectedAgentId ||
                  !selectedTask.destination.trim() ||
                  (
                    selectedTask.sourceType === 'platformOrderItem'
                      ? !platformPickup.trim()
                      : !sellerPickup.trim()
                  )
                }
              >
                <Truck size={17} />
                {saving ? 'Assigning...' : 'Assign Delivery Task'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

