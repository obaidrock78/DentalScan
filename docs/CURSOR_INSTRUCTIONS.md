# 🦷 DentalScan AI — Full-Stack Engineering Challenge
## Complete Cursor AI Build Instructions

> **Copy this entire file into Cursor AI and say:** _"Follow these instructions exactly and build the complete project."_

---

## 📁 PROJECT OVERVIEW

Build a **Next.js 14** full-stack dental scan application with 3 core features:
1. A **Visual Guidance Circle** overlay on the camera scan view
2. A **Notification System** that fires on scan upload
3. A **Patient-Dentist Messaging Sidebar** on the results dashboard

**Tech Stack:**
- Framework: Next.js 14 (App Router)
- Styling: Tailwind CSS
- ORM: Prisma
- Database: PostgreSQL
- Notifications: Stubbed (no real Twilio credentials needed)
- Language: TypeScript (strict mode)

---

## 🗂️ FOLDER STRUCTURE TO CREATE

```
dentalscan-challenge/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── scan/
│   │   └── page.tsx                  # Camera scan page with overlay
│   ├── results/
│   │   └── [scanId]/
│   │       └── page.tsx              # Results page with messaging sidebar
│   └── api/
│       ├── scan/
│       │   └── upload/
│       │       └── route.ts          # Scan upload + notification trigger
│       ├── notifications/
│       │   └── route.ts              # GET notifications
│       └── messages/
│           └── route.ts              # POST/GET messages
├── components/
│   ├── scan/
│   │   ├── CameraView.tsx            # Camera feed wrapper
│   │   ├── GuidanceOverlay.tsx       # Visual guidance circle
│   │   └── StabilityIndicator.tsx    # Color indicator (red/amber/green)
│   ├── messaging/
│   │   ├── MessageSidebar.tsx        # Full sidebar component
│   │   ├── MessageList.tsx           # Renders messages
│   │   └── MessageComposer.tsx       # Input + send button
│   └── ui/
│       ├── Badge.tsx
│       └── Spinner.tsx
├── lib/
│   ├── prisma.ts                     # Prisma client singleton
│   ├── notifications.ts              # Notification dispatch logic (stubbed)
│   └── types.ts                     # Shared TypeScript types
├── prisma/
│   ├── schema.prisma                 # Full Prisma schema
│   └── migrations/                   # Auto-generated
├── hooks/
│   ├── useDeviceMotion.ts            # Camera stability via DeviceMotion API
│   └── useMessages.ts               # Message fetching + optimistic updates
├── .env.example
├── AUDIT.md
└── README.md
```

---

## 🗃️ STEP 1 — PRISMA SCHEMA

Create `prisma/schema.prisma` with this exact content:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Patient {
  id        String   @id @default(cuid())
  name      String
  email     String   @unique
  createdAt DateTime @default(now())
  scans     Scan[]
  threads   Thread[]
}

model Dentist {
  id        String   @id @default(cuid())
  name      String
  clinicName String
  email     String   @unique
  createdAt DateTime @default(now())
  threads   Thread[]
  notifications Notification[]
}

model Scan {
  id           String       @id @default(cuid())
  patientId    String
  patient      Patient      @relation(fields: [patientId], references: [id])
  status       ScanStatus   @default(PROCESSING)
  angles       Json         // Stores { front, left, right, upper, lower } image URLs
  createdAt    DateTime     @default(now())
  updatedAt    DateTime     @updatedAt
  notification Notification?
  thread       Thread?
}

model Notification {
  id         String             @id @default(cuid())
  dentistId  String
  dentist    Dentist            @relation(fields: [dentistId], references: [id])
  scanId     String             @unique
  scan       Scan               @relation(fields: [scanId], references: [id])
  type       NotificationType   @default(SCAN_COMPLETED)
  isRead     Boolean            @default(false)
  createdAt  DateTime           @default(now())
  readAt     DateTime?
}

model Thread {
  id        String    @id @default(cuid())
  scanId    String    @unique
  scan      Scan      @relation(fields: [scanId], references: [id])
  patientId String
  patient   Patient   @relation(fields: [patientId], references: [id])
  dentistId String
  dentist   Dentist   @relation(fields: [dentistId], references: [id])
  createdAt DateTime  @default(now())
  messages  Message[]
}

model Message {
  id        String      @id @default(cuid())
  threadId  String
  thread    Thread      @relation(fields: [threadId], references: [id])
  senderId  String      // patient or dentist ID
  senderType SenderType
  content   String
  createdAt DateTime    @default(now())
}

enum ScanStatus {
  PROCESSING
  COMPLETED
  FAILED
}

enum NotificationType {
  SCAN_COMPLETED
  MESSAGE_RECEIVED
}

enum SenderType {
  PATIENT
  DENTIST
}
```

Run: `npx prisma migrate dev --name init`

---

## 🔧 STEP 2 — ENVIRONMENT SETUP

Create `.env.example`:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/dentalscan"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
# Twilio (stubbed — leave empty for challenge)
TWILIO_ACCOUNT_SID=""
TWILIO_AUTH_TOKEN=""
TWILIO_PHONE_FROM=""
```

Create `.env.local` using the same variables with real local DB credentials.

---

## 📦 STEP 3 — PRISMA CLIENT SINGLETON

Create `lib/prisma.ts`:

```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ['query'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

---

## 🔔 STEP 4 — NOTIFICATION STUB LOGIC

Create `lib/notifications.ts`:

```typescript
// Stubbed notification dispatcher — replace with real Twilio in production

export type NotificationPayload = {
  dentistEmail: string
  dentistName: string
  patientName: string
  scanId: string
  clinicName: string
}

export async function dispatchScanCompletedNotification(
  payload: NotificationPayload
): Promise<{ success: boolean; channel: string }> {
  // STUB: In production, replace with Twilio SMS or email
  console.log(`[NOTIFICATION STUB] Scan completed alert dispatched:`, {
    to: payload.dentistEmail,
    message: `New scan from ${payload.patientName} is ready for review. Scan ID: ${payload.scanId}`,
  })

  // Simulate async dispatch delay
  await new Promise((resolve) => setTimeout(resolve, 50))

  return { success: true, channel: 'stub' }
}
```

---

## 🌐 STEP 5 — API ROUTES

### 5a. Scan Upload Route
Create `app/api/scan/upload/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { dispatchScanCompletedNotification } from '@/lib/notifications'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { patientId, angles } = body

    // Validate required fields
    if (!patientId || !angles) {
      return NextResponse.json(
        { error: 'patientId and angles are required' },
        { status: 400 }
      )
    }

    // Use transaction to ensure scan + notification are created atomically
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create the scan record
      const scan = await tx.scan.create({
        data: {
          patientId,
          angles,
          status: 'COMPLETED',
        },
        include: {
          patient: true,
        },
      })

      // 2. Get the assigned dentist (first available for demo purposes)
      const dentist = await tx.dentist.findFirst()
      if (!dentist) throw new Error('No dentist found')

      // 3. Create the notification record
      const notification = await tx.notification.create({
        data: {
          dentistId: dentist.id,
          scanId: scan.id,
          type: 'SCAN_COMPLETED',
          isRead: false,
        },
      })

      return { scan, notification, dentist }
    })

    // Fire notification AFTER transaction — non-blocking
    dispatchScanCompletedNotification({
      dentistEmail: result.dentist.email,
      dentistName: result.dentist.name,
      patientName: result.scan.patient.name,
      scanId: result.scan.id,
      clinicName: result.dentist.clinicName,
    }).catch((err) => {
      console.error('[Notification dispatch failed]', err)
      // Intentionally not throwing — scan upload must not fail because of notification
    })

    return NextResponse.json(
      {
        success: true,
        scanId: result.scan.id,
        notificationId: result.notification.id,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('[Scan Upload Error]', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

### 5b. Messages Route
Create `app/api/messages/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET: Fetch all messages for a thread
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const threadId = searchParams.get('threadId')

  if (!threadId) {
    return NextResponse.json({ error: 'threadId is required' }, { status: 400 })
  }

  const messages = await prisma.message.findMany({
    where: { threadId },
    orderBy: { createdAt: 'asc' },
  })

  return NextResponse.json({ messages })
}

// POST: Send a new message
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { threadId, senderId, senderType, content } = body

    if (!threadId || !senderId || !senderType || !content?.trim()) {
      return NextResponse.json(
        { error: 'threadId, senderId, senderType, and content are required' },
        { status: 400 }
      )
    }

    // Verify thread exists
    const thread = await prisma.thread.findUnique({ where: { id: threadId } })
    if (!thread) {
      return NextResponse.json({ error: 'Thread not found' }, { status: 404 })
    }

    const message = await prisma.message.create({
      data: {
        threadId,
        senderId,
        senderType,
        content: content.trim(),
      },
    })

    return NextResponse.json({ message }, { status: 201 })
  } catch (error) {
    console.error('[Message Send Error]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
```

### 5c. Notifications Route
Create `app/api/notifications/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const dentistId = searchParams.get('dentistId')

  if (!dentistId) {
    return NextResponse.json({ error: 'dentistId required' }, { status: 400 })
  }

  const notifications = await prisma.notification.findMany({
    where: { dentistId },
    include: { scan: { include: { patient: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ notifications })
}

// PATCH: Mark notification as read
export async function PATCH(req: NextRequest) {
  const body = await req.json()
  const { notificationId } = body

  const updated = await prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true, readAt: new Date() },
  })

  return NextResponse.json({ notification: updated })
}
```

---

## 📷 STEP 6 — CAMERA STABILITY HOOK

Create `hooks/useDeviceMotion.ts`:

```typescript
'use client'

import { useEffect, useState, useCallback } from 'react'

export type StabilityLevel = 'unstable' | 'moderate' | 'stable'

export function useDeviceMotion() {
  const [stability, setStability] = useState<StabilityLevel>('unstable')
  const [acceleration, setAcceleration] = useState(0)

  const handleMotion = useCallback((event: DeviceMotionEvent) => {
    const acc = event.accelerationIncludingGravity
    if (!acc) return

    const magnitude = Math.sqrt(
      (acc.x ?? 0) ** 2 + (acc.y ?? 0) ** 2 + (acc.z ?? 0) ** 2
    )

    // Subtract gravity (~9.8) and get deviation
    const deviation = Math.abs(magnitude - 9.8)
    setAcceleration(deviation)

    if (deviation < 0.3) {
      setStability('stable')
    } else if (deviation < 1.0) {
      setStability('moderate')
    } else {
      setStability('unstable')
    }
  }, [])

  useEffect(() => {
    if (typeof window !== 'undefined' && 'DeviceMotionEvent' in window) {
      window.addEventListener('devicemotion', handleMotion)
      return () => window.removeEventListener('devicemotion', handleMotion)
    } else {
      // Desktop fallback — assume stable
      setStability('stable')
    }
  }, [handleMotion])

  return { stability, acceleration }
}
```

---

## 💬 STEP 7 — MESSAGES HOOK (Optimistic UI)

Create `hooks/useMessages.ts`:

```typescript
'use client'

import { useState, useEffect, useCallback } from 'react'

type Message = {
  id: string
  threadId: string
  senderId: string
  senderType: 'PATIENT' | 'DENTIST'
  content: string
  createdAt: string
  isOptimistic?: boolean // local flag for pending messages
}

export function useMessages(threadId: string) {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch(`/api/messages?threadId=${threadId}`)
      const data = await res.json()
      setMessages(data.messages)
    } catch {
      setError('Failed to load messages')
    } finally {
      setIsLoading(false)
    }
  }, [threadId])

  useEffect(() => {
    fetchMessages()
  }, [fetchMessages])

  const sendMessage = useCallback(
    async (content: string, senderId: string, senderType: 'PATIENT' | 'DENTIST') => {
      // Optimistic update — add message immediately before server confirms
      const optimisticMessage: Message = {
        id: `optimistic-${Date.now()}`,
        threadId,
        senderId,
        senderType,
        content,
        createdAt: new Date().toISOString(),
        isOptimistic: true,
      }

      setMessages((prev) => [...prev, optimisticMessage])

      try {
        const res = await fetch('/api/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ threadId, senderId, senderType, content }),
        })

        if (!res.ok) throw new Error('Send failed')

        const data = await res.json()

        // Replace optimistic message with real server message
        setMessages((prev) =>
          prev.map((m) =>
            m.id === optimisticMessage.id ? { ...data.message, isOptimistic: false } : m
          )
        )
      } catch {
        // Rollback optimistic message on failure
        setMessages((prev) => prev.filter((m) => m.id !== optimisticMessage.id))
        setError('Message failed to send. Please try again.')
      }
    },
    [threadId]
  )

  return { messages, isLoading, error, sendMessage, refetch: fetchMessages }
}
```

---

## 🎯 STEP 8 — GUIDANCE OVERLAY COMPONENT

Create `components/scan/GuidanceOverlay.tsx`:

```typescript
'use client'

import { memo } from 'react'
import { useDeviceMotion, StabilityLevel } from '@/hooks/useDeviceMotion'

const STABILITY_CONFIG: Record<StabilityLevel, { color: string; label: string; ring: string }> = {
  unstable: {
    color: '#ef4444',     // red-500
    label: 'Hold steady...',
    ring: 'border-red-500',
  },
  moderate: {
    color: '#f59e0b',     // amber-500
    label: 'Almost there...',
    ring: 'border-amber-500',
  },
  stable: {
    color: '#22c55e',     // green-500
    label: 'Perfect! Hold still',
    ring: 'border-green-500',
  },
}

type Props = {
  angle: 'Front' | 'Left' | 'Right' | 'Upper' | 'Lower'
}

// memo prevents re-renders unrelated to stability changes
export const GuidanceOverlay = memo(function GuidanceOverlay({ angle }: Props) {
  const { stability } = useDeviceMotion()
  const config = STABILITY_CONFIG[stability]

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
      {/* Mouth Guide Circle */}
      <div
        className={`
          relative rounded-full border-4 transition-colors duration-300
          ${config.ring}
          w-[70vw] max-w-[320px] aspect-square
          flex items-center justify-center
        `}
        style={{
          boxShadow: `0 0 0 9999px rgba(0,0,0,0.45)`,
        }}
      >
        {/* Inner dashed guide */}
        <div
          className="absolute inset-4 rounded-full border-2 border-dashed opacity-40"
          style={{ borderColor: config.color }}
        />

        {/* Angle label */}
        <span className="text-white text-sm font-semibold tracking-widest uppercase opacity-80">
          {angle}
        </span>
      </div>

      {/* Stability label */}
      <div
        className="mt-6 px-4 py-1.5 rounded-full text-xs font-semibold text-white transition-all duration-300"
        style={{ backgroundColor: config.color + 'cc' }}
      >
        {config.label}
      </div>

      {/* Positioning hint at top */}
      <p className="absolute top-6 text-white text-xs opacity-70 tracking-wide">
        Align your {angle.toLowerCase()} teeth inside the circle
      </p>
    </div>
  )
})
```

---

## 💬 STEP 9 — MESSAGING SIDEBAR COMPONENTS

### MessageSidebar.tsx
Create `components/messaging/MessageSidebar.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { MessageList } from './MessageList'
import { MessageComposer } from './MessageComposer'
import { useMessages } from '@/hooks/useMessages'

type Props = {
  threadId: string
  currentUserId: string
  currentUserType: 'PATIENT' | 'DENTIST'
  clinicName: string
}

export function MessageSidebar({ threadId, currentUserId, currentUserType, clinicName }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const { messages, isLoading, error, sendMessage } = useMessages(threadId)

  const unreadCount = messages.filter(
    (m) => m.senderId !== currentUserId && !m.isOptimistic
  ).length

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-full shadow-lg hover:bg-blue-700 transition-colors"
        aria-label="Open clinic chat"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-4 4z" />
        </svg>
        <span className="text-sm font-medium">Message Clinic</span>
        {unreadCount > 0 && (
          <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Sidebar Panel */}
      {isOpen && (
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-white shadow-2xl flex flex-col border-l border-gray-200">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-blue-600 text-white">
            <div>
              <h2 className="font-semibold text-sm">{clinicName}</h2>
              <p className="text-xs opacity-75">Secure Patient Messaging</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded hover:bg-blue-700 transition-colors"
              aria-label="Close"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto">
            {error && (
              <div className="m-3 p-3 bg-red-50 text-red-600 text-xs rounded-lg">{error}</div>
            )}
            <MessageList
              messages={messages}
              isLoading={isLoading}
              currentUserId={currentUserId}
            />
          </div>

          {/* Composer */}
          <MessageComposer
            onSend={(content) => sendMessage(content, currentUserId, currentUserType)}
          />
        </div>
      )}

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  )
}
```

### MessageList.tsx
Create `components/messaging/MessageList.tsx`:

```typescript
'use client'

import { useEffect, useRef } from 'react'

type Message = {
  id: string
  senderId: string
  senderType: string
  content: string
  createdAt: string
  isOptimistic?: boolean
}

type Props = {
  messages: Message[]
  isLoading: boolean
  currentUserId: string
}

export function MessageList({ messages, isLoading, currentUserId }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)

  // Auto scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
        Loading messages...
      </div>
    )
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-40 text-gray-400 text-sm gap-2">
        <span>💬</span>
        <p>No messages yet. Say hello!</p>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-3">
      {messages.map((msg) => {
        const isMine = msg.senderId === currentUserId
        return (
          <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`
                max-w-[80%] px-3 py-2 rounded-2xl text-sm
                ${isMine
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-gray-100 text-gray-800 rounded-bl-none'
                }
                ${msg.isOptimistic ? 'opacity-60' : 'opacity-100'}
                transition-opacity duration-200
              `}
            >
              <p className="leading-relaxed">{msg.content}</p>
              <p className={`text-xs mt-1 ${isMine ? 'text-blue-200' : 'text-gray-400'}`}>
                {new Date(msg.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
                {msg.isOptimistic && ' · Sending...'}
              </p>
            </div>
          </div>
        )
      })}
      <div ref={bottomRef} />
    </div>
  )
}
```

### MessageComposer.tsx
Create `components/messaging/MessageComposer.tsx`:

```typescript
'use client'

import { useState, KeyboardEvent } from 'react'

type Props = {
  onSend: (content: string) => void
}

export function MessageComposer({ onSend }: Props) {
  const [value, setValue] = useState('')

  const handleSend = () => {
    const trimmed = value.trim()
    if (!trimmed) return
    onSend(trimmed)
    setValue('')
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Send on Enter, new line on Shift+Enter
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="border-t border-gray-200 p-3 bg-white">
      <div className="flex items-end gap-2">
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message... (Enter to send)"
          rows={2}
          className="flex-1 resize-none border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          maxLength={1000}
          aria-label="Message input"
        />
        <button
          onClick={handleSend}
          disabled={!value.trim()}
          className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          aria-label="Send message"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </button>
      </div>
      <p className="text-xs text-gray-400 mt-1">{value.length}/1000</p>
    </div>
  )
}
```

---

## 📄 STEP 10 — PAGES

### Scan Page
Create `app/scan/page.tsx`:

```typescript
'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { GuidanceOverlay } from '@/components/scan/GuidanceOverlay'

const SCAN_ANGLES = ['Front', 'Left', 'Right', 'Upper', 'Lower'] as const
type Angle = (typeof SCAN_ANGLES)[number]

export default function ScanPage() {
  const router = useRouter()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [currentAngleIndex, setCurrentAngleIndex] = useState(0)
  const [captured, setCaptured] = useState<Record<string, string>>({})
  const [stream, setStream] = useState<MediaStream | null>(null)

  const currentAngle = SCAN_ANGLES[currentAngleIndex]

  useEffect(() => {
    async function startCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        })
        setStream(mediaStream)
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream
        }
      } catch (err) {
        console.error('Camera access denied:', err)
      }
    }
    startCamera()
    return () => stream?.getTracks().forEach((t) => t.stop())
  }, [])

  const captureFrame = () => {
    if (!videoRef.current) return
    const canvas = document.createElement('canvas')
    canvas.width = videoRef.current.videoWidth
    canvas.height = videoRef.current.videoHeight
    canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85)

    const updated = { ...captured, [currentAngle]: dataUrl }
    setCaptured(updated)

    if (currentAngleIndex < SCAN_ANGLES.length - 1) {
      setCurrentAngleIndex((prev) => prev + 1)
    } else {
      handleSubmitScan(updated)
    }
  }

  const handleSubmitScan = async (angles: Record<string, string>) => {
    try {
      const res = await fetch('/api/scan/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 'demo-patient-id', // Replace with real auth session
          angles,
        }),
      })
      const data = await res.json()
      if (data.scanId) {
        stream?.getTracks().forEach((t) => t.stop())
        router.push(`/results/${data.scanId}`)
      }
    } catch (err) {
      console.error('Upload failed:', err)
    }
  }

  return (
    <div className="relative h-screen w-full bg-black overflow-hidden">
      {/* Camera feed */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Guidance Overlay */}
      <GuidanceOverlay angle={currentAngle} />

      {/* Progress Bar */}
      <div className="absolute top-0 left-0 right-0 z-20 p-4">
        <div className="flex gap-1.5">
          {SCAN_ANGLES.map((angle, i) => (
            <div
              key={angle}
              className={`flex-1 h-1 rounded-full transition-colors duration-300 ${
                i < currentAngleIndex
                  ? 'bg-green-400'
                  : i === currentAngleIndex
                  ? 'bg-white'
                  : 'bg-white/30'
              }`}
            />
          ))}
        </div>
        <p className="text-white text-xs mt-2 text-center opacity-70">
          {currentAngleIndex + 1} of {SCAN_ANGLES.length}
        </p>
      </div>

      {/* Capture Button */}
      <div className="absolute bottom-10 left-0 right-0 flex justify-center z-20">
        <button
          onClick={captureFrame}
          className="w-20 h-20 rounded-full bg-white border-4 border-gray-300 shadow-xl hover:scale-95 active:scale-90 transition-transform"
          aria-label={`Capture ${currentAngle} view`}
        />
      </div>
    </div>
  )
}
```

### Results Page
Create `app/results/[scanId]/page.tsx`:

```typescript
import { MessageSidebar } from '@/components/messaging/MessageSidebar'
import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'

type Props = { params: { scanId: string } }

export default async function ResultsPage({ params }: Props) {
  const scan = await prisma.scan.findUnique({
    where: { id: params.scanId },
    include: {
      patient: true,
      thread: true,
    },
  })

  if (!scan) notFound()

  const angles = scan.angles as Record<string, string>

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Scan Results</h1>
        <p className="text-gray-500 text-sm mb-6">
          Patient: {scan.patient.name} · {new Date(scan.createdAt).toLocaleDateString()}
        </p>

        {/* Scan Images Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {Object.entries(angles).map(([angle, imageUrl]) => (
            <div key={angle} className="rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm">
              <img src={imageUrl} alt={`${angle} view`} className="w-full aspect-video object-cover" />
              <p className="text-center text-xs font-medium text-gray-600 py-2">{angle}</p>
            </div>
          ))}
        </div>

        {/* AI Analysis Placeholder */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 className="font-semibold text-gray-800 mb-2">AI Analysis</h2>
          <p className="text-gray-500 text-sm">
            Your scan has been submitted for analysis. Your dentist will review the results shortly.
          </p>
        </div>
      </div>

      {/* Messaging Sidebar */}
      {scan.thread && (
        <MessageSidebar
          threadId={scan.thread.id}
          currentUserId={scan.patientId}
          currentUserType="PATIENT"
          clinicName="DentalScan Clinic"
        />
      )}
    </main>
  )
}
```

---

## 📝 STEP 11 — AUDIT.md (Write This Yourself After Testing)

Create `AUDIT.md` with this template:

```markdown
# DentalScan AI — Technical & UX Audit
**Auditor:** [Your Name]
**Date:** [Today's Date]

## 1. First Impressions
[Describe the onboarding flow, loading speed, and visual design. Max 2–3 sentences.]

## 2. Scan Flow Observations
- **Framing guidance:** [Is it clear where to position teeth?]
- **Stability feedback:** [Does the app help with shaky hands?]
- **Lighting conditions:** [Any issues in low light?]

## 3. Top UX Issues Found
1. [Issue 1 — e.g., No indicator showing which angle is being captured]
2. [Issue 2 — e.g., Camera starts abruptly without permission explanation]
3. [Issue 3 — e.g., No retry button if angle capture is blurry]

## 4. Technical Risks
- **Mobile camera API inconsistencies** across Android/iOS Safari
- **DeviceMotion permission** requires explicit user grant on iOS 13+
- **Image compression** — raw JPEG uploads can be 3–5MB each × 5 angles = slow upload

## 5. Suggestions
- Add a countdown timer (3-2-1) before each capture
- Auto-capture when stability is detected for 2 seconds
- Show a thumbnail review step before final submission
```

---

## 🚀 STEP 12 — README.md

Create `README.md`:

```markdown
# DentalScan AI — Engineering Challenge Submission

## Setup

1. Clone the repo and install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your PostgreSQL URL.

3. Run Prisma migrations:
   ```bash
   npx prisma migrate dev --name init
   npx prisma db seed   # optional: seed demo data
   ```

4. Start the dev server:
   ```bash
   npm run dev
   ```

## Features Implemented

### Phase 1 — Scan Enhancement
- `GuidanceOverlay` component with a responsive mouth-guide circle
- Real-time stability detection via `DeviceMotionEvent`
- Color transitions: red → amber → green with descriptive labels
- Zero re-renders on unchanged stability via `React.memo`

### Phase 2 — Notification System
- `POST /api/scan/upload` creates scan + notification in a single Prisma transaction
- Notification dispatch is non-blocking (fires after response returns)
- Full Prisma `Notification` model with `isRead`, `readAt`, `type` fields

### Phase 3 — Messaging Sidebar
- Persistent sidebar with optimistic UI updates
- Messages stored in `Thread` / `Message` tables
- Auto-scroll on new messages, Enter-to-send, character counter
- Full error recovery (rollback on failed sends)

## Architecture Decisions

- **Prisma transactions** for scan + notification creation to ensure data integrity
- **Non-blocking notifications** so slow external dispatch never delays user response
- **Optimistic UI** for messaging to feel instant even on slow connections
- **`React.memo`** on `GuidanceOverlay` to prevent unnecessary re-renders during video streaming
```

---

## ✅ FINAL CHECKLIST FOR CURSOR

Tell Cursor to do this in order:

```
1. Create the folder structure exactly as shown above
2. Install dependencies: npm install prisma @prisma/client tailwindcss
3. Create all files in the exact order listed (schema first, then lib, then API, then components, then pages)
4. Run: npx prisma generate
5. Run: npx prisma migrate dev --name init
6. Run: npm run dev and verify no TypeScript errors
7. Test each API route manually or with a tool like Postman/Thunder Client
```

---

> **Tip for Cursor:** If you get a TypeScript error on any component, check that all props types match exactly. The `SenderType` enum must match the Prisma schema values (`PATIENT` | `DENTIST`).
