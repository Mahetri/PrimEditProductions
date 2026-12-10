import { useEffect, useMemo, useState, useRef } from 'react'
import Admin from './Admin'
import './App.css'
import { createPortal } from 'react-dom'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import {
  SiInstagram,
  SiWhatsapp,
  SiDiscord,
} from 'react-icons/si'

const API = 'http://localhost:5000'

// FETCH DYNAMIC CATEGORIES

async function fetchCategories(key) {
  const response = await fetch(
    `${API}/api/public/site-content/${key}`
  )

  if (!response.ok) {
    throw new Error('Failed to fetch categories')
  }

  const result = await response.json()

  const content =
    typeof result.data === 'string'
      ? JSON.parse(result.data)
      : result.data

  return {
    short: content?.short || [],
    long: content?.long || [],
  }
}


// BUILD DYNAMIC CATEGORY FILTERS

function buildCategories(savedCategories, items, format) {
  return [
    'All',
    ...new Set(
      [
        ...(savedCategories?.[format] || []),

        ...items
          .filter((item) => item.format === format)
          .map((item) => item.niche)
          .filter(Boolean),

      ].filter(
        (name) => name.toLowerCase() !== 'all'
      )
    ),
  ]
}


function formatMoney(amount, currency = 'INR') {
  const value = Number(amount) || 0

  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'INR' ? 0 : 2,
    }).format(value)
  } catch {
    return `${currency} ${value.toLocaleString()}`
  }
}


async function fetchPublicRows(resource) {
  const response = await fetch(`${API}/api/public/${resource}`)
  if (!response.ok) throw new Error(`Could not load ${resource}`)
  const result = await response.json()
  const rows = Array.isArray(result) ? result : (result.data || [])
  return rows.map((row) => ({
    ...row,
    tags: parseJsonField(row.tags, []),
    points: parseJsonField(row.points, []),
    features: parseJsonField(row.features, []),
  }))
}

function parseJsonField(value, fallback) {
  if (Array.isArray(value)) return value
  if (value && typeof value === 'object') return value
  if (typeof value === 'string') {
    try { return JSON.parse(value) } catch { return fallback }
  }
  return fallback
}

function assetUrl(value) {
  if (!value) return ''
  return value.startsWith('http://') || value.startsWith('https://')
    ? value
    : `${API}${value.startsWith('/') ? '' : '/'}${value}`
}

function normalizeProject(row) {
  return {
    ...row,
    icon: row.icon || '▶',
    media_url: assetUrl(row.media_url),
    thumbnail_url: assetUrl(row.thumbnail_url),
  }
}


function normalizeThumbnail(row) {
  const rawFormat = String(row.format || '').trim().toLowerCase()

  const format =
    rawFormat.includes('short') || rawFormat === '9:16'
      ? 'short'
      : rawFormat.includes('long') || rawFormat === '16:9'
        ? 'long'
        : rawFormat

  return {
    ...row,
    niche: row.niche || row.category || 'Real Estate',
    format,
    title: row.title || row.name || 'Thumbnail',
    image_url: assetUrl(
      row.image_url || row.thumbnail_url || row.after_image
    ),
  }
}


function normalizeService(row) {
  return {
    ...row,
    desc: row.desc ?? row.description ?? '',
    time: row.time ?? row.turnaround ?? '',
    tags: parseJsonField(row.tags, []),
    points: parseJsonField(row.points, []),
  }
}

function normalizeMilestone(row) {
  return { ...row }
}

function normalizePlan(row) {
  return {
    ...row,
    button: row.button ?? row.button_text ?? 'Get Started',
    style: row.style ?? row.plan_style ?? 'standard',
    features: parseJsonField(row.features, []),
  }
}

const projects = [
  { niche: 'Real Estate', format: 'short', title: 'Luxury Property Reel', icon: '⌂' },
  { niche: 'Gaming', format: 'short', title: 'Gaming Highlight Edit', icon: '🎮' },
  { niche: 'Talking Heads', format: 'short', title: 'Creator Talking Head', icon: '◉' },
  { niche: 'Clipping', format: 'short', title: 'Best Moments & Highlights', icon: '✂' },
  { niche: 'Real Estate', format: 'short', title: 'Property Walkthrough', icon: '⌂' },
  { niche: 'Gaming', format: 'short', title: 'Level Up Montage', icon: '🎮' },
  { niche: 'Talking Heads', format: 'short', title: 'Business Content', icon: '◉' },
  { niche: 'Clipping', format: 'short', title: 'Podcast & Stream Clips', icon: '✂' },
  { niche: 'Real Estate', format: 'long', title: 'Complete Property Tour', icon: '⌂' },
  { niche: 'Gaming', format: 'long', title: 'Gaming Video Episode', icon: '🎮' },
  { niche: 'Talking Heads', format: 'long', title: 'YouTube Interview', icon: '◉' },
  { niche: 'Vlogs', format: 'long', title: 'Lifestyle & Travel Vlog', icon: '▶' },
  { niche: 'Podcast', format: 'long', title: 'Full Podcast Episode', icon: '🎙' },
]


const thumbnails = [
  {
    niche: 'Real Estate',
    format: 'long',
    title: 'Luxury Property Thumbnail',
    after: 'DREAM HOME',
  },
  {
    niche: 'Gaming',
    format: 'long',
    title: 'Gaming Highlights Thumbnail',
    after: 'LEVEL UP',
  },
  {
    niche: 'Talking Heads',
    format: 'long',
    title: 'Business Video Thumbnail',
    after: 'STOP THIS',
  },
  {
    niche: 'Real Estate',
    format: 'short',
    title: 'Property Reel Thumbnail',
    after: 'VIEW NOW',
  },
  {
    niche: 'Gaming',
    format: 'short',
    title: 'Gaming Reel Thumbnail',
    after: 'GAME ON',
  },
  {
    niche: 'Talking Heads',
    format: 'short',
    title: 'Creator Reel Thumbnail',
    after: 'TRUST ME',
  },
]


const services = [
  {
    icon: '▯',
    title: 'Short-form editing',
    tags: ['Real Estate', 'Gaming', 'Talking Heads', 'Clipping'],
    desc: 'Scroll-stopping short videos made to hold attention and drive engagement.',
    points: [
      'Reels, Shorts & TikToks',
      'Captions and transitions',
      'Sound design and storytelling',
    ],
    time: 'Flexible turnaround',
  },
  {
    icon: '▷',
    title: 'Long-form editing',
    tags: ['Real Estate', 'Gaming', 'Talking Heads', 'Vlogs', 'Podcast'],
    desc: 'Professional long-form videos that keep your audience watching.',
    points: [
      'YouTube videos and interviews',
      'Story structure and pacing',
      'Audio and colour correction',
    ],
    time: 'Project-based timeline',
  },
  {
    icon: '▧',
    title: 'Thumbnails',
    tags: ['Real Estate', 'Gaming', 'Talking Heads'],
    desc: 'Eye-catching thumbnails designed to make people click.',
    points: [
      'Custom visual concepts',
      'Readable typography',
      'Platform-ready designs',
    ],
    time: 'Quick delivery',
  },
  {
    icon: '◎',
    title: 'Shoots',
    tags: ['Real Estate', 'India'],
    desc: 'Professional shoots for brands and properties.',
    points: [
      'Real estate shoots',
      'Creative direction',
      'Professional footage',
    ],
    time: 'Scheduled in advance',
  },
]

const calculatorSteps = [
  {
    key: 'stage',
    title: 'Creator Stage',
    heading: 'What’s your creator stage?',
    description: 'Help us understand your content creation level.',
    options: [
      ['New Creator', '0–10K subscribers', 400],
      ['Growing Creator', '10K–100K subscribers', 400],
      ['Established Creator', '100K–1M subscribers', 400],
      ['Big Creator', '1M–10M subscribers', 400],
      ['Brand / Company', 'Any size', 400],
    ],
  },
  {
    key: 'type',
    title: 'Content Type',
    heading: 'What type of content do you create?',
    description: 'Choose the content type closest to your project.',
    options: [
      ['Talking Head / Business', 'Personal brands, founders and coaches', 1],
      ['Vlog / Lifestyle', 'Daily vloggers, travel and lifestyle creators', 1.22],
      ['Reaction / Commentary', 'Commentary and reaction creators', 1.15],
      ['Tech / Reviews', 'Tech, gadget and product reviewers', 1.2],
      ['Education / Explainer', 'Knowledge and tutorial creators', 1.1],
      ['Real Estate / Property', 'Property tours and developers', 1.2],
      ['Podcast / Interviews', 'Long conversations and interviews', 1],
      ['Documentary / Storytelling', 'Story-driven and cinematic creators', 1.5],
      ['Gaming / Streaming', 'Gamers, streamers and gameplay channels', 1.3],
      ['Other Type', 'Any other type of video', 1.2],
    ],
  },
  {
    key: 'length',
    title: 'Video Length',
    heading: 'What’s your typical video length?',
    description: 'Choose the average final video duration.',
    options: [
      ['0–8 minutes', 'Short-form / quick videos', 1],
      ['8–15 minutes', 'Standard YouTube video', 1.15],
      ['15–30 minutes', 'In-depth content', 1.35],
      ['30–60 minutes', 'Long-form content', 1.6],
      ['60+ minutes', 'Extended content', 2],
    ],
  },
  {
    key: 'raw',
    title: 'Raw Footage',
    heading: 'How much raw footage do you have?',
    description: 'Select the approximate raw footage size per video.',
    options: [
      ['Less than 50 GB', '3–4 days turnaround', 1],
      ['50 GB – 100 GB', '4–5 days turnaround', 1.10],
      ['100 GB – 200 GB', '5–6 days turnaround', 1.20],
      ['200 GB – 500 GB', '6–8 days turnaround', 1.35],
      ['500 GB – 1 TB', '8–10 days turnaround', 1.50],
      ['1 TB Plus', '10–14 days turnaround', 1.75],
    ],
  },
  {
    key: 'style',
    title: 'Editing Style',
    heading: 'Choose your editing style',
    description: 'Select the editing approach that matches your vision.',
    options: [
      ['Clean Editing', 'Smooth cuts, balanced audio and basic colour correction', 1],
      ['Creator Style', 'Jump cuts, zooms, text highlights and music', 1.25],
      ['High-Energy Editing', 'Fast cuts, motion graphics and sound effects', 1.45],
      ['Premium Editing', 'Advanced colour grading and polished storytelling', 1.8],
    ],
  },
]

const volumeOptions = [
  { count: 1, discount: 0 },
  { count: 2, discount: 0.1 },
  { count: 4, discount: 0.2 },
  { count: 6, discount: 0.3 },
  { count: 8, discount: 0.35 },
  { count: 10, discount: 0.4 },
]

const aboutMilestones = [
  {
    title: 'How it began',
    description: 'The first steps of the Prime Productions journey.',
  },
  {
    title: 'First projects',
    description: 'Taking on projects and building creative experience.',
  },
  {
    title: 'Finding our focus',
    description: 'Exploring niches and finding our creative direction.',
  },
  {
    title: 'Going official',
    description: 'Building a dedicated identity for Prime Productions.',
  },
  {
    title: 'Growing the team',
    description: 'Bringing creative people together to do better work.',
  },
  {
    title: 'Learning and improving',
    description: 'Improving our editing, storytelling and workflow.',
  },
  {
    title: 'Building a process',
    description: 'Creating a more consistent process from brief to delivery.',
  },
  {
    title: 'Today',
    description: 'Creating videos and thumbnails for brands and creators.',
  },
]

function ProjectArt({ niche }) {
  return (
    <div className={`project-art ${niche.toLowerCase().replaceAll(' ', '-')}`}>
      {niche === 'Real Estate' ? (
        <div className="building-scene">
          <div className="tower one" />
          <div className="tower two" />
          <div className="house"><span /></div>
          <i className="pin">●</i>
        </div>
      ) : niche === 'Gaming' ? (
        <div className="controller">
          ✣<span>●</span><b>●</b>
        </div>
      ) : niche === 'Vlogs' ? (
        <div className="vlog-scene">
          <div className="vlog-frame">
            <span className="vlog-sun" />
            <span className="vlog-mountain one" />
            <span className="vlog-mountain two" />
            <span className="vlog-play">▶</span>
          </div>
          <span className="vlog-camera">●</span>
        </div>
      ) : (
        <div className="person-scene">
          <div className="head" />
          <div className="body-shape" />
          <div className="mic" />
        </div>
      )}
    </div>
  )
}



/* =========================
   BOOKING MODAL
========================= */

function BookingModal({
  open,
  onClose,
  customPlanData = null
}) {

  const zones = [
    ['Asia/Kolkata', 'India (IST)'],
    ['America/New_York', 'USA - New York'],
    ['America/Chicago', 'USA - Chicago'],
    ['America/Denver', 'USA - Denver'],
    ['America/Los_Angeles', 'USA - Los Angeles'],
    ['America/Toronto', 'Canada - Toronto'],
    ['Europe/London', 'UK - London'],
    ['Europe/Paris', 'France - Paris'],
    ['Europe/Berlin', 'Germany - Berlin'],
    ['Asia/Dubai', 'UAE - Dubai'],
    ['Asia/Singapore', 'Singapore'],
    ['Asia/Tokyo', 'Japan - Tokyo'],
    ['Australia/Sydney', 'Australia - Sydney'],
    ['Australia/Perth', 'Australia - Perth'],
    ['Pacific/Auckland', 'New Zealand'],
  ]

  const agencyZone = 'Asia/Kolkata'

  const countryCodes = [
  ['IN', '+91', '🇮🇳', 'India'],
  ['US', '+1', '🇺🇸', 'USA'],
  ['CA', '+1', '🇨🇦', 'Canada'],
  ['GB', '+44', '🇬🇧', 'United Kingdom'],
  ['AE', '+971', '🇦🇪', 'UAE'],
  ['AU', '+61', '🇦🇺', 'Australia'],
  ['DE', '+49', '🇩🇪', 'Germany'],
  ['FR', '+33', '🇫🇷', 'France'],
  ['SG', '+65', '🇸🇬', 'Singapore'],
  ['JP', '+81', '🇯🇵', 'Japan'],
  ['NZ', '+64', '🇳🇿', 'New Zealand'],
]

const [phoneCountry, setPhoneCountry] = useState('IN')

function getPhoneCountry(timeZone) {
  if (timeZone.startsWith('America/Toronto')) return 'CA'
  if (timeZone.startsWith('America/')) return 'US'
  if (timeZone === 'Europe/London') return 'GB'
  if (timeZone === 'Europe/Berlin') return 'DE'
  if (timeZone === 'Europe/Paris') return 'FR'
  if (timeZone === 'Asia/Dubai') return 'AE'
  if (timeZone === 'Asia/Singapore') return 'SG'
  if (timeZone === 'Asia/Tokyo') return 'JP'
  if (timeZone.startsWith('Australia/')) return 'AU'
  if (timeZone === 'Pacific/Auckland') return 'NZ'

  return 'IN'
}

  // AGENCY AVAILABILITY - IST

  const startHour = 10
  const endHour = 20
  const meetingDuration = 30

  const [zone, setZone] = useState(() =>
    Intl.DateTimeFormat().resolvedOptions().timeZone
      || agencyZone
  )

  const [step, setStep] = useState(1)
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedSlot, setSelectedSlot] = useState(null)

  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    )
  })

  const [form, setForm] = useState({
    name: '',
    contact: '',
    email: '',
    service: 'Real estate videos',
    note: '',
  })

  const [status, setStatus] = useState('idle')
  const [errorMessage, setErrorMessage] = useState('')

  // DATE FORMAT ACCORDING TO TIME ZONE

  function dateKey(value, timeZone) {

    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(value)

    const get = (type) =>
      parts.find((part) => part.type === type)?.value

    return `${get('year')}-${get('month')}-${get('day')}`
  }

  function formatTime(value, timeZone) {

    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(value)

  }

  function formatDate(value, timeZone) {

    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(value)

  }

  function getIndiaTime(value) {

    return new Intl.DateTimeFormat('en-GB', {
      timeZone: agencyZone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(value)

  }

  function currentMonth(timeZone) {

    const [year, monthNumber] =
      dateKey(new Date(), timeZone)
        .split('-')
        .map(Number)

    return new Date(year, monthNumber - 1, 1)

  }

  // RESET MODAL

  useEffect(() => {

    if (!open) return

    setPhoneCountry(getPhoneCountry(zone))

    setStep(1)
    setSelectedDate('')
    setSelectedSlot(null)
    setStatus('idle')
    setErrorMessage('')

    setMonth(currentMonth(zone))

    setForm({
      name: '',
      contact: '',
      email: '',
      service: 'Real estate videos',
      note: '',
    })

  }, [open])

  // ESCAPE KEY

  useEffect(() => {

    if (!open) return

    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleEscape)

    return () => {
      window.removeEventListener(
        'keydown',
        handleEscape
      )
    }

  }, [open, onClose])

  // GENERATE SLOTS IN IST AND CONVERT TO CLIENT ZONE

  const slotsByDate = useMemo(() => {

    const result = {}

    const year = month.getFullYear()
    const monthNumber = month.getMonth()

    const first = Date.UTC(
      year,
      monthNumber,
      1
    )

    const last = Date.UTC(
      year,
      monthNumber + 1,
      0
    )

    const now = Date.now()

    for (
      let day = first - 2 * 86400000;
      day <= last + 2 * 86400000;
      day += 86400000
    ) {

      const indiaDay = new Date(day)

      // SUNDAY UNAVAILABLE

      if (indiaDay.getUTCDay() === 0) continue

      for (
        let minutes = startHour * 60;
        minutes + meetingDuration <= endHour * 60;
        minutes += meetingDuration
      ) {

        // INDIA UTC OFFSET = +05:30

        const timestamp =
          day + (minutes - 330) * 60000

        if (timestamp <= now) continue

        const slot = new Date(timestamp)

        const key = dateKey(slot, zone)

        if (!result[key]) {
          result[key] = []
        }

        result[key].push({
          timestamp,
          label: formatTime(slot, zone),
        })

      }

    }

    return result

  }, [month, zone, open])

  // CALENDAR

  const year = month.getFullYear()
  const monthNumber = month.getMonth()

  const firstDay =
    (new Date(year, monthNumber, 1).getDay() + 6) % 7

  const totalDays =
    new Date(year, monthNumber + 1, 0).getDate()

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from(
      { length: totalDays },
      (_, index) => index + 1
    ),
  ]

  const availableSlots =
    slotsByDate[selectedDate] || []

  const today = dateKey(new Date(), zone)

  const monthTitle = month.toLocaleDateString(
    'en-US',
    {
      month: 'long',
      year: 'numeric',
    }
  )

  function changeMonth(direction) {

    setMonth(
      new Date(
        year,
        monthNumber + direction,
        1
      )
    )

    setSelectedDate('')
    setSelectedSlot(null)

  }

  function changeZone(value) {

    setZone(value)
    setPhoneCountry(getPhoneCountry(value))
    setSelectedDate('')
    setSelectedSlot(null)
    setMonth(currentMonth(value))

  }

  function update(field, value) {

    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))

  }

  // SUBMIT EXISTING BOOKING API

  async function submit(event) {

    event.preventDefault()

    setErrorMessage('')

    if (
      !selectedSlot ||
      selectedSlot.timestamp <= Date.now()
    ) {

      setErrorMessage(
        'Please select a valid future time slot.'
      )

      return
    }

    const phoneNumber = form.contact.trim()

    const dialCode =
      countryCodes.find(
        ([country]) => country === phoneCountry
      )?.[1] || '+91'

    const contact = phoneNumber
      ? `${dialCode}${phoneNumber}`
      : ''
    const email = form.email.trim()

    if (!contact && !email) {

      setErrorMessage(
        'Please enter your contact number or email address.'
      )

      return
    }

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {

      setErrorMessage(
        'Please enter a valid email address.'
      )

      return
    }

    if (
      phoneNumber &&
      !/^\d{10}$/.test(phoneNumber)
    ) {

      setErrorMessage(
        'Please enter a valid 10-digit contact number.'
      )

      return

    }

    const bookingDate =
      new Date(selectedSlot.timestamp)

    // CONVERT SELECTED BOOKING TO INDIA TIME

    const indiaDate =
      dateKey(bookingDate, agencyZone)

    const indiaTime =
      getIndiaTime(bookingDate)

    setStatus('sending')

    try {

      const response = await fetch(
        `${API}/api/bookings`,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
          },

          body: JSON.stringify({

  name: form.name.trim(),

  contact,

  email,

  service: form.service,

  ...(customPlanData || {}),

            // EXISTING DATABASE FIELDS - IST

            date: indiaDate,

            time: indiaTime,

            note: [
              form.note.trim(),

              `Client time zone: ${zone}`,

              `Client date: ${dateKey(
                bookingDate,
                zone
              )}`,

              `Client time: ${formatTime(
                bookingDate,
                zone
              )}`,

              `Booking UTC: ${bookingDate.toISOString()}`,

            ].filter(Boolean).join('\n'),

          }),

        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {

        throw new Error(
          result.message || 'Booking request failed.'
        )

      }

      setStatus('success')
      setStep(3)

    } catch (error) {

      setStatus('error')

      setErrorMessage(
        error.message || 'Something went wrong.'
      )

    }

  }

  if (!open) return null

  const selectedBooking = selectedSlot
    ? new Date(selectedSlot.timestamp)
    : null

  return createPortal(

    <div
      className="strategy-booking-overlay"
      data-lenis-prevent
      onMouseDown={(event) => {

        if (event.target === event.currentTarget) {
          onClose()
        }

      }}
    >

      <div
        className={`strategy-booking-modal booking-step-${step}`}
        data-theme={
          document.querySelector('.site-shell')
            ?.dataset.theme || 'dark'
        }
        role="dialog"
        aria-modal="true"
        aria-label="Book a free strategy call"
      >

        <button
          type="button"
          className="strategy-close"
          onClick={onClose}
          aria-label="Close booking"
        >
          ×
        </button>

        {/* LEFT SIDE INFORMATION */}

        <aside className="strategy-sidebar">

          <span className="strategy-eyebrow">
            FREE CALL
          </span>

          <h2>Free strategy call</h2>

          <p className="strategy-description">
            Pick a date and time that works for you.
          </p>

          <div className="strategy-info">

            <div>
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l4 2" />
              </svg>

              {meetingDuration} minutes
            </div>

            <div>
              <svg viewBox="0 0 24 24">
                <rect
                  x="3"
                  y="5"
                  width="13"
                  height="14"
                  rx="2"
                />
                <path d="m16 10 5-4v12l-5-4" />
              </svg>

              Google Meet or WhatsApp video
            </div>

          </div>

          <div className="strategy-timezone">

            <label htmlFor="strategy-zone">
              Your time zone
            </label>

            <details
              className="strategy-custom-zone"
              key={`${zone}-${step}`}
              onToggle={(event) => {
                if (step !== 1) {
                  event.currentTarget.open = false
                }
              }}
            >
              <summary
    id="strategy-zone"
    aria-disabled={step !== 1}
    onClick={(event) => {
      if (step !== 1) event.preventDefault()
    }}
  >
    <span>
      {zones.find(([value]) => value === zone)?.[1]
        || zone.replaceAll('_', ' ')}
    </span>

    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  </summary>

  <div
    className="strategy-zone-options"
    data-lenis-prevent
  >
    {[
      ...(!zones.some(([value]) => value === zone)
        ? [[zone, zone.replaceAll('_', ' ')]]
        : []),
      ...zones
    ].map(([value, label]) => (
      <button
        type="button"
        key={value}
        disabled={step !== 1}
        className={`strategy-zone-option ${
          zone === value ? 'selected' : ''
        }`}
        aria-pressed={zone === value}
        onClick={(event) => {
          const dropdown = event.currentTarget.closest('details')

          setTimeout(() => {
            changeZone(value)
            dropdown.open = false
          }, 180)
                  }}
      >
        <span>{label}</span>

        {zone === value && (
          <span className="strategy-zone-check">✓</span>
        )}
      </button>
    ))}
  </div>
</details>
          </div>

          {selectedBooking && (

            <div className="strategy-summary">

              <span>SELECTED MEETING</span>

              <strong>
                {formatDate(selectedBooking, zone)}
              </strong>

              <p>
                {formatTime(selectedBooking, zone)}
                {' · '}
                {meetingDuration} minutes
              </p>

            </div>

          )}

          {/* CHANGE DATE AND TIME BUTTON */}

          {step === 2 && selectedBooking && (

            <button
              type="button"
              className="strategy-back strategy-change-time"
              onClick={() => setStep(1)}
              disabled={status === 'sending'}
            >
              <span>←</span>
              Change Date & Time
            </button>

          )}

        </aside>

        {/* STEP 1 - CALENDAR */}

        {step === 1 && (

          <div className="strategy-calendar-content">

            <div className="strategy-calendar-layout">

              <div className="strategy-calendar">

                <div className="strategy-month-header">

                  <button
                    type="button"
                    disabled={
                      month <= currentMonth(zone)
                    }
                    onClick={() => changeMonth(-1)}
                    aria-label="Previous month"
                  >
                    ‹
                  </button>

                  <strong>{monthTitle}</strong>

                  <button
                    type="button"
                    onClick={() => changeMonth(1)}
                    aria-label="Next month"
                  >
                    ›
                  </button>

                </div>

                <div className="strategy-calendar-grid">

                  {[
                    'Mo', 'Tu', 'We', 'Th',
                    'Fr', 'Sa', 'Su'
                  ].map((day) => (

                    <span
                      key={day}
                      className="strategy-weekday"
                    >
                      {day}
                    </span>

                  ))}

                  {calendarDays.map((day, index) => {

                    if (!day) {
                      return <span key={`empty-${index}`} />
                    }

                    const key =
                      `${year}-${String(monthNumber + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

                    const disabled =
                      key < today ||
                      !slotsByDate[key]?.length

                    return (

                      <button
                        type="button"
                        key={key}
                        disabled={disabled}
                        className={[
                          'strategy-day',
                          key === today ? 'today' : '',
                          key === selectedDate
                            ? 'selected'
                            : '',
                        ].join(' ')}
                        onClick={() => {

                          setSelectedDate(key)
                          setSelectedSlot(null)

                        }}
                      >
                        {day}
                      </button>

                    )

                  })}

                </div>

              </div>

              {/* TIME SLOTS */}

              <div className="strategy-times">

                {!selectedDate ? (

                  <p className="strategy-empty-time">
                    Select a date to see available times.
                    Times are shown in your time zone.
                  </p>

                ) : (

                  <>

                    <h4>

                      {new Date(
                        `${selectedDate}T12:00:00`
                      ).toLocaleDateString('en-GB', {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'long',
                      })}

                    </h4>

                    <p className="strategy-slot-caption">
                      Available time slots
                    </p>

                    <div
                      className="strategy-time-list"
                      data-lenis-prevent
                    >

                      {availableSlots.map((slot) => (

                        <button
                          type="button"
                          key={slot.timestamp}
                          disabled={
                            slot.timestamp <= Date.now()
                          }
                          className={
                            selectedSlot?.timestamp
                              === slot.timestamp
                              ? 'selected'
                              : ''
                          }
                          onClick={() =>
                            setSelectedSlot(slot)
                          }
                        >
                          {slot.label}
                        </button>

                      ))}

                    </div>

                  </>

                )}

              </div>

            </div>

            <div className="strategy-actions">

              <button
                type="button"
                className="strategy-primary"
                disabled={!selectedSlot}
                onClick={() => {

                  if (
                    selectedSlot &&
                    selectedSlot.timestamp > Date.now()
                  ) {
                    setStep(2)
                  }

                }}
              >
                Continue ›
              </button>

            </div>

          </div>

        )}

        {/* STEP 2 - EXISTING BOOKING FORM */}

        {step === 2 && (

          <div className="strategy-form-content">

            <button
              type="button"
              className="strategy-back strategy-change-time"
              onClick={() => setStep(1)}
              disabled={status === 'sending'}
            >
              <span>←</span>
              Back / Change Date & Time
            </button>

            <h2>Let's Talk</h2>

            <p>
              Complete your details to request a call.
            </p>

            <form
              className="strategy-form"
              onSubmit={submit}
            >

              <label>Your Name</label>

              <input
                type="text"
                required
                value={form.name}
                placeholder="Enter your name"
                onChange={(event) =>
                  update('name', event.target.value)
                }
              />

              <div className="strategy-form-row">

                <div>

                  <label>Contact Number</label>

                  <div className="strategy-phone-field">

                    <select
                      className="strategy-country-code"
                      aria-label="Country calling code"
                      value={phoneCountry}
                      onChange={(event) =>
                        setPhoneCountry(event.target.value)
                      }
                    >

                      {countryCodes.map(
                        ([country, code, flag, name]) => (

                          <option
                            key={country}
                            value={country}
                            title={name}
                          >
                            {flag} {code}
                          </option>

                        )
                      )}

                    </select>

                    <input
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      maxLength={10}
                      pattern="[0-9]{10}"
                      value={form.contact}
                      placeholder="Contact number"
                      onChange={(event) =>
                        update(
                          'contact',
                          event.target.value
                            .replace(/\D/g, '')
                            .slice(0, 10)
                        )
                      }
                    />

                  </div>

                </div>

                <div>

                  <label>Email Address</label>

                  <input
                    type="email"
                    value={form.email}
                    placeholder="Enter your email"
                    onChange={(event) =>
                      update('email', event.target.value)
                    }
                  />

                </div>

              </div>

              <label>Service Required</label>

              <select
                value={form.service}
                onChange={(event) =>
                  update('service', event.target.value)
                }
              >

                <option>Real estate videos</option>
                <option>Short-form editing</option>
                <option>Long-form editing</option>
                <option>Thumbnails</option>
                <option>Gaming videos</option>
                <option>Podcast editing</option>
                <option>Other</option>

              </select>

              <label>Project Details</label>

              <textarea
                rows="3"
                value={form.note}
                placeholder="Tell us a little about your project..."
                onChange={(event) =>
                  update('note', event.target.value)
                }
              />

              {errorMessage && (

                <p className="strategy-error">
                  {errorMessage}
                </p>

              )}

              <button
                type="submit"
                className="strategy-primary strategy-submit"
                disabled={status === 'sending'}
              >

                {status === 'sending'
                  ? 'Sending...'
                  : 'Send Booking Request →'}

              </button>

            </form>

          </div>

        )}

        {/* STEP 3 - SUCCESS MESSAGE */}

        {step === 3 && (

          <div className="strategy-success">

            <div className="strategy-success-icon">
              ✓
            </div>

            <h2>Booking Request Sent!</h2>

            <p>
              Your preferred date and time have been
              submitted successfully.
            </p>

            <p>
              We'll get back to you to confirm your call.
            </p>

            {selectedBooking && (

              <div className="strategy-success-date">

                <strong>
                  {formatDate(selectedBooking, zone)}
                </strong>

                <span>
                  {formatTime(selectedBooking, zone)}
                </span>

                <small>{zone}</small>

              </div>

            )}

            <button
              type="button"
              className="strategy-primary"
              onClick={onClose}
            >
              Close
            </button>

          </div>

        )}

      </div>

    </div>,

    document.body

  )

}

/* =========================
   PLAN CALCULATOR
========================= */

function CalculatorModal({
  open,
  onClose,
  onBookCall,
  settings,
  currencyData,
}) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({})
  const currency = currencyData?.currency || 'INR'
  const conversionRate = Number(currencyData?.rates?.[currency]) || 1
  const [shorts, setShorts] = useState(0)
  const [thumbnailsCount, setThumbnailsCount] = useState(0)
  const [showResult, setShowResult] = useState(false)

  const liveSteps = calculatorSteps

  const liveVolumes =
    Array.isArray(settings?.volumeOptions) && settings.volumeOptions.length
      ? settings.volumeOptions
      
      : volumeOptions

      const shortAddonPrice = Number(settings?.shortAddonPrice) || 50
      const thumbnailAddonPrice = Number(settings?.thumbnailAddonPrice) || 30

      useEffect(() => {
        if (!open) return

        const closeOnEscape = (event) => {
          if (event.key === 'Escape') onClose()
        }

        window.addEventListener('keydown', closeOnEscape)

        return () => window.removeEventListener('keydown', closeOnEscape)
      }, [open, onClose])

      useEffect(() => {
        if (open) {
          setStep(0)
          setAnswers({})
          setShorts(0)
          setThumbnailsCount(0)
          setShowResult(false)
        }
      }, [open])

      if (!open) return null

      const selectedStage = liveSteps[0]?.options?.[answers.stage]
      const selectedType = liveSteps[1]?.options?.[answers.type]
      const selectedLength = liveSteps[2]?.options?.[answers.length]
      const selectedRaw = liveSteps[3]?.options?.[answers.raw]
      const selectedStyle = liveSteps[4]?.options?.[answers.style]
      const selectedVolume = liveVolumes[answers.volume]

      const basePrice = Number(selectedStage?.[2]) || 400

      const typeMultiplier = Number(selectedType?.[2]) || 1
      const lengthMultiplier = Number(selectedLength?.[2]) || 1
      const rawMultiplier = Number(selectedRaw?.[2]) || 1
      const styleMultiplier = Number(selectedStyle?.[2]) || 1

      const unitPrice = Math.round(
        basePrice *
        typeMultiplier *
        lengthMultiplier *
        rawMultiplier *
        styleMultiplier
      )

      
    const quantity = Number(selectedVolume?.count) || 1

    function getDiscount(value) {
      const number = Number(value) || 0

      return Math.min(
        1,
        Math.max(0, number > 1 ? number / 100 : number)
      )
    }

    const discount = getDiscount(selectedVolume?.discount)

    const editingSubtotal = unitPrice * quantity

    const discountAmount = editingSubtotal * discount

    const editingTotal = editingSubtotal - discountAmount

    const shortsTotal = Number(shorts) * shortAddonPrice

    const totalThumbnails = Number(thumbnailsCount) * quantity

    const thumbnailsTotal =
      totalThumbnails * thumbnailAddonPrice

    const addOnTotal = shortsTotal + thumbnailsTotal

    const total = editingTotal + addOnTotal


  function money(value) {
    const amountInINR = Number(value || 0)

    return formatMoney(
      amountInINR * conversionRate,
      currency
    )
  }

  function selectOption(key, index) {
    setAnswers((current) => ({
      ...current,
      [key]: index,
    }))
  }

  function next() {
    if (step < 6) {
      setStep((current) => current + 1)
    } else {
      setShowResult(true)
    }
  }

  function back() {
    if (showResult) {
      setShowResult(false)
      setStep(6)
    } else if (step > 0) {
      setStep((current) => current - 1)
    }
  }

  const currentStep = liveSteps[step]
  const stepKey = currentStep?.key

  const canContinue =
    step === 5
      ? answers.volume !== undefined
      : step === 6
        ? true
        : answers[stepKey] !== undefined

  return (
    <div className="plan-overlay" role="dialog" aria-modal="true">
      <button
        type="button"
        className="plan-close"
        onClick={onClose}
      >
        ×
      </button>

      <div className={`plan-container ${!showResult ? 'plan-fullscreen' : ''}`}>
        {!showResult ? (
          <>
            <div className="plan-top">
              <span className="plan-kicker">
                ✦ CUSTOM PLAN CALCULATOR
              </span>

              <h1>
                Get Your Custom Plan <em>Now.</em>
              </h1>

              <p>
                Transparent pricing tailored to your content type,
                editing style and monthly volume.
              </p>
            </div>

            <div className="plan-desktop-layout">

              <div className="plan-question-panel">
                <div className="plan-progress">
                  <div className="plan-progress-label">
                  <span>
                    STEP {step + 1} OF 7 · {
                      step === 5
                        ? 'MONTHLY VOLUME'
                        : step === 6
                          ? 'ADD-ONS'
                          : currentStep?.title?.toUpperCase()
                    }
                  </span>

                  <span>{Math.round(((step + 1) / 7) * 100)}%</span>
                </div>

              <div className="plan-progress-track">
                <span
                  style={{
                    width: `${((step + 1) / 7) * 100}%`,
                  }}
                />
              </div>
            </div>

            <div
            className="plan-question-scroll"
            key={step}
            data-lenis-prevent
          >

            {step < 5 ? (
              <div className="plan-step">
                <h2>{currentStep?.heading}</h2>
                <p>{currentStep?.description}</p>

                <div
                  className={`plan-options ${
                    step === 1 || step === 3 || step === 4
                      ? 'two-column'
                      : ''
                  }`}
                >
                  {currentStep?.options?.map((option, index) => (
                    <button
                      type="button"
                      key={option[0]}
                      className={`plan-option ${
                        answers[stepKey] === index ? 'chosen' : ''
                      }`}
                      onClick={() => selectOption(stepKey, index)}
                    >
                      <span className="plan-option-check">
                        {answers[stepKey] === index ? '✓' : ''}
                      </span>

                      <b>{option[0]}</b>
                      <small>{option[1]}</small>

                      {step === 4 && (
                        <span className="plan-multiplier">
                          {option[2]}× style level
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ) : step === 5 ? (
              <div className="plan-step">
                <h2>How many videos per month?</h2>

                <p>
                  Choose your monthly volume to unlock volume discounts.
                </p>

                <div className="plan-options two-column">
                  {liveVolumes.map((option, index) => {
                    
                    const subtotal = unitPrice * Number(option.count)

                    const volumeDiscount = getDiscount(option.discount)

                    const discounted = subtotal * (1 - volumeDiscount)


                    return (
                      <button
                        type="button"
                        key={option.count}
                        className={`plan-option ${
                          answers.volume === index ? 'chosen' : ''
                        }`}
                        onClick={() => selectOption('volume', index)}
                      >
                        <b>
                          {option.count === 10
                            ? '10+ Videos'
                            : `${option.count} ${
                                option.count === 1 ? 'Video' : 'Videos'
                              }`}
                        </b>

                        <small>Per month</small>

                        
                        {volumeDiscount > 0 && (
                          <span className="plan-discount">
                            {Math.round(volumeDiscount * 100)}% volume discount
                          </span>
                        )}

                        <div className="plan-volume-price">

                          {volumeDiscount > 0 && (
                            <del>{money(subtotal)}</del>
                          )}

                          <strong>
                            {money(discounted)}
                          </strong>

                          <small>
                            {money(discounted / Number(option.count))} / video
                          </small>

                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : (
              <div className="plan-step">
                <h2>Enhance Your Package</h2>

                <p>
                  Boost your content with premium add-ons and services.
                </p>

                
              <div className="plan-addons-layout">
                <div className="plan-addon-group">
                  <h3>Short-Form Content</h3>

                  <p>
                    Repurpose your content into engaging shorts · {money(shortAddonPrice)} each
                  </p>

                  <div className="plan-addon-options">
                    {[0, 5, 10, 15, 20, 30, 50, 100].map((count) => (
                      <button
                        type="button"
                        key={count}
                        className={shorts === count ? 'chosen' : ''}
                        onClick={() => setShorts(count)}
                      >
 
                        <b>{count}</b>

                        <small>shorts/month</small>

                        <strong className="plan-addon-price">
                          {money(count * shortAddonPrice)}
                        </strong>

                      </button>
                    ))}
                  </div>
                </div>

                <div className="plan-addon-group">
                  <h3>Custom Thumbnails</h3>

                  <p>
                    Professional thumbnails · {money(thumbnailAddonPrice)} each
                  </p>

                  <div className="plan-addon-options">
                    {[0, 1, 2, 3].map((count) => (
                      <button
                        type="button"
                        key={count}
                        className={
                          thumbnailsCount === count ? 'chosen' : ''
                        }
                        onClick={() => setThumbnailsCount(count)}
                      >
                        
                        <b>{count === 0 ? 'No' : count}</b>

                        <small>
                          {count === 0 ? 'thumbnails' : 'per video'}
                        </small>

                        <strong className="plan-addon-price">
                          {money(count * quantity * thumbnailAddonPrice)}
                        </strong>

                        {count > 0 && (
                          <small className="plan-addon-quantity">
                            {count * quantity} thumbnails/month
                          </small>
                        )}

                      </button>
                    ))}
                  </div>
                </div>
              </div>
              </div>
            )}

            </div>

            <div className="plan-bottom">
              <button
                type="button"
                className="btn btn-line"
                onClick={back}
                disabled={step === 0}
              >
                ← Back
              </button>

              <button
                type="button"
                className="btn btn-fill"
                onClick={next}
                disabled={!canContinue}
              >
                {step === 6 ? 'View My Estimate →' : 'Continue →'}
              </button>
            </div>
          </div>

              {/* RIGHT SIDE - LIVE PLAN OVERVIEW */}

              <aside className="plan-pricing-panel">

                <div className="plan-pricing-header">

                  <span className="plan-kicker">
                    ✦ YOUR CUSTOM PLAN
                  </span>

                  <h2>Plan Overview</h2>

                  <div className="plan-live-status">
                    <i />
                    Live price estimate
                  </div>

                </div>

                <div
                  className="plan-pricing-scroll"
                  data-lenis-prevent
                >

                  <div className="plan-selected-details">

                    <h3>Your Selections</h3>

                    {[
                      ['Creator Stage', selectedStage?.[0]],
                      ['Content Type', selectedType?.[0]],
                      ['Video Length', selectedLength?.[0]],
                      ['Raw Footage', selectedRaw?.[0]],
                      ['Editing Style', selectedStyle?.[0]],
                      [
                        'Monthly Volume',
                        selectedVolume
                          ? `${quantity} videos/month`
                          : null
                      ],
                    ]
                      .filter(([, value]) => Boolean(value))
                      .map(([label, value]) => (

                        <div
                          className="plan-selected-row"
                          key={label}
                        >

                          <span>{label}</span>

                          <b>{value}</b>

                        </div>

                      ))}

                    {!selectedStage && (
                      <p className="plan-empty-selection">
                        Your selections will appear here.
                      </p>
                    )}

                    {step === 6 && (

                      <>

                        <div className="plan-selected-row">
                          <span>Short-form videos</span>
                          <b>{shorts} / month</b>
                        </div>

                        <div className="plan-selected-row">
                          <span>Custom thumbnails</span>
                          <b>{thumbnailsCount * quantity} / month</b>
                        </div>

                      </>

                    )}

                  </div>

                  <div className="plan-pricing-details">

                    <h3>Price Breakdown</h3>

                    <div className="plan-selected-row">

                      <span>Base price per video</span>

                      <b>{money(unitPrice)}</b>

                    </div>

                    {selectedVolume && (

                      <>

                        <div className="plan-selected-row">

                          <span>Monthly videos</span>

                          <b>{quantity}</b>

                        </div>

                        <div className="plan-selected-row">

                          <span>Editing subtotal</span>

                          <b>{money(unitPrice * quantity)}</b>

                        </div>

                        {discount > 0 && (

                          <div className="plan-selected-row plan-saving-row">

                            <span>
                              Volume discount ({Math.round(discount * 100)}%)
                            </span>

                            <b>
                              -{money(unitPrice * quantity * discount)}
                            </b>

                          </div>

                        )}

                        <div className="plan-selected-row">

                          <span>Monthly editing price</span>

                          <b>{money(editingTotal)}</b>

                        </div>

                      </>

                    )}

                    {step === 6 && (

                      <>

                        <div className="plan-selected-row">

                          <span>Short-form content</span>

                          <b>{money(shorts * shortAddonPrice)}</b>

                        </div>

                        <div className="plan-selected-row">

                          <span>Custom thumbnails</span>

                          <b>
                            {money(
                              thumbnailsCount *
                              quantity *
                              thumbnailAddonPrice
                            )}
                          </b>

                        </div>

                        <div className="plan-selected-row">

                          <span>Total add-ons</span>

                          <b>{money(addOnTotal)}</b>

                        </div>

                      </>

                    )}

                  </div>

                </div>

                {/* FIXED LIVE TOTAL */}

                <div
                  className="plan-pricing-total"
                  aria-live="polite"
                >

                  <span>
                    {step === 6
                      ? 'Estimated monthly total'
                      : step === 5
                        ? 'Estimated monthly editing price'
                        : 'Estimated base price per video'}
                  </span>

                  <strong>

                    {money(
                      step === 6
                        ? total
                        : step === 5
                          ? editingTotal
                          : unitPrice
                    )}

                  </strong>

                  <small>
                    {step >= 5
                      ? `${quantity} videos per month`
                      : 'Based on your current selections'}
                  </small>

                  {step >= 5 && discount > 0 && (

                    <div className="plan-pricing-savings">

                      ✓ You save {
                        money(unitPrice * quantity * discount)
                      }

                    </div>

                  )}

                </div>

              </aside>

            </div>

          </>

        ) : (
          <div className="plan-result">
            <span className="plan-kicker">✦ YOUR PERSONAL PLAN</span>

            <h1>
              Your Custom Plan is <em>Ready!</em>
            </h1>

            <p>
              Here’s an estimate based on the options you selected.
            </p>

            <div className="plan-breakdown">
              <div>
                <span>Base editing price per video</span>
                <b>{money(unitPrice)}</b>
              </div>

              <div>
                <span>Monthly video quantity</span>
                <b>{quantity} videos</b>
              </div>

              <div>
                <span>Editing total after volume discount</span>
                <b>{money(editingTotal)}</b>
              </div>

              <div>
                <span>Short-form add-ons ({shorts})</span>
                <b>{money(shorts * shortAddonPrice)}</b>
              </div>

              <div>
                <span>
                  Thumbnail add-ons ({thumbnailsCount * quantity})
                </span>
                <b>{money(thumbnailsCount * quantity * thumbnailAddonPrice)}</b>
              </div>

              <div className="plan-total">
                <span>Estimated monthly total</span>
                <strong>{money(total)}</strong>
              </div>
            </div>

            <div className="plan-selections">
              <h3>Your Selections</h3>

              <p><b>Creator stage:</b> {selectedStage?.[0]}</p>
              <p><b>Content type:</b> {selectedType?.[0]}</p>
              <p><b>Video length:</b> {selectedLength?.[0]}</p>
              <p><b>Raw footage:</b> {selectedRaw?.[0]}</p>
              <p><b>Editing style:</b> {selectedStyle?.[0]}</p>
              <p><b>Monthly volume:</b> {quantity} videos</p>
            </div>

            <p className="plan-disclaimer">
              This is an estimated plan based on the calculator's sample
              pricing. Final pricing can be confirmed after discussing
              your project.
            </p>

            <div className="plan-bottom">
              <button
                type="button"
                className="btn btn-line"
                onClick={back}
              >
                ← Edit Plan
              </button>

              <button
                type="button"
                className="btn btn-fill"
                onClick={() => {

  onBookCall({

    package_name: 'Custom Plan',

    package_price: Number(total.toFixed(2)),

    quantity: quantity,

    calculator_details: {

      source: 'custom-plan',

      creator_stage: selectedStage?.[0] || '',

      content_type: selectedType?.[0] || '',

      video_length: selectedLength?.[0] || '',

      raw_footage: selectedRaw?.[0] || '',

      editing_style: selectedStyle?.[0] || '',

      monthly_volume: quantity,

      short_videos: shorts,

      thumbnails_per_video: thumbnailsCount,

      thumbnails: thumbnailsCount * quantity,

      unit_price: unitPrice,

      editing_total: editingTotal,

      discount: discount,

      short_addon_price: shortAddonPrice,

      thumbnail_addon_price: thumbnailAddonPrice,

      short_addon_total:
        shorts * shortAddonPrice,

      thumbnail_addon_total:
        thumbnailsCount *
        quantity *
        thumbnailAddonPrice,

      addon_total: addOnTotal,

      total_price: total,

      base_currency: 'INR',

      display_currency: currency,

      conversion_rate: conversionRate,

      displayed_total: total * conversionRate,

      all_selections: {

        stage: selectedStage,

        type: selectedType,

        length: selectedLength,

        raw: selectedRaw,

        style: selectedStyle,

        volume: selectedVolume,

        shorts: shorts,

        thumbnails: thumbnailsCount * quantity

      }

    }

  })

  onClose()

}}
              >
                Book a Call →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const defaultHeaderSettings = {
  light_logo: '/images/Primedit-Final-01.png',
  dark_logo: '/images/Primedit-Final-05.png',
  button_text: 'Book a Call →',
  button_redirect: 'booking',
  button_visible: true,

  menus: [
    { id: 'work', label: 'Work', url: '/work', visible: true },
    { id: 'thumbs', label: 'Thumbnails', url: '/#thumbs', visible: true },
    { id: 'niches', label: 'Niches', url: '/#niches', visible: true },
    { id: 'services', label: 'What we do', url: '/#services', visible: true },
    { id: 'pricing', label: 'Pricing', url: '/#pricing', visible: true },
    { id: 'about', label: 'About', url: '/about', visible: true },
  ],
}

function resolveHeaderLogo(value) {
  if (!value) return ''

  return value.startsWith('/uploads/')
    ? assetUrl(value)
    : value
}


/* =========================
   HEADER
========================= */

function Header({ theme, toggleTheme, navigate, openBooking }) {

  const [headerSettings, setHeaderSettings] =
    useState(defaultHeaderSettings)

  useEffect(() => {

    let mounted = true

    async function loadHeaderSettings() {

      try {

        const response = await fetch(
          `${API}/api/public/site-content/header_settings`,
          { cache: 'no-store' }
        )

        if (!response.ok) return

        const result = await response.json()

        const data = parseJsonField(result.data, {})

        if (
          mounted &&
          data &&
          typeof data === 'object' &&
          !Array.isArray(data)
        ) {
          setHeaderSettings({
            ...defaultHeaderSettings,
            ...data,
            menus: Array.isArray(data.menus)
              ? data.menus
              : defaultHeaderSettings.menus,
          })
        }

      } catch (error) {
        console.error('Header settings:', error)
      }

    }

    loadHeaderSettings()

    window.addEventListener(
      'focus',
      loadHeaderSettings
    )

    return () => {
      mounted = false

      window.removeEventListener(
        'focus',
        loadHeaderSettings
      )
    }

  }, [])

  function handleHeaderLink(url) {

    if (url === 'booking') {
      openBooking()
      return
    }

    if (typeof url !== 'string') return

    if (/^https?:\/\//i.test(url)) {
      window.open(
        url,
        '_blank',
        'noopener,noreferrer'
      )
      return
    }

    if (/^\/(?!\/|\\)[^\s\\]*$/.test(url)) {
      navigate(url)
    }

  }
  const [activeNav, setActiveNav] = useState(() => {
    if (window.location.pathname === '/work') return 'work'
    if (window.location.pathname === '/about') return 'about'
    return ''
  })
 
  const [showScrollTop, setShowScrollTop] = useState(false)

useEffect(() => {
  const handleScroll = () => {
    setShowScrollTop(window.scrollY > 300)
  }

  handleScroll()

  window.addEventListener('scroll', handleScroll)

  return () => {
    window.removeEventListener('scroll', handleScroll)
  }
}, [])

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  })
}
  function goToSection(section) {
    navigate('/')

    setTimeout(() => {
      document.getElementById(section)?.scrollIntoView({
        behavior: 'smooth',
      })
    }, 100)
  }

  return (
    <div className="wrap fixed-header">
      <header className="header">
        <a
          className="brand"
          href="/"
          onClick={(event) => {
            event.preventDefault()
            navigate('/')
          }}
        >
          <img
            src={resolveHeaderLogo(
              theme === 'light'
                ? headerSettings.light_logo
                : headerSettings.dark_logo
            )}
            alt="Primedit Productions"
            className="header-brand-logo"
          />
        </a>

        <nav className="glass-navbar">

          {headerSettings.menus
            .filter(item => item.visible !== false)
            .map(item => (

              <a
                key={item.id}
                href={
                  /^https?:\/\//i.test(item.url) ||
                  /^\/(?!\/|\\)[^\s\\]*$/.test(item.url)
                    ? item.url
                    : '#'
                }
                className={
                  activeNav === item.id
                    ? 'active'
                    : ''
                }
                onClick={event => {

                  event.preventDefault()

                  setActiveNav(item.id)

                  handleHeaderLink(item.url)

                }}
              >
                {item.label}
              </a>

            ))}

        </nav>
        <div className="header-actions">
          {showScrollTop && createPortal(
  <button
    type="button"
    className={`scroll-top-btn ${theme}`}
    onClick={scrollToTop}
    title="Back to Top"
    aria-label="Scroll to Top"
  >
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 19V5" />
      <path d="m5 12 7-7 7 7" />
    </svg>
  </button>,
  document.body
)}
        <button
  type="button"
  className="nav-theme-btn"
  onClick={toggleTheme}
  title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
  aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
>
  <svg
    width="21"
    height="21"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {theme === 'dark' ? (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2 M12 20v2 M2 12h2 M20 12h2" />
        <path d="m4.93 4.93 1.42 1.42" />
        <path d="m17.65 17.65 1.42 1.42" />
        <path d="m6.35 17.65-1.42 1.42" />
        <path d="m19.07 4.93-1.42 1.42" />
      </>
    ) : (
      <path d="M20.9 13.35A9 9 0 0 1 10.65 3.1 9 9 0 1 0 20.9 13.35Z" />
    )}
  </svg>
</button>

          {headerSettings.button_visible !== false && (

            <button
              type="button"
              className="btn-ghost"
              onClick={() =>
                handleHeaderLink(
                  headerSettings.button_redirect
                )
              }
            >
              {headerSettings.button_text}
            </button>

          )}
        </div>
      </header>
    </div>
  )
}

function PortfolioVideo({ project }) {

  const videoRef = useRef(null)
  /* VIDEO PERFORMANCE OPTIMIZATION */

useEffect(() => {
  const video = videoRef.current

  if (!video) return

  let shouldResume = true

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (
        document.fullscreenElement?.contains(video)
      ) return

      if (!entry.isIntersecting) {
        if (!video.paused) {
          shouldResume = true
        }

        video.pause()

      } else if (shouldResume) {

        shouldResume = false

        video.play().catch(() => {})
      }
    },
    {
      threshold: 0.15,
    }
  )

  observer.observe(video)

  return () => {
    observer.disconnect()
  }
}, [project.media_url])

  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(true)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)


  // PLAY / PAUSE

  async function togglePlay(e) {

    e.stopPropagation()

    const video = videoRef.current

    if (!video) return

    if (video.paused) {

      try {
        await video.play()
      } catch (error) {
        console.error('Video play error:', error)
      }

    } else {

      video.pause()

    }

  }


  // MUTE / UNMUTE

  function toggleMute(e) {

    e.stopPropagation()

    const video = videoRef.current

    if (!video) return

    const nextMuted = !video.muted

    // Mute all other portfolio videos

    document
      .querySelectorAll('.work-tile video')
      .forEach((otherVideo) => {

        if (otherVideo !== video) {
          otherVideo.muted = true
        }

      })

    video.muted = nextMuted
    video.volume = 1

    setIsMuted(nextMuted)

  }

  // VIDEO TIME FORMAT

function formatTime(seconds) {

  if (!Number.isFinite(seconds)) return '0:00'

  const minutes = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)

  return `${minutes}:${String(secs).padStart(2, '0')}`

}


// VIDEO TIMELINE SEEK

function handleSeek(e) {

  const video = videoRef.current

  if (!video || !Number.isFinite(video.duration)) return

  const time = Number(e.target.value)

  video.currentTime = time

  setCurrentTime(time)

}

  // FULLSCREEN VIDEO

async function toggleFullscreen(e) {
  e.stopPropagation()

  const video = videoRef.current

  if (!video) return

  const card = video.closest('.work-tile')

  try {

    if (document.fullscreenElement) {

      await document.exitFullscreen()

    } else if (card?.requestFullscreen) {

      await card.requestFullscreen()

    } else if (video.webkitEnterFullscreen) {

      video.webkitEnterFullscreen()

    }

  } catch (error) {

    console.error('Fullscreen error:', error)

  }
}


  return (

    <>

    <video
  ref={videoRef}
  className="tile-media"
  src={project.media_url}
  poster={project.thumbnail_url || undefined}

  muted={isMuted}
  playsInline
  loop
  preload="metadata"

  disablePictureInPicture
  disableRemotePlayback

  onContextMenu={(e) => e.preventDefault()}

  onPlay={() => setIsPlaying(true)}
  onPause={() => setIsPlaying(false)}
  onEnded={() => setIsPlaying(false)}

  onVolumeChange={(e) => {
    setIsMuted(e.currentTarget.muted)
  }}

  onLoadedMetadata={(e) => {
    setDuration(
      Number.isFinite(e.currentTarget.duration)
        ? e.currentTarget.duration
        : 0
    )
  }}

  onDurationChange={(e) => {
    setDuration(
      Number.isFinite(e.currentTarget.duration)
        ? e.currentTarget.duration
        : 0
    )
  }}

  onTimeUpdate={(e) => {
    setCurrentTime(e.currentTarget.currentTime)
  }}
/>


      <div className="tile-controls">

        {/* MUTE / UNMUTE BUTTON */}

        <button
          type="button"
          className="tile-control-btn"
          onClick={toggleMute}
          title={isMuted ? 'Unmute' : 'Mute'}
          aria-label={isMuted ? 'Unmute video' : 'Mute video'}
        >

          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >

            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />

            {isMuted ? (

              <>
                <line x1="16" y1="9" x2="22" y2="15" />
                <line x1="22" y1="9" x2="16" y2="15" />
              </>

            ) : (

              <>
                <path d="M15 9a4 4 0 0 1 0 6" />
                <path d="M18 5a10 10 0 0 1 0 14" />
              </>

            )}

          </svg>

        </button>


        {/* PLAY / PAUSE BUTTON */}

        <button
          type="button"
          className="tile-control-btn"
          onClick={togglePlay}
          title={isPlaying ? 'Pause' : 'Play'}
          aria-label={isPlaying ? 'Pause video' : 'Play video'}
        >

          {isPlaying ? (

            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>

          ) : (

            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <polygon points="8 5 20 12 8 19 8 5" />
            </svg>

          )}

        </button>

        {/* FULLSCREEN BUTTON */}

<button
  type="button"
  className="tile-control-btn"
  onClick={toggleFullscreen}
  title="Fullscreen"
  aria-label="Toggle fullscreen"
>
  <svg
    width="19"
    height="19"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M8 3H5a2 2 0 0 0-2 2v3" />
    <path d="M16 3h3a2 2 0 0 1 2 2v3" />
    <path d="M21 16v3a2 2 0 0 1-2 2h-3" />
    <path d="M3 16v3a2 2 0 0 0 2 2h3" />
  </svg>
</button>

      </div>

      {/* VIDEO PLAYBACK TIMELINE */}

<div
  className="tile-timeline"
  onClick={(e) => e.stopPropagation()}
>

  <input
    type="range"
    className="tile-progress"
    min="0"
    max={duration || 0}
    step="0.01"
    value={Math.min(currentTime, duration || 0)}
    onChange={handleSeek}
    disabled={!duration}
    aria-label="Video playback position"

    style={{
      '--progress': `${
        duration ? (currentTime / duration) * 100 : 0
      }%`
    }}
  />

  <div className="tile-time">

    <span>{formatTime(currentTime)}</span>

    <span>{formatTime(duration)}</span>

  </div>

</div>

    </>

  )

}

/* =========================
   WORK PAGE
========================= */

function WorkPage({
  projects = [],
  projectCategories = {},
  navigate,
  openBooking,
  theme,
  toggleTheme,
}) {
    const [format, setFormat] = useState(() => {
    const params = new URLSearchParams(
      window.location.search
    )

    return params.get('format') === 'short'
      ? 'short'
      : 'long'
  })
  const [niche, setNiche] = useState('All')

  const categories = buildCategories(
    projectCategories,
    projects,
    format
  )

  const visibleProjects = projects.filter(
    (project) =>
      project.format === format &&
      (niche === 'All' || project.niche === niche)
  )

  return (
    <div className="site-shell page-shell" data-theme={theme}>
      <div className="ambient-glow" />

      <Header
        theme={theme}
        toggleTheme={toggleTheme}
        navigate={navigate}
        openBooking={openBooking}
      />

      <main className="wrap inner-page">
        <div className="eyebrow">OUR PORTFOLIO</div>

        <h1 className="display-heading">
          SELECTED <em>WORK.</em>
        </h1>

        <p className="section-sub">
          Explore our long-form and short-form video editing work.
        </p>

        <div className="segmented centered">
          {['long', 'short'].map((item) => (
            <button
              type="button"
              key={item}
              className={format === item ? 'active' : ''}
              onClick={() => {
                setFormat(item)
                setNiche('All')
              }}
            >
              {item === 'long' ? 'Long-form' : 'Short-form'}
            </button>
          ))}
        </div>

        <div className="chips centered">
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              className={niche === item ? 'active' : ''}
              onClick={() => setNiche(item)}
            >
              {item}
            </button>
          ))}
        </div>

       
<div className={`work-grid ${format}`}>
  {visibleProjects.map((project, index) => (
    <article
      className="work-tile"
      key={`${project.title}-${index}`}
    >
      <span className="tile-niche">
        {project.niche}
      </span>

      {project.media_url && project.media_type === 'video' ? (
        <PortfolioVideo project={project} />
      ) : project.thumbnail_url || project.media_url ? (
        <img
          className="tile-media"
          src={project.thumbnail_url || project.media_url}
          alt={project.title}
        />
      ) : (
        <div className="tile-icon">
          {project.icon}
        </div>
      )}

      <span className="tile-title">
        {project.title}
      </span>
    </article>
  ))}
</div>


        {visibleProjects.length === 0 && (
          <p className="section-sub">
            No projects found in this category yet.
          </p>
        )}

        <div className="callout">
          <h3>Have a project in mind?</h3>

          <button
            type="button"
            className="btn btn-fill"
            onClick={openBooking}
          >
            Let's Talk →
          </button>
        </div>

        <button
          type="button"
          className="btn btn-line page-back"
          onClick={() => navigate('/')}
        >
          ← Back to Home
        </button>
      </main>
    </div>
  )
}

/* =========================
   ABOUT PAGE
========================= */

function AboutPage({
  milestones = [],
  navigate,
  openBooking,
  theme,
  toggleTheme,
}) {

  const timelineRef = useRef(null)

useEffect(() => {

  const timeline = timelineRef.current

  if (!timeline) return

  let frame = null

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches

  function animateTimeline() {

    const rect = timeline.getBoundingClientRect()

    const trigger = window.innerHeight * 0.65

    const distance = trigger - rect.top

    const fill = Math.max(
      0,
      Math.min(rect.height, distance)
    )

    timeline.style.setProperty(
      '--timeline-fill',
      `${reducedMotion ? rect.height : fill}px`
    )

    const milestones = timeline.querySelectorAll(
      '.about-milestone'
    )

    milestones.forEach((milestone) => {

      const itemRect =
        milestone.getBoundingClientRect()

      const center =
        itemRect.top + itemRect.height / 2

      milestone.classList.toggle(
        'is-active',
        reducedMotion || center <= trigger
      )

    })

  }

  function handleScroll() {

    if (frame !== null) return

    frame = requestAnimationFrame(() => {

      animateTimeline()

      frame = null

    })

  }

  timeline.classList.add('timeline-animated')

  animateTimeline()

  window.addEventListener(
    'scroll',
    handleScroll,
    { passive: true }
  )

  window.addEventListener(
    'resize',
    handleScroll
  )

  const observer = new ResizeObserver(handleScroll)

  observer.observe(timeline)

  return () => {

    window.removeEventListener(
      'scroll',
      handleScroll
    )

    window.removeEventListener(
      'resize',
      handleScroll
    )

    observer.disconnect()

    if (frame !== null) {
      cancelAnimationFrame(frame)
    }

    timeline.classList.remove('timeline-animated')

    timeline.style.removeProperty('--timeline-fill')

    timeline.querySelectorAll('.about-milestone')
      .forEach(item => item.classList.remove('is-active'))

  }

}, [milestones])

  return (
    <div className="site-shell page-shell" data-theme={theme}>
      <div className="ambient-glow" />

      <Header
        theme={theme}
        toggleTheme={toggleTheme}
        navigate={navigate}
        openBooking={openBooking}
      />

      <main className="wrap inner-page about-page">
        <div className="eyebrow">OUR STORY</div>

        <h1 className="display-heading">
          THE STORY OF <em>PRIME PRODUCTIONS.</em>
        </h1>

        <p className="section-sub">
          A creative journey built around storytelling, editing
          and making every frame matter.
        </p>

        <div
          className="about-timeline"
          ref={timelineRef}
        >
          {milestones.map((item, index) => (
            <article
              className={`about-milestone ${
                index % 2 ? 'right' : 'left'
              }`}
              key={item.title}
            >
              <span className="milestone-number">
                0{index + 1}
              </span>

              <div className="milestone-card">
                <span className="milestone-label">
                  MILESTONE {index + 1}
                </span>

                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="callout">
          <h3>Let's create something that matters.</h3>

          <button
            type="button"
            className="btn btn-fill"
            onClick={openBooking}
          >
            Book a Call →
          </button>
        </div>

        <button
          type="button"
          className="btn btn-line page-back"
          onClick={() => navigate('/')}
        >
          ← Back to Home
        </button>
      </main>
    </div>
  )
}

/* =========================
   PRICING SECTION
========================= */

function PricingSection({
  plans: savedPlans = [],
  openCalculator,
  openBooking,
  currencyData,
}) 
{
  const currency = currencyData?.currency || 'INR'
  const conversionRate = Number(currencyData?.rates?.[currency]) || 1

  const fallbackPlans = [
    {
      name: 'Per Video',
      description: 'Pay as you go, one video at a time.',
      features: ['One edited video', 'Revisions included', 'Delivery timeline discussed', 'Short-form or long-form'],
      button: 'Get Started',
      style: 'standard',
    },
    {
      name: 'Pro Plan',
      description: 'For creators and brands posting regularly.',
      features: ['Monthly video package', 'Priority delivery', 'Thumbnails can be included', 'Dedicated editing workflow'],
      button: 'Choose Pro',
      style: 'hot',
    },
    {
      name: 'Talented 1% Plan',
      description: 'For teams that want the best of everything.',
      features: ['Everything in Pro', 'Priority support', 'Content planning discussion', 'Shoots in India can be discussed'],
      button: 'Choose Talented 1%',
      style: 'top',
    },
  ]

  const plans = savedPlans.length ? savedPlans : fallbackPlans

  return (
    <section className="wrap section pricing-section" id="pricing">
      <div className="eyebrow">PRICING</div>

      <h2 className="display-heading">
        SIMPLE PLANS. <em>BIG IMPACT.</em>
      </h2>

      <p className="section-sub">
        Choose a plan that works for your content and goals.
      </p>

      <div className="pricing-grid">
        {plans.map((plan) => (
          <article
            className={`pricing-card ${plan.style}`}
            key={plan.name}
          >
            {plan.style === 'hot' && (
              <span className="pricing-badge">MOST POPULAR</span>
            )}

            {plan.style === 'top' && (
              <span className="pricing-badge">TOP 1%</span>
            )}

            <h3>{plan.name}</h3>
            <p>{plan.description}</p>

            <div className="pricing-amount">
              <strong>
                {plan.price_inr !== undefined &&
                plan.price_inr !== null &&
                plan.price_inr !== ''
                  ? formatMoney(
                      Number(plan.price_inr) * conversionRate,
                      currency
                    )
                  : 'Custom'}
              </strong>
              <span>
                {plan.price_inr !== undefined &&
                plan.price_inr !== null &&
                plan.price_inr !== ''
                  ? `${currency} · Per plan`
                  : 'Custom Quote'}
              </span>
            </div>

            <ul>
              {plan.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>

            <button
              type="button"
              className={`btn ${
                plan.style === 'hot' ? 'btn-fill' : 'btn-line'
              }`}
              onClick={() =>
                plan.style === 'standard'
                  ? openCalculator()
                  : openBooking()
              }
            >
              {plan.button} →
            </button>
          </article>
        ))}
      </div>

      <div className="callout">
        <h3>Need something different?</h3>

        <button
          type="button"
          className="btn btn-fill"
          onClick={openCalculator}
        >
          Get Custom Plan →
        </button>
      </div>
    </section>
  )
}

/* =========================
   TESTIMONIALS SECTION
========================= */

function TestimonialsSection({ testimonials = [] }) {

  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isFocused, setIsFocused] = useState(false)

  const total = testimonials.length
  const currentIndex = total ? activeIndex % total : 0

  const currentTestimonial = testimonials[currentIndex]

  const upcomingTestimonials = Array.from(
    { length: Math.min(3, Math.max(0, total - 1)) },
    (_, index) => {
      const nextIndex = (currentIndex + index + 1) % total

      return {
        item: testimonials[nextIndex],
        index: nextIndex
      }
    }
  )


  // AUTO CHANGE EVERY 6 SECONDS

  useEffect(() => {

    if (total <= 1 || isPaused || isFocused) return

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return

    const timer = setInterval(() => {

      setActiveIndex(prev => (prev + 1) % total)

    }, 6000)

    return () => clearInterval(timer)

  }, [total, isPaused, isFocused, currentIndex])


  // PREVIOUS CLIENT

  const previousTestimonial = () => {

    if (!total) return

    setActiveIndex(
      (currentIndex - 1 + total) % total
    )

  }


  // NEXT CLIENT

  const nextTestimonial = () => {

    if (!total) return

    setActiveIndex(
      (currentIndex + 1) % total
    )

  }


  // CLIENT INITIALS

  const getInitials = (name) => {

    return String(name || 'Client')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase() || 'C'

  }


  // CLIENT RATING

  const rating = Math.max(
    1,
    Math.min(
      5,
      Math.round(Number(currentTestimonial?.rating) || 5)
    )
  )


  return (

    <section className="wrap section testimonials-section">

      <div className="eyebrow">
        TESTIMONIALS
      </div>

      <h2 className="display-heading">
        BUILT ON <em>CREATIVE TRUST.</em>
      </h2>

      <p className="section-sub">
        What clients say about working with Prime Productions.
      </p>


      {total > 0 ? (

        <div
          className="featured-testimonial-wrapper"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsFocused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setIsFocused(false)
            }
          }}
        >

          <div
            className={`featured-testimonial-layout ${
              total === 1 ? 'single-testimonial' : ''
            }`}
          >


            {/* LEFT MAIN TESTIMONIAL */}

            <article
              key={currentIndex}
              className="featured-testimonial-card testimonial-spotlight"
              onPointerMove={(event) => {
                if (event.pointerType === 'touch') return

                const card = event.currentTarget
                const rect = card.getBoundingClientRect()

                card.style.setProperty(
                  '--spotlight-x',
                  `${event.clientX - rect.left}px`
                )

                card.style.setProperty(
                  '--spotlight-y',
                  `${event.clientY - rect.top}px`
                )
              }}
            >

              <span
                className="featured-background-quote"
                aria-hidden="true"
              >
                ”
              </span>


              <div className="featured-testimonial-top">

                <span className="featured-testimonial-label">
                  CLIENT EXPERIENCE
                </span>

                <div
                  className="featured-testimonial-stars"
                  aria-label={`${rating} out of 5 stars`}
                >

                  {'★'.repeat(rating)}

                  <span className="featured-empty-stars">
                    {'★'.repeat(5 - rating)}
                  </span>

                </div>

              </div>


              {/* CLIENT REVIEW */}

              <div
                className="featured-testimonial-review"
                key={`review-${currentIndex}`}
              >

                “{currentTestimonial.message}”

              </div>


              {/* CLIENT INFORMATION */}

              <div className="featured-testimonial-bottom">

                <div
                  className="featured-client-profile"
                  key={`client-${currentIndex}`}
                >

                  <div className="featured-client-avatar">

                    {getInitials(
                      currentTestimonial.client_name
                    )}

                  </div>

                  <div className="featured-client-info">

                    <h3>
                      {currentTestimonial.client_name}
                    </h3>

                    {currentTestimonial.client_role && (

                      <span>
                        {currentTestimonial.client_role}
                      </span>

                    )}

                  </div>

                </div>


                {/* CLIENT COUNTER */}

                <div className="featured-testimonial-timer">

                  <span className="featured-testimonial-counter">

                    {String(currentIndex + 1).padStart(2, '0')}

                    {' / '}

                    {String(total).padStart(2, '0')}

                  </span>

                  {total > 1 && (

                    <div className="featured-timer-track">

                      <div
                        key={`${currentIndex}-${isPaused}-${isFocused}`}
                        className="featured-timer-progress"
                        style={{
                          animationPlayState:
                            isPaused || isFocused
                              ? 'paused'
                              : 'running'
                        }}
                      />

                    </div>

                  )}

                </div>

              </div>

            </article>


            {/* RIGHT SIDE CLIENT BUTTONS */}

            {total > 1 && (

              <div className="featured-client-list">

                {upcomingTestimonials.map(({ item, index }) => (

                  <button
                    type="button"
                    className="featured-client-button"
                    key={item.id || index}
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Read testimonial from ${item.client_name}`}
                  >

                    <div className="featured-side-avatar">

                      {getInitials(item.client_name)}

                    </div>

                    <div className="featured-side-info">

                      <h4>{item.client_name}</h4>

                      {item.client_role && (
                        <span>{item.client_role}</span>
                      )}

                    </div>

                    <svg
                      className="featured-client-arrow"
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >

                      <path
                        d="M9 18L15 12L9 6"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                    </svg>

                  </button>

                ))}

              </div>

            )}

          </div>


          {/* BOTTOM NAVIGATION */}

          {total > 1 && (

            <div className="featured-testimonial-controls">


              <button
                type="button"
                className="featured-nav-button"
                onClick={previousTestimonial}
                aria-label="Previous testimonial"
              >

                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                >

                  <path
                    d="M15 18L9 12L15 6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                </svg>

              </button>


              {/* PAGINATION DOTS */}

              <div className="featured-testimonial-dots">

                {testimonials.map((item, index) => (

                  <button
                    type="button"
                    key={item.id || index}
                    className={
                      currentIndex === index ? 'active' : ''
                    }
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Show testimonial ${index + 1}`}
                    aria-current={
                      currentIndex === index ? 'true' : undefined
                    }
                  />

                ))}

              </div>


              <button
                type="button"
                className="featured-nav-button"
                onClick={nextTestimonial}
                aria-label="Next testimonial"
              >

                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                >

                  <path
                    d="M9 18L15 12L9 6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                </svg>

              </button>

            </div>

          )}

        </div>

      ) : (

        <div className="testimonial-placeholder">

          <span className="testimonial-quote">“</span>

          <h3>Good work speaks through the results.</h3>

          <p>Client testimonials coming soon.</p>

        </div>

      )}

    </section>

  )

}

function HeroUniverse() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const hero = canvas.parentElement
    const ctx = canvas.getContext('2d')

    if (!ctx) return

    let width = 0
    let height = 0
    let particles = []
    let animationFrame

    const mouse = {
      x: -9999,
      y: -9999
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    )

    function resize() {
      width = hero.clientWidth
      height = hero.clientHeight

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        1.25
      )

      canvas.width = width * dpr
      canvas.height = height * dpr

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      particles = []

      const count = Math.min(
        650,
        Math.floor((width * height) / 850)
      )

      for (let i = 0; i < count; i++) {
        const x = Math.random() * width
        const y = Math.random() * height
        const depth = Math.random()

        particles.push({
          ox: x,
          oy: y,
          x,
          y,
          radius: 0.35 + Math.pow(depth, 3) * 0.95,
          opacity: 0.15 + Math.random() * 0.38,
          phase: Math.random() * Math.PI * 2,
          depth
        })
      }
    }

    function handleMouseMove(event) {
      const rect = hero.getBoundingClientRect()

      mouse.x = event.clientX - rect.left
      mouse.y = event.clientY - rect.top
    }

    function handleMouseLeave() {
      mouse.x = -9999
      mouse.y = -9999
    }

    let lastFrame = 0

function animate(time) {
  const rect = hero.getBoundingClientRect()

  if (
    document.hidden ||
    rect.bottom <= 0 ||
    rect.top >= window.innerHeight ||
    time - lastFrame < 1000 / 30
  ) {
    animationFrame = requestAnimationFrame(animate)
    return
  }

  lastFrame = time

  ctx.clearRect(0, 0, width, height)

      const isLight =
        hero.closest('.site-shell')
          ?.dataset.theme === 'light'

      for (const particle of particles) {
        if (!reducedMotion.matches) {
          const dx = particle.ox - mouse.x
          const dy = particle.oy - mouse.y

          const distance = Math.hypot(dx, dy)
          const range = 110

          let targetX = particle.ox
          let targetY = particle.oy

          if (distance < range && distance > 0.01) {
            const force =
              Math.pow(1 - distance / range, 1.4) * 38

            targetX += (dx / distance) * force
            targetY += (dy / distance) * force
          }

          particle.x +=
            (targetX - particle.x) * 0.085

          particle.y +=
            (targetY - particle.y) * 0.085
        }

        const opacity =
          particle.opacity *
          (
            reducedMotion.matches
              ? 1
              : 0.95 +
                0.05 *
                Math.sin(
                  time * 0.0004 + particle.phase
                )
          )

        if (isLight) {
          ctx.fillStyle =
            `rgba(126, 34, 206, ${opacity * 0.7})`
        } else {
          ctx.fillStyle =
            particle.depth > 0.72
              ? `rgba(245, 232, 255, ${opacity})`
              : `rgba(195, 149, 240, ${opacity})`
        }

        ctx.beginPath()

        ctx.arc(
          particle.x,
          particle.y,
          particle.radius,
          0,
          Math.PI * 2
        )

        ctx.fill()
      }

      animationFrame = requestAnimationFrame(animate)
    }

    const resizeObserver = new ResizeObserver(resize)

    resizeObserver.observe(hero)

    hero.addEventListener(
      'pointermove',
      handleMouseMove
    )

    hero.addEventListener(
      'pointerleave',
      handleMouseLeave
    )

    resize()

    animationFrame = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animationFrame)

      resizeObserver.disconnect()

      hero.removeEventListener(
        'pointermove',
        handleMouseMove
      )

      hero.removeEventListener(
        'pointerleave',
        handleMouseLeave
      )
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="hero-universe-canvas"
      aria-hidden="true"
    />
  )
}

const defaultWhySettings = {
  type: 'settings',
  label: 'WHY WORK WITH US',
  heading: 'Why Choose',
  highlight: 'Prime Productions?',
  description: "We're not just editors – we're your creative partners",
  visible: true,
}

const defaultWhyCards = [
  {
    id: 'why-1',
    title: 'Lightning Fast',
    description: '24–48 hour turnaround on most projects',
    icon: 'zap',
    visible: true,
  },
  {
    id: 'why-2',
    title: 'Quality Guaranteed',
    description: "Unlimited revisions until you're satisfied",
    icon: 'shield',
    visible: true,
  },
  {
    id: 'why-3',
    title: '24/7 Support',
    description: 'Always available to answer your questions',
    icon: 'clock',
    visible: true,
  },
  {
    id: 'why-4',
    title: 'Direct Communication',
    description: 'Chat directly with your editor',
    icon: 'message',
    visible: true,
  },
]

function WhyCardIcon({ type }) {

  switch (type) {

    case 'zap':
      return (
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      )

    case 'shield':
      return (
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
      )

    case 'clock':
      return (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l4 2" />
        </>
      )

    case 'message':
      return (
        <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.8-.9L3 21l1.9-5.7a9 9 0 0 1-.9-3.8A8.5 8.5 0 0 1 12.5 3H13a8.5 8.5 0 0 1 8 8v.5z" />
      )

    case 'camera':
      return (
        <>
          <path d="M3 6H7L9 3H15L17 6H21V21H3Z" />
          <circle cx="12" cy="13" r="4" />
        </>
      )

    case 'video':
      return (
        <>
          <rect x="2" y="5" width="14" height="14" rx="2" />
          <path d="M16 10L22 6V18L16 14" />
        </>
      )

    case 'star':
      return (
        <path d="M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8Z" />
      )

    case 'check':
      return (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M7 12L10 15L17 8" />
        </>
      )

    case 'headphones':
      return (
        <>
          <path d="M3 14V11A9 9 0 0 1 21 11V14" />
          <rect x="3" y="12" width="5" height="8" rx="2" />
          <rect x="16" y="12" width="5" height="8" rx="2" />
        </>
      )

    case 'target':
      return (
        <>
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="6" />
          <circle cx="12" cy="12" r="2" />
        </>
      )

    default:
      return null

  }

}


function WhyChooseSection() {
  const [selected, setSelected] = useState(0)
  const [hovered, setHovered] = useState(null)

  const sectionRef = useRef(null)
  const canvasRef = useRef(null)

  const [whySettings, setWhySettings] =
    useState(defaultWhySettings)

  const [whyCards, setWhyCards] =
    useState(defaultWhyCards)

  useEffect(() => {

    let mounted = true

    async function loadWhyContent() {

      try {

        const response = await fetch(
          `${API}/api/public/site-content/why_choose_us`,
          { cache: 'no-store' }
        )

        if (!response.ok) return

        const result = await response.json()

        const data = parseJsonField(
          result.data,
          []
        )

        if (
          !mounted ||
          !Array.isArray(data)
        ) return

        if (!data.length) {
          setWhySettings(defaultWhySettings)
          setWhyCards(defaultWhyCards)
          return
        }

        const settings = data.find(
          item => item.type === 'settings'
        )

        const items = data.filter(
          item =>
            item.type !== 'settings' &&
            typeof item.title === 'string'
        )

        setWhySettings({
          ...defaultWhySettings,
          ...settings,
        })

        setWhyCards(items)
        setSelected(0)
        setHovered(null)

      } catch (error) {

        console.error(
          'Why Choose Us loading error:',
          error
        )

      }

    }

    loadWhyContent()

    window.addEventListener(
      'focus',
      loadWhyContent
    )

    return () => {

      mounted = false

      window.removeEventListener(
        'focus',
        loadWhyContent
      )

    }

  }, [])

  const cards = whyCards.filter(
    card => card.visible !== false
  )

  const active = Math.max(
    0,
    Math.min(
      hovered ?? selected,
      cards.length - 1
    )
  )

  const sectionVisible =
    whySettings.visible !== false &&
    cards.length > 0
  /* FLOATING MEDIA BACKGROUND */

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current

    if (!section || !canvas) return

    const ctx = canvas.getContext('2d')

    if (!ctx) return

    let width = 0
    let height = 0
    let particles = []
    let frame

    const mouse = {
      x: -9999,
      y: -9999
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    )

    function resize() {
      width = section.clientWidth
      height = section.clientHeight

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        1.25
      )

      canvas.width = width * dpr
      canvas.height = height * dpr

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = width < 768 ? 20 : 38

      particles = Array.from(
        { length: count },
        (_, i) => {
          const x = Math.random() * width
          const y = Math.random() * height

          return {
            x,
            y,
            ox: x,
            oy: y,
            size: 14 + Math.random() * 10,
            type: i % 19,
            phase: Math.random() * Math.PI * 2
          }
        }
      )
    }

    const iconCache = new Map()

function drawIcon(type) {

      const icons = [

        /* 01 - PLAY BUTTON */
        'M8 5L19 12L8 19Z',

        /* 02 - VIDEO CAMERA */
        'M3 5H15V19H3Z M15 9L22 5V19L15 15',

        /* 03 - FILM STRIP */
        'M3 3H21V21H3Z M7 3V21 M17 3V21 M3 8H7 M3 16H7 M17 8H21 M17 16H21',

        /* 04 - AUDIO WAVEFORM */
        'M2 10V14 M6 6V18 M10 2V22 M14 5V19 M18 8V16 M22 10V14',

        /* 05 - EDITING SCISSORS */
        'M6 6m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M6 18m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M8 8L21 21 M8 16L21 3',

        /* 06 - DSLR CAMERA */
        'M3 6H7L9 3H15L17 6H21V20H3Z M12 9a4 4 0 1 0 0 8a4 4 0 1 0 0-8 M18 9H19',

        /* 07 - CLAPPERBOARD */
        'M3 9H21V21H3Z M3 9L2 5L20 1L21 5Z M7 4L10 7 M13 3L16 6 M3 14H21',

        /* 08 - MICROPHONE */
        'M9 5a3 3 0 0 1 6 0V12a3 3 0 0 1-6 0Z M5 11V12a7 7 0 0 0 14 0V11 M12 19V22 M8 22H16',

        /* 09 - HEADPHONES */
        'M3 14V11a9 9 0 0 1 18 0V14 M3 13H7V21H3Z M17 13H21V21H17Z',

        /* 10 - FILM REEL */
        'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20 M12 5a2 2 0 1 0 0 4a2 2 0 1 0 0-4 M6 11a2 2 0 1 0 0 4a2 2 0 1 0 0-4 M18 11a2 2 0 1 0 0 4a2 2 0 1 0 0-4 M12 16a2 2 0 1 0 0 4a2 2 0 1 0 0-4',

        /* 11 - EDITING TIMELINE */
        'M2 3H22V21H2Z M2 9H22 M2 15H22 M8 9V15 M16 15V21 M13 1V23',

        /* 12 - EDITING MONITOR */
        'M2 3H22V17H2Z M12 17V22 M7 22H17 M9 7L16 10L9 13Z',

        /* 13 - THUMBNAIL / IMAGE */
        'M3 3H21V21H3Z M7 7a2 2 0 1 0 0 4a2 2 0 1 0 0-4 M3 18L10 12L14 16L18 10L21 13',

        /* 14 - CAMERA APERTURE */
        'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20 M14 2L8 12 M21 8H10 M19 19L13 9 M10 22L16 12 M3 16H14 M5 5L11 15',

        /* 15 - LIGHTNING FAST */
        'M13 2L3 14H12L11 22L21 10H12Z',

        /* 16 - QUALITY SHIELD */
        'M12 22S20 18 20 11V5L12 2L4 5V11C4 18 12 22 12 22Z M8 12L11 15L16 9',

        /* 17 - CLOCK / SUPPORT */
        'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18 M12 7V12L16 14',

        /* 18 - DIRECT COMMUNICATION */
        'M21 11.5a8.5 8.5 0 0 1-8.5 8.5a9 9 0 0 1-3.8-.9L3 21L4.9 15.3a9 9 0 0 1-.9-3.8A8.5 8.5 0 0 1 12.5 3H13a8.5 8.5 0 0 1 8 8Z',

        /* 19 - COLOR GRADING */
        'M12 3a5 5 0 1 0 0 10a5 5 0 1 0 0-10 M7 11a5 5 0 1 0 0 10a5 5 0 1 0 0-10 M17 11a5 5 0 1 0 0 10a5 5 0 1 0 0-10'

      ]

      if (!iconCache.has(type)) {
  iconCache.set(
    type,
    new Path2D(icons[type % icons.length])
  )
}

const iconPath = iconCache.get(type)

      ctx.save()

      ctx.translate(-12, -12)

      ctx.stroke(iconPath)

      ctx.restore()

    }

    let lastFrame = 0

function animate(time) {
  const rect = section.getBoundingClientRect()

  if (
    document.hidden ||
    rect.bottom <= 0 ||
    rect.top >= window.innerHeight ||
    time - lastFrame < 1000 / 30
  ) {
    frame = requestAnimationFrame(animate)
    return
  }

  lastFrame = time

  ctx.clearRect(0, 0, width, height)

      const isLight =
        section.closest('.site-shell')
          ?.dataset.theme === 'light'

      for (const p of particles) {
        let targetX = p.ox
        let targetY = p.oy

        if (!reducedMotion.matches) {
          targetX += Math.sin(
            time * 0.0004 + p.phase
          ) * 6

          targetY += Math.cos(
            time * 0.0005 + p.phase
          ) * 8

          const dx = p.ox - mouse.x
          const dy = p.oy - mouse.y

          const distance = Math.hypot(dx, dy)

          const range = 110

          if (distance < range && distance > 0.01) {
            const force =
              (1 - distance / range) * 32

            targetX += dx / distance * force
            targetY += dy / distance * force
          }
        }

        p.x += (targetX - p.x) * 0.075
        p.y += (targetY - p.y) * 0.075

        ctx.save()

        ctx.translate(p.x, p.y)

        ctx.scale(
          p.size / 24,
          p.size / 24
        )

        /* PREMIUM FLOATING MEDIA ICONS */

        const iconOpacity =
          0.32 + Math.sin(time * 0.0008 + p.phase) * 0.08

        ctx.strokeStyle = isLight
          ? `rgba(133, 37, 206, ${iconOpacity})`
          : `rgba(216, 180, 254, ${iconOpacity})`

        ctx.lineWidth = 1.6
        ctx.lineJoin = 'round'
        ctx.lineCap = 'round'

        /* Soft purple glow */

        ctx.shadowColor = isLight
          ? 'rgba(133, 37, 206, 0.15)'
          : 'rgba(168, 85, 247, 0.45)'
        ctx.shadowBlur = 5

        drawIcon(p.type)

        ctx.restore()
      }

      frame = requestAnimationFrame(animate)
    }

    function handleMove(event) {
      const rect = section.getBoundingClientRect()

      mouse.x = event.clientX - rect.left
      mouse.y = event.clientY - rect.top
    }

    function handleLeave() {
      mouse.x = -9999
      mouse.y = -9999
    }

    const observer = new ResizeObserver(resize)

    observer.observe(section)

    section.addEventListener(
      'pointermove',
      handleMove
    )

    section.addEventListener(
      'pointerleave',
      handleLeave
    )

    resize()

    frame = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(frame)

      observer.disconnect()

      section.removeEventListener(
        'pointermove',
        handleMove
      )

      section.removeEventListener(
        'pointerleave',
        handleLeave
      )
    }

  }, [sectionVisible])

  if (!sectionVisible) return null


  return (

    <section
      ref={sectionRef}
      className="why-premium-section"
      id="why-choose-us"
    >

      <canvas
        ref={canvasRef}
        className="why-media-canvas"
        aria-hidden="true"
      />

      {/* HEADING */}

      <div className="why-premium-heading">

        <div className="why-premium-label">

          <span className="why-premium-dot" />

          {whySettings.label}

        </div>

        <h2>
          {whySettings.heading}{' '}
          <span>{whySettings.highlight}</span>
        </h2>

        <p>
          {whySettings.description}
        </p>

      </div>


      {/* TIMELINE AND CARDS */}

      <div
        className={`why-premium-grid ${
          cards.length > 4
            ? 'why-multiple-rows'
            : ''
        }`}
        style={{
          '--why-columns': Math.min(cards.length, 4),
        }}
        onPointerLeave={() => setHovered(null)}
      >

        {cards.length > 1 &&
        cards.length <= 4 && (

          <div
            className="why-timeline-track"
            aria-hidden="true"
          >

            <div
              className="why-timeline-fill"
              style={{
                width: `${
                  (active / (cards.length - 1)) * 100
                }%`
              }}
            />

          </div>

        )}


        {cards.map((card, index) => (

          <button

            type="button"

            key={card.id}

            className={`
              why-premium-step
              ${active === index ? 'active' : ''}
              ${index <= active ? 'passed' : ''}
            `}

            aria-pressed={selected === index}

            onPointerEnter={() => setHovered(index)}

            onFocus={() => setHovered(index)}

            onBlur={() => setHovered(null)}

            onClick={() => setSelected(index)}

          >

            <span className="why-timeline-number">

              {String(index + 1).padStart(2, '0')}

            </span>


            <span className="why-premium-card">

              <span className="why-premium-icon">

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >

                  <WhyCardIcon type={card.icon} />

                </svg>

              </span>

              <strong>{card.title}</strong>

              <span className="why-card-description">
                {card.description}
              </span>

            </span>

          </button>

        ))}

      </div>

    </section>

  )

}


/* =========================================
   INTERACTIVE CONTACT PARTICLES
========================================= */

function ContactParticles() {

  const canvasRef = useRef(null)

  useEffect(() => {

    const canvas = canvasRef.current
    const section = canvas.parentElement
    const ctx = canvas.getContext('2d')

    if (!ctx) return

    let width = 0
    let height = 0
    let particles = []
    let frame
    let visible = true
    let lastFrame = 0

    const mouse = {
      x: -1000,
      y: -1000,
      active: false,
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    function resize() {

      width = section.clientWidth
      height = section.clientHeight

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        1.5
      )

      canvas.width = width * dpr
      canvas.height = height * dpr

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = Math.min(
        950,
        Math.floor(width * height / 1000)
      )

      particles = Array.from(
        { length: count },
        () => {

          const x = Math.random() * width
          const y = Math.random() * height

          return {
            x,
            y,
            baseX: x,
            baseY: y,
            size: Math.random() * 0.8 + 0.25,
            opacity: Math.random() * 0.45 + 0.1,
            phase: Math.random() * Math.PI * 2,
          }

        }
      )

      draw(0)

    }

    function move(event) {

      if (event.pointerType === 'touch') return

      const rect = section.getBoundingClientRect()

      mouse.x = event.clientX - rect.left
      mouse.y = event.clientY - rect.top
      mouse.active = true

    }

    function leave() {
      mouse.active = false
    }

    function draw(time) {

      ctx.clearRect(0, 0, width, height)

      particles.forEach((particle) => {

        let targetX = particle.baseX
        let targetY = particle.baseY

        if (!reducedMotion) {

          targetX += Math.sin(
            time * 0.0005 + particle.phase
          ) * 3

          targetY += Math.cos(
            time * 0.0004 + particle.phase
          ) * 3

        }

        if (mouse.active && !reducedMotion) {

          const dx = particle.baseX - mouse.x
          const dy = particle.baseY - mouse.y

          const distance = Math.hypot(dx, dy)
          const radius = 140

          if (distance < radius && distance > 0) {

            const force =
              (1 - distance / radius) * 50

            targetX += (dx / distance) * force
            targetY += (dy / distance) * force

          }

        }

        particle.x +=
          (targetX - particle.x) * 0.075

        particle.y +=
          (targetY - particle.y) * 0.075

        ctx.beginPath()

        ctx.arc(
          particle.x,
          particle.y,
          particle.size,
          0,
          Math.PI * 2
        )

        ctx.fillStyle =
          `rgba(233, 213, 255, ${particle.opacity})`

        ctx.fill()

      })

    }

    function animate(time) {

      frame = requestAnimationFrame(animate)

      if (!visible || document.hidden) return

      if (time - lastFrame < 1000 / 60) return

      lastFrame = time

      draw(time)

    }

    const resizeObserver =
      new ResizeObserver(resize)

    resizeObserver.observe(section)

    const visibilityObserver =
      new IntersectionObserver(([entry]) => {

        visible = entry.isIntersecting

        if (!visible) mouse.active = false

      })

    visibilityObserver.observe(section)

    section.addEventListener('pointermove', move)
    section.addEventListener('pointerleave', leave)
    section.addEventListener('pointercancel', leave)

    resize()

    if (!reducedMotion) {

      frame = requestAnimationFrame(animate)

    }

    return () => {

      cancelAnimationFrame(frame)

      resizeObserver.disconnect()
      visibilityObserver.disconnect()

      section.removeEventListener('pointermove', move)
      section.removeEventListener('pointerleave', leave)
      section.removeEventListener('pointercancel', leave)

    }

  }, [])

  return (

    <canvas
      ref={canvasRef}
      className="prime-contact-particles"
      aria-hidden="true"
    />

  )

}

const contactDefaults = {
  visible: true,

  heading: "Let's make your",
  second_line: 'next video',
  highlight: 'stand out.',

  description:
    'Turn your raw footage into content that connects, engages and makes an impact.',

  point_one: 'Understand your content goals',
  point_two: 'Explore your creative direction',
  point_three: 'Build your editing strategy',

  card_label: "L{contactSettings.card_label}ET'S CONNECT",
  card_heading: '{contactSettings.card_heading}',
  note: '{contactSettings.note}',

  instagram: '',
  email: '',
  whatsapp: '',
  discord: '',

  instagram_visible: true,
  email_visible: true,
  whatsapp_visible: true,
  discord_visible: true,

  instagram_title: '{contactSettings.instagram_title}',
  instagram_subtitle: '{contactSettings.instagram_subtitle}',

  email_title: '{contactSettings.email_title}',
  email_subtitle: 'Email our team',

  whatsapp_title: 'WhatsApp',
  whatsapp_subtitle: 'Chat with us',

  discord_title: 'Discord',
  discord_subtitle: 'Message us directly',
}

function getContactLink(type, value) {

  const text = String(value || '').trim()

  if (!text) return ''

  if (type === 'email') {
    return `mailto:${text}`
  }

  if (type === 'whatsapp') {
    return `https://wa.me/${text.replace(/\D/g, '')}`
  }

  try {

    const url = new URL(text)

    return url.protocol === 'https:'
      ? url.href
      : ''

  } catch {
    return ''
  }

}


/* =========================================
   FAQ & FINAL CONTACT SECTION
========================================= */

function FAQContactSection({
  openBooking,
  openCalculator,
  navigate,
  contactSettings = contactDefaults,
}) {

  const [activeFAQs, setActiveFAQs] =
    useState([0, 1])

  const [copied, setCopied] =
    useState(false)

  const copyTimer = useRef(null)


  /* =========================================
     YOUR SOCIAL CONTACT DETAILS
  ========================================= */

  const email = contactSettings.email
  const whatsapp = contactSettings.whatsapp
  const instagram = getContactLink(
    'instagram',
    contactSettings.instagram
  )
  const discord = getContactLink(
    'discord',
    contactSettings.discord
  )


  /* =========================================
     FAQ DATA
  ========================================= */

  const defaultFAQs = [

    {
      question:
        'What information do you need from us?',

      answer:
        'Share your raw footage, creative brief, reference videos and preferred editing style. Not sure where to start? We will guide you through it.',
    },

    {
      question:
        'How long does video editing take?',

      answer:
        'Delivery timelines depend on the video format, complexity and project requirements. We discuss your deadline before starting.',
    },

    {
      question:
        'What does working together look like?',

      answer:
        'We understand your goals, plan the creative direction, edit your content, collect your feedback and deliver the final video.',
    },

    {
      question:
        'Do you design thumbnails?',

      answer:
        'Yes, we create thumbnails designed around your content, audience and brand identity.',
    },

    {
      question:
        'Do you offer revisions?',

      answer:
        'Yes. Revision terms are discussed before starting your project.',
    },

    {
      question:
        'What kinds of channels do you work with?',

      answer:
        'We work with creators, businesses, podcasts, real estate, gaming, talking heads and personal brands.',
    },

    {
      question:
        'How do I get started?',

      answer:
        'Book a free strategy call with our team to discuss your project and creative requirements.',
    },

  ]

  const defaultFAQSettings = {
    label: 'QUESTIONS',
    heading: 'Good to',
    highlight: 'know.',
    description: 'Something else on your mind? Just message us.',
    button_text: 'Ask me anything',
    button_redirect: 'booking',
    button_visible: true,
    visible: true,
  }

  const [faqSettings, setFAQSettings] =
    useState(defaultFAQSettings)

  const [liveFAQs, setLiveFAQs] =
    useState(defaultFAQs)

  useEffect(() => {

    let mounted = true

    async function loadFAQs() {

      try {

        const response = await fetch(
          `${API}/api/public/site-content/faqs`,
          { cache: 'no-store' }
        )

        if (!response.ok) return

        const result = await response.json()

        const data = parseJsonField(
          result.data,
          []
        )

        if (
          !mounted ||
          !Array.isArray(data) ||
          !data.length
        ) return

        const settings = data.find(
          item => item.type === 'settings'
        )

        const items = data.filter(
          item =>
            item.type !== 'settings' &&
            typeof item.question === 'string'
        )

        setFAQSettings({
          ...defaultFAQSettings,
          ...settings,
        })

        setLiveFAQs(items)
        setActiveFAQs([0, 1])

      } catch (error) {

        console.error('FAQ loading error:', error)

      }

    }

    loadFAQs()

    window.addEventListener('focus', loadFAQs)

    return () => {

      mounted = false

      window.removeEventListener(
        'focus',
        loadFAQs
      )

    }

  }, [])

  const faqs = liveFAQs.filter(
    faq => faq.visible !== false
  )

  function handleFAQRedirect() {

    switch (faqSettings.button_redirect) {

      case 'calculator':
        openCalculator()
        break

      case 'work':
        navigate('/work')
        break

      case 'long-work':
        navigate('/work?format=long')
        break

      case 'short-work':
        navigate('/work?format=short')
        break

      case 'thumbnails':
        navigate('/#thumbs')
        break

      case 'pricing':
        navigate('/#pricing')
        break

      case 'contact':
        navigate('/#contact')
        break

      case 'about':
        navigate('/about')
        break

      case 'booking':
      default:
        openBooking()
        break

    }

  }


  const points = [
    contactSettings.point_one,
    contactSettings.point_two,
    contactSettings.point_three,
  ].filter(Boolean)


  /* =========================================
     FAQ OPEN / CLOSE
  ========================================= */

  function toggleFAQ(index) {

    setActiveFAQs((previous) =>

      previous.includes(index)

        ? previous.filter(
            (item) => item !== index
          )

        : [...previous, index]

    )

  }


  /* =========================================
     EMAIL COPY
  ========================================= */

  useEffect(() => {

    return () => clearTimeout(copyTimer.current)

  }, [])


  async function copyEmail() {

    if (!email) return

    try {

      await navigator.clipboard.writeText(email)

      setCopied(true)

      clearTimeout(copyTimer.current)

      copyTimer.current = setTimeout(() => {

        setCopied(false)

      }, 2000)

    } catch {

      window.location.href = `mailto:${email}`

    }

  }


  /* =========================================
     CURSOR SPOTLIGHT
  ========================================= */

  function socialHover(event) {

    const rect =
      event.currentTarget.getBoundingClientRect()

    event.currentTarget.style.setProperty(

      '--mouse-x',

      `${event.clientX - rect.left}px`

    )

    event.currentTarget.style.setProperty(

      '--mouse-y',

      `${event.clientY - rect.top}px`

    )

  }


  /* =========================================
     OPEN SOCIAL LINKS
  ========================================= */

  function openSocial(url) {

    if (!url) return

    window.open(
      url,
      '_blank',
      'noopener,noreferrer'
    )

  }


  return (

    <div className="prime-faq-contact">


      {/* =====================================
          FAQ SECTION
      ===================================== */}

      {faqSettings.visible !== false && (

        <section
          className="prime-faq-section"
          id="faq"
        >


        {/* LEFT SIDE */}

        <div className="prime-faq-intro">

          <span className="prime-faq-eyebrow">

            <i />

            {faqSettings.label}

          </span>


          <h2 className="prime-faq-heading">

            {faqSettings.heading}{' '}
            <em>{faqSettings.highlight}</em>

          </h2>


          <p>

            {faqSettings.description}

          </p>


          {/* GLASS ASK ME ANYTHING BUTTON */}

          {faqSettings.button_visible !== false && (

            <button
              type="button"
              className="prime-faq-ask"
              onClick={handleFAQRedirect}
            >

              <span>
                {faqSettings.button_text}
              </span>

              <span className="prime-faq-ask-arrow">

                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >

                  <path d="M7 17L17 7M7 7H17V17" />

                </svg>

              </span>

            </button>

          )}

        </div>


        {/* RIGHT SIDE FAQ QUESTIONS */}

        <div className="prime-faq-list">

          {faqs.map((faq, index) => {

            const isOpen =
              activeFAQs.includes(index)

            return (

              <div
                key={index}
                className={`prime-faq-item ${
                  isOpen ? 'is-open' : ''
                }`}
              >

                <button
                  type="button"
                  className="prime-faq-question"
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${index}`}
                  onClick={() => toggleFAQ(index)}
                >

                  <span>

                    {faq.question}

                  </span>


                  <span
                    className="prime-faq-toggle"
                    aria-hidden="true"
                  >

                    <svg viewBox="0 0 24 24">

                      <path d="M5 12H19" />

                      <path d="M12 5V19" />

                    </svg>

                  </span>

                </button>


                <div
                  id={`faq-answer-${index}`}
                  className="prime-faq-answer"
                  aria-hidden={!isOpen}
                >

                  <div className="prime-faq-answer-inner">

                    <p>

                      {faq.answer}

                    </p>

                  </div>

                </div>

              </div>

            )

          })}

        </div>

      </section>

    )}



      {/* =====================================
          FINAL CONTACT SECTION
      ===================================== */}

      {contactSettings.visible !== false && (

        <section
          className="prime-final-contact"
          id="contact"
        >


        {/* INTERACTIVE BACKGROUND DOTS */}

        <ContactParticles />


        <div className="prime-contact-layout">


          {/* LEFT SIDE CONTENT */}

          <div className="prime-contact-copy">

            <h2>

              {contactSettings.heading}

              <br />

              {contactSettings.second_line}{' '}
              <em>{contactSettings.highlight}</em>

            </h2>


            <p className="prime-contact-description">

              {contactSettings.description}

            </p>


            <div className="prime-contact-points">

              {points.map((point, index) => (

                <div
                  className="prime-contact-point"
                  key={point}
                >

                  <span className="prime-contact-number">

                    {index + 1}

                  </span>


                  <span>

                    {point}

                  </span>

                </div>

              ))}

            </div>

          </div>



          {/* =================================
              RIGHT SIDE CONTACT CARD
          ================================= */}

          <div
            className="prime-contact-card"
            onPointerMove={socialHover}
          >

            <span className="prime-contact-label">

              <i />

              LET'S CONNECT

            </span>


            <h3>

              Pick where to reach us

            </h3>



            {/* INSTAGRAM */}

            {contactSettings.instagram_visible !== false && (

            <button
              type="button"
              className="prime-social-row prime-social-featured"
              onPointerMove={socialHover}
              disabled={!instagram}
              onClick={() => openSocial(instagram)}
            >

              <span className="prime-social-icon instagram-icon">

                <SiInstagram />

              </span>


              <span className="prime-social-text">

                <strong>

                  Message us on Instagram

                </strong>

                <small>

                  Connect with our team

                </small>

              </span>


              <span className="prime-social-arrow">

                <svg viewBox="0 0 24 24">

                  <path d="M5 12H19M13 6L19 12L13 18" />

                </svg>

              </span>

            </button>

            )}



            {/* GMAIL */}

            {contactSettings.email_visible !== false && (

            <div
              className="prime-social-row"
              onPointerMove={socialHover}
            >

              <span className="prime-social-icon email-icon">

                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >

                  <path
                    fill="#4285F4"
                    d="M2 6V19H6V9Z"
                  />

                  <path
                    fill="#34A853"
                    d="M18 9V19H22V6Z"
                  />

                  <path
                    fill="#EA4335"
                    d="M6 5L12 10L18 5V10L12 15L6 10Z"
                  />

                  <path
                    fill="#C5221F"
                    d="M2 6Q2 2 6 5V10Z"
                  />

                  <path
                    fill="#FBBC04"
                    d="M18 5Q22 2 22 6L18 10Z"
                  />

                </svg>

              </span>


              <span className="prime-social-text">

                <strong>

                  Send us an email

                </strong>

                <small>

                  {email || contactSettings.email_subtitle}

                </small>

              </span>


              <button
                type="button"
                className="prime-social-copy"
                disabled={!email}
                onClick={copyEmail}
              >

                {copied ? 'Copied!' : 'Copy'}

              </button>

            </div>

            )}



            {/* WHATSAPP */}

            {contactSettings.whatsapp_visible !== false && (

            <button
              type="button"
              className="prime-social-row"
              onPointerMove={socialHover}
              disabled={!whatsapp}
              onClick={() =>

                openSocial(
                  `https://wa.me/${whatsapp.replace(/\D/g, '')}`
                )

              }
            >

              <span className="prime-social-icon whatsapp-icon">

                <SiWhatsapp />

              </span>


              <span className="prime-social-text">

                <strong>

                  {contactSettings.whatsapp_title}

                </strong>

                <small>

                  {whatsapp || contactSettings.whatsapp_subtitle}

                </small>

              </span>


              <span className="prime-social-arrow">

                <svg viewBox="0 0 24 24">

                  <path d="M5 12H19M13 6L19 12L13 18" />

                </svg>

              </span>

            </button>

            )}



            {/* DISCORD */}

            {contactSettings.discord_visible !== false && (

            <button
              type="button"
              className="prime-social-row"
              onPointerMove={socialHover}
              disabled={!discord}
              onClick={() => openSocial(discord)}
            >

              <span className="prime-social-icon discord-icon">

                <SiDiscord />

              </span>


              <span className="prime-social-text">

                <strong>

                  {contactSettings.discord_title}

                </strong>

                <small>

                  {contactSettings.discord_subtitle}

                </small>

              </span>


              <span className="prime-social-arrow">

                <svg viewBox="0 0 24 24">

                  <path d="M5 12H19M13 6L19 12L13 18" />

                </svg>

              </span>

            </button>

            )}



            <p className="prime-contact-note">

              No commitment. Just great ideas.

            </p>

          </div>

        </div>

      </section>

      )}

    </div>

  )

}

const defaultMarqueeItems = [
  { id: '1', name: 'REAL ESTATE', icon: 'real-estate', visible: true },
  { id: '2', name: 'GAMING', icon: 'gaming', visible: true },
  { id: '3', name: 'TALKING HEADS', icon: 'microphone', visible: true },
  { id: '4', name: 'BUSINESS CLIENTS', icon: 'business', visible: true },
  { id: '5', name: 'YOUTUBE', icon: 'youtube', visible: true },
  { id: '6', name: 'REELS & SHORTS', icon: 'reels', visible: true },
]

const defaultMarqueeSettings = {
  speed: 28,
  direction: 'normal',
  visible: true,
}

function MarqueeIcon({ type }) {

  switch (type) {

    case 'real-estate':
      return (
        <>
          <path d="M2 11L12 2L22 11" />
          <path d="M5 9V21H19V9" />
          <path d="M10 21V14H14V21" />
        </>
      )

    case 'gaming':
      return (
        <>
          <path d="M7 7H17C20 7 22 12 22 16S19 20 16 17H8C5 20 2 20 2 16S4 7 7 7Z" />
          <path d="M6 11H12M9 8V14" />
          <path d="M17 11H17.1M19 14H19.1" />
        </>
      )

    case 'microphone':
      return (
        <>
          <rect x="9" y="2" width="6" height="13" rx="3" />
          <path d="M5 10V12A7 7 0 0 0 19 12V10" />
          <path d="M12 19V22M8 22H16" />
        </>
      )

    case 'business':
      return (
        <>
          <rect x="2" y="7" width="20" height="14" rx="3" />
          <path d="M8 7V3H16V7" />
          <path d="M2 13H22" />
        </>
      )

    case 'youtube':
      return (
        <>
          <rect x="2" y="5" width="20" height="14" rx="4" />
          <path d="M10 9L15 12L10 15Z" />
        </>
      )

    case 'reels':
      return (
        <>
          <rect x="6" y="2" width="12" height="20" rx="3" />
          <path d="M10 8L15 12L10 16Z" />
        </>
      )

    case 'camera':
      return (
        <>
          <path d="M3 6H7L9 3H15L17 6H21V21H3Z" />
          <circle cx="12" cy="13" r="4" />
        </>
      )

    case 'star':
      return (
        <path d="M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8Z" />
      )

    default:
      return null

  }

}


/* =========================
   MAIN APP
========================= */

function App() {

  const [contactSettings, setContactSettings] =
    useState(contactDefaults)

  useEffect(() => {

    let mounted = true

    async function loadContactSettings() {

      try {

        const response = await fetch(
          `${API}/api/public/site-content/contact_settings`,
          { cache: 'no-store' }
        )

        if (!response.ok) return

        const result = await response.json()

        const data = parseJsonField(
          result.data,
          {}
        )

        if (
          !mounted ||
          !data ||
          typeof data !== 'object' ||
          Array.isArray(data)
        ) return

        setContactSettings({
          ...contactDefaults,
          ...data,
        })

      } catch (error) {

        console.error(
          'Contact settings loading error:',
          error
        )

      }

    }

    loadContactSettings()

    window.addEventListener(
      'focus',
      loadContactSettings
    )

    return () => {

      mounted = false

      window.removeEventListener(
        'focus',
        loadContactSettings
      )

    }

  }, [])

  const [liveMarqueeItems, setLiveMarqueeItems] =
    useState(defaultMarqueeItems)

  const [liveMarqueeSettings, setLiveMarqueeSettings] =
    useState(defaultMarqueeSettings)

  useEffect(() => {

    let mounted = true

    async function loadMarquee() {

      try {

        const response = await fetch(
          `${API}/api/public/site-content/marquee_items`,
          { cache: 'no-store' }
        )

        if (!response.ok) return

        const result = await response.json()

        const data = parseJsonField(
          result.data,
          []
        )

        if (
          !mounted ||
          !Array.isArray(data) ||
          !data.length
        ) return

        const settings = data.find(
          item => item.type === 'settings'
        )

        const items = data.filter(
          item =>
            item.type !== 'settings' &&
            typeof item.name === 'string'
        )

        setLiveMarqueeSettings({
          ...defaultMarqueeSettings,
          ...settings,
        })

        setLiveMarqueeItems(items)

      } catch (error) {

        console.error(
          'Marquee loading error:',
          error
        )

      }

    }

    loadMarquee()

    window.addEventListener(
      'focus',
      loadMarquee
    )

    return () => {

      mounted = false

      window.removeEventListener(
        'focus',
        loadMarquee
      )

    }

  }, [])

  const visibleMarqueeItems =
    liveMarqueeItems.filter(
      item =>
        item.visible !== false &&
        item.name.trim()
    )

  const marqueeLoopItems =
    visibleMarqueeItems.length > 0
      ? Array.from(
          {
            length: Math.max(
              1,
              Math.ceil(
                12 / visibleMarqueeItems.length
              )
            ),
          },
          () => visibleMarqueeItems
        ).flat()
      : []

    const [heroContent, setHeroContent] = useState({
      line_one: 'Edits that',
      highlight_one: 'HOOK.',
      line_two: 'Stories that',
      highlight_two: 'SELL.',
      primary_button: 'Start a project →',
      secondary_button: 'See our work →',
      primary_redirect: 'calculator',
      secondary_redirect: 'work',
    })

    useEffect(() => {

      let active = true

      async function loadHeroContent() {

        try {

          const response = await fetch(
            `${API}/api/public/site-content/hero_content`,
            { cache: 'no-store' }
          )

          if (!response.ok) {
            throw new Error('Unable to load hero content')
          }

          const result = await response.json()

          const data =
            typeof result.data === 'string'
              ? JSON.parse(result.data)
              : result.data

          if (
            active &&
            data &&
            typeof data === 'object' &&
            !Array.isArray(data)
          ) {

            setHeroContent(previous => ({
              ...previous,
              ...data,
            }))

          }

        } catch (error) {

          console.error(
            'Hero content error:',
            error
          )

        }

      }

      loadHeroContent()

      window.addEventListener(
        'focus',
        loadHeroContent
      )

      return () => {

        active = false

        window.removeEventListener(
          'focus',
          loadHeroContent
        )

      }

    }, [])

useEffect(() => {
  if (
    window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
  ) return

  const lenis = new Lenis({
    lerp: 0.14,
    smoothWheel: true,
    wheelMultiplier: 1,
    syncTouch: false,
    autoRaf: true,

    prevent: (node) =>
      Boolean(
        node.closest?.(
          '.modal-backdrop, .plan-overlay, [role="dialog"], [data-lenis-prevent], input, textarea, select'
        )
      ),
  })

  return () => {
    lenis.destroy()
  }
}, [])

  /* ========================================
     DYNAMIC NICHES
  ======================================== */

  const [liveNiches, setLiveNiches] = useState([])

  useEffect(() => {

    let active = true

    async function loadNiches() {

      try {

        const response = await fetch(
          `${API}/api/public/site-content/niches`,
          {
            cache: 'no-store'
          }
        )

        if (!response.ok) {
          throw new Error('Unable to load niches')
        }

        const result = await response.json()

        const raw = result.data

        const parsed =
          typeof raw === 'string'
            ? JSON.parse(raw)
            : raw

        if (!Array.isArray(parsed)) {
          throw new Error('Invalid niches data')
        }

        const publishedNiches = parsed

          .filter(item =>
            Number(item.is_published ?? 1) === 1
          )

          .sort((a, b) =>
            Number(a.sort_order ?? 0) -
            Number(b.sort_order ?? 0)
          )

        if (active) {

          setLiveNiches(publishedNiches)

        }

      } catch (error) {

        console.error(
          'Niches loading error:',
          error
        )

      }

    }

    loadNiches()

    return () => {
      active = false
    }

  }, [])

  const [showreel, setShowreel] = useState('')

useEffect(() => {
  let active = true

  fetch(`${API}/api/public/site-content/hero_showreel`, {
    cache: 'no-store'
  })
    .then(res => res.ok ? res.json() : null)
    .then(result => {
      if (active && result) {
        setShowreel(
          parseJsonField(result.data, {}).video_url || ''
        )
      }
    })
    .catch(error => {
      console.warn('Showreel unavailable', error)
    })

  return () => {
    active = false
  }
}, [])
  const [liveProjects, setLiveProjects] = useState(projects)
  const [liveThumbnails, setLiveThumbnails] = useState(thumbnails)
  // DYNAMIC PROJECT CATEGORIES

  const [projectCategories, setProjectCategories] = useState({
    short: [],
    long: [],
  })

  // DYNAMIC THUMBNAIL CATEGORIES

  const [thumbnailCategories, setThumbnailCategories] = useState({
    short: [],
    long: [],
  })
  const [liveServices, setLiveServices] = useState(services)
  const [liveMilestones, setLiveMilestones] = useState(aboutMilestones)
  const [livePricing, setLivePricing] = useState([])
  const [liveTestimonials, setLiveTestimonials] = useState([])
  const [calculatorSettings, setCalculatorSettings] = useState(null)

  
const [currencyData, setCurrencyData] = useState({
  currency: 'INR',
  country: 'IN',
  rates: { INR: 1 },
})

useEffect(() => {
  let active = true

  fetch(`${API}/api/public/currency`)
    .then((response) => {
      if (!response.ok) throw new Error('Currency request failed')
      return response.json()
    })
    .then((data) => {
      if (active && data.success) {
        setCurrencyData(data)
      }
    })
    .catch((error) => {
      console.error('Currency detection failed:', error)
    })

  return () => {
    active = false
  }
}, [])


  useEffect(() => {
    let active = true

    const load = async () => {
      const jobs = [
        ['projects', fetchPublicRows('projects')],
        ['thumbnails', fetchPublicRows('thumbnails')],
        ['services', fetchPublicRows('services')],
        ['milestones', fetchPublicRows('milestones')],
        ['pricing', fetchPublicRows('pricing')],
        ['testimonials', fetchPublicRows('testimonials')],
      ]

      const results = await Promise.allSettled(
        jobs.map(([, promise]) => promise)
      )

      if (!active) return

      results.forEach((result, index) => {
        if (result.status !== 'fulfilled') return

        const key = jobs[index][0]

        if (
          !result.value.length &&
          key !== 'projects' &&
          key !== 'thumbnails'
        ) return

        if (key === 'projects') {
          setLiveProjects(result.value.map(normalizeProject))
        }

        if (key === 'thumbnails') {
          setLiveThumbnails(result.value.map(normalizeThumbnail))
        }

        if (key === 'services') {
          setLiveServices(result.value.map(normalizeService))
        }

        if (key === 'milestones') {
          setLiveMilestones(result.value.map(normalizeMilestone))
        }

        if (key === 'pricing') {
          setLivePricing(result.value.map(normalizePlan))
        }

        if (key === 'testimonials') {
          setLiveTestimonials(result.value)
        }
      })

      try {
        const response = await fetch(
          `${API}/api/public/site-content/calculator_settings`
        )

        if (!response.ok) return

        const result = await response.json()
        const content =
          result.content ??
          result.data?.content ??
          result.data ??
          result

        if (active && content && typeof content === 'object') {
          setCalculatorSettings(content)
        }
      } catch (error) {
        console.warn(
          'Calculator settings could not be loaded; using defaults.',
          error
        )
      }
    }

    load().catch((error) => {
      console.warn(
        'Some public content could not be loaded; using saved fallback content.',
        error
      )
    })

    return () => {
      active = false
    }
  }, [])

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('prime-theme') || 'dark'
    } catch {
      return 'dark'
    }
  })

  const [page, setPage] = useState(() => {
    const path = window.location.pathname

    return path === '/admin'
      ? 'admin'
      : path === '/work'
        ? 'work'
        : path === '/about'
          ? 'about'
          : 'home'
  })

  // LOAD DYNAMIC CATEGORIES AND PROJECTS

  useEffect(() => {
    if (page === 'admin') return

    let active = true

    const refreshCategories = async () => {
      const results = await Promise.allSettled([
        fetchCategories('project_categories'),
        fetchCategories('thumbnail_categories'),
        fetchPublicRows('projects'),
        fetchPublicRows('thumbnails'),
      ])

      if (!active) return

      if (results[0].status === 'fulfilled') {
        setProjectCategories(results[0].value)
      }

      if (results[1].status === 'fulfilled') {
        setThumbnailCategories(results[1].value)
      }

      if (results[2].status === 'fulfilled') {
        setLiveProjects(
          results[2].value.map(normalizeProject)
        )
      }

      if (results[3].status === 'fulfilled') {
        setLiveThumbnails(
          results[3].value.map(normalizeThumbnail)
        )
      }
    }

    refreshCategories()

    window.addEventListener('focus', refreshCategories)

    return () => {
      active = false

      window.removeEventListener(
        'focus',
        refreshCategories
      )
    }
  }, [page])

  const [bookingOpen, setBookingOpen] = useState(false)
  const [customPlanData, setCustomPlanData] = useState(null)
  const [calculatorOpen, setCalculatorOpen] = useState(false)

  const [format, setFormat] = useState('long')
  const [niche, setNiche] = useState('All')

  const [thumbFormat, setThumbFormat] = useState('long')
  const [thumbNiche, setThumbNiche] = useState('All')

  const scrollBarRef = useRef(null)

  function navigate(path) {
    const url = new URL(
      path,
      window.location.origin
    )

    const nextPage =
      url.pathname === '/admin'
        ? 'admin'
        : url.pathname === '/work'
          ? 'work'
          : url.pathname === '/about'
            ? 'about'
            : 'home'

    window.history.pushState({}, '', path)

    setPage(nextPage)

    if (url.hash) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const section = document.getElementById(
            url.hash.substring(1)
          )

          section?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          })
        })
      })

      return
    }

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname

      setPage(
        path === '/admin'
          ? 'admin'
          : path === '/work'
            ? 'work'
            : path === '/about'
              ? 'about'
              : 'home'
      )
    }

    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  function toggleTheme() {

    const root = document.documentElement

    if (root.classList.contains('theme-switching')) return

    const nextTheme = theme === 'dark' ? 'light' : 'dark'

    const applyTheme = () => {

      setTheme(nextTheme)

      root.style.colorScheme = nextTheme

      try {
        localStorage.setItem('prime-theme', nextTheme)
      } catch {
        console.warn('Theme preference could not be saved.')
      }

    }

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      applyTheme()
      return
    }

    root.classList.add('theme-switching')

    root.classList.add('theme-blur-out')

    setTimeout(() => {

      applyTheme()

      requestAnimationFrame(() => {

        requestAnimationFrame(() => {

          root.classList.remove('theme-blur-out')

          root.classList.add('theme-blur-in')

          setTimeout(() => {

            root.classList.remove(
              'theme-switching',
              'theme-blur-in'
            )

          }, 320)

        })

      })

    }, 180)

  }
  useEffect(() => {
    document.documentElement.style.colorScheme = theme
  }, [theme])

useEffect(() => {
  let frame = 0

  const update = () => {
    if (frame) return

    frame = requestAnimationFrame(() => {
      frame = 0

      const max =
        document.documentElement.scrollHeight -
        window.innerHeight

      const progress =
        max > 0
          ? Math.min(1, Math.max(0, window.scrollY / max))
          : 0

      if (scrollBarRef.current) {
        scrollBarRef.current.style.transform =
          `scaleX(${progress})`
      }
    })
  }

  window.addEventListener('scroll', update, {
    passive: true,
  })

  window.addEventListener('resize', update)

  update()

  return () => {
    cancelAnimationFrame(frame)

    window.removeEventListener('scroll', update)
    window.removeEventListener('resize', update)
  }
}, [page])

  useEffect(() => {
    const elements = document.querySelectorAll('.reveal')

    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => {
        element.classList.add('in')
      })

      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in')
            observer.unobserve(entry.target)
          }
        })
      },
      {
        threshold: 0.12,
      }
    )

    elements.forEach((element) => {
      observer.observe(element)
    })

    return () => observer.disconnect()
  }, [page])

  // DYNAMIC PROJECT CATEGORY FILTERS

  const workCategories = useMemo(
    () =>
      buildCategories(
        projectCategories,
        liveProjects,
        format
      ),
    [projectCategories, liveProjects, format]
  )

  // DYNAMIC THUMBNAIL CATEGORY FILTERS

  const thumbCategories = useMemo(
    () =>
      buildCategories(
        thumbnailCategories,
        liveThumbnails,
        thumbFormat
      ),
    [thumbnailCategories, liveThumbnails, thumbFormat]
  )

  const visibleProjects = useMemo(
    () =>
      liveProjects.filter(
        (project) =>
          project.format === format &&
          (niche === 'All' || project.niche === niche)
      ),
    [liveProjects, format, niche]
  )

  const previewProjects = visibleProjects.slice(
    0,
    format === 'short' ? 10 : 9
  )
  
  const visibleThumbs = useMemo(() => {
    return liveThumbnails.filter((thumb) => {
      const itemFormat = String(thumb.format || '')
        .trim()
        .toLowerCase()

      return (
        itemFormat === thumbFormat &&
        (
          thumbNiche === 'All' ||
          thumb.niche === thumbNiche
        )
      )
    })
  }, [liveThumbnails, thumbFormat, thumbNiche])

  const openBooking = () => {
  setCustomPlanData(null)
  setBookingOpen(true)
}

const openCustomPlanBooking = (plan) => {
  setCustomPlanData(plan)
  setBookingOpen(true)
}

const closeBooking = () => {
  setBookingOpen(false)
  setCustomPlanData(null)
}
  const openCalculator = () => setCalculatorOpen(true)

  function handleHeroRedirect(destination) {

    switch (destination) {

      case 'calculator':
        openCalculator()
        break

      case 'booking':
        openBooking()
        break

      case 'work':
        navigate('/work')
        break

      case 'long-work':
        navigate('/work?format=long')
        break

      case 'short-work':
        navigate('/work?format=short')
        break

      case 'thumbnails':
        navigate('/#thumbs')
        break

      case 'pricing':
        navigate('/#pricing')
        break

      case 'contact':
        navigate('/#contact')
        break

      case 'about':
        navigate('/about')
        break

      default:
        navigate('/work')

    }

  }

  /* ADMIN PAGE */
  if (page === 'admin') {
    return <Admin onExit={() => navigate('/')} />
  }

  /* WORK PAGE */
  if (page === 'work') {
    return (
      <>
        <WorkPage
          projects={liveProjects}
          projectCategories={projectCategories}
          navigate={navigate}
          openBooking={openBooking}
          theme={theme}
          toggleTheme={toggleTheme}
        />
        <BookingModal
  open={bookingOpen}
  onClose={closeBooking}
  customPlanData={customPlanData}
/>
      </>
    )
  }

  /* ABOUT PAGE */
  if (page === 'about') {
    return (
      <>
        <AboutPage
          milestones={liveMilestones}
          navigate={navigate}
          openBooking={openBooking}
          theme={theme}
          toggleTheme={toggleTheme}
        />

        <BookingModal
  open={bookingOpen}
  onClose={closeBooking}
  customPlanData={customPlanData}
/>
      </>
    )
  }

  /* HOME PAGE */
  return (
    <div className="site-shell" data-theme={theme}>
     <div
  ref={scrollBarRef}
  className="scroll-bar"
  style={{
    transform: 'scaleX(0)',
  }}
/>

      <div className="ambient-glow" />

      <Header
        theme={theme}
        toggleTheme={toggleTheme}
        navigate={navigate}
        openBooking={openBooking}
      />

      <main id="top">
     {/* HERO */}

<section className="hero hero-split">

  <HeroUniverse />

  {/* LEFT SIDE CONTENT */}

  <div className="hero-copy">

    <h1 className="hero-title">

      <span className="hero-line line-one">

        {heroContent.line_one}{' '}

        <em>{heroContent.highlight_one}</em>

      </span>

      <span className="hero-line line-two">

        {heroContent.line_two}{' '}

        <em>{heroContent.highlight_two}</em>

      </span>

    </h1>

    <div className="hero-actions">

      <button
        type="button"
        className="btn btn-fill"
        onClick={() =>
          handleHeroRedirect(
            heroContent.primary_redirect
          )
        }
      >

        {heroContent.primary_button}

      </button>

      <button
        type="button"
        className="btn btn-line"
        onClick={() =>
          handleHeroRedirect(
            heroContent.secondary_redirect
          )
        }
      >

        {heroContent.secondary_button}

      </button>

    </div>
  </div>


  {/* RIGHT SIDE SHOWREEL */}

  <div className="hero-showreel">

    <span className="showreel-label">
      <span className="live-dot" />
      SHOWREEL
    </span>

    {showreel ? (

  <video
  key={showreel}
  src={assetUrl(showreel)}
  controls
  autoPlay
  muted
  loop
  playsInline
  preload="metadata"
  controlsList="nodownload noplaybackrate noremoteplayback"
  disablePictureInPicture
  disableRemotePlayback
  onContextMenu={(e) => e.preventDefault()}
  aria-label="Prime Productions showreel"
/>

    ) : (

      <div className="showreel-empty">
        <span>▶</span>
        <p>Showreel coming soon</p>
      </div>

    )}

  </div>

</section>
         
{/* DYNAMIC NICHE CARDS */}

<section
  className="wrap niche-cards prime-niches-glass"
  id="niches"
>

  {liveNiches.map((item, index) => (

    <article

      className="niche-card reveal"

      key={item.id ?? index}

      style={{
        animationDelay: `${index * 0.12}s`
      }}

    >

      {/* NICHE NAME */}

      <span className="tag">

        {String(item.name || '').toUpperCase()}

      </span>


      {/* IMAGE OR DEFAULT ILLUSTRATION */}

      {item.image_url ? (

        <div className="project-art niche-image-wrapper">

          <img

            className="niche-uploaded-image"

            src={assetUrl(item.image_url)}

            alt={item.name}

            loading="lazy"

          />

        </div>

      ) : (

        <ProjectArt
          niche={item.art || item.name || 'Talking Heads'}
        />

      )}


      {/* HEADING AND DESCRIPTION */}

      <div className="card-copy">

        <h3>

          {item.heading}

        </h3>

        <p>

          {item.description}

        </p>

      </div>

    </article>

  ))}

</section>
     

        <div className="trust-row">
          <span>Creative storytelling</span>
          <i>•</i>
          <span>Detail-focused editing</span>
          <i>•</i>
          <span>Reliable delivery</span>
          <i>•</i>
          <span>India · International</span>
        </div>
        
        {/* MARQUEE */}

        {liveMarqueeSettings.visible !== false &&
          marqueeLoopItems.length > 0 && (

          <div className="marquee">

            <div
              className="marquee-track"
              style={{
                animationDuration: `${
                  Math.min(
                    90,
                    Math.max(
                      10,
                      Number(liveMarqueeSettings.speed) || 28
                    )
                  )
                }s`,

                animationDirection:
                  liveMarqueeSettings.direction === 'reverse'
                    ? 'reverse'
                    : 'normal',
              }}
            >

              {Array.from(
                { length: 2 },
                (_, groupIndex) => (

                  <div
                    className="marquee-group"
                    key={groupIndex}
                    aria-hidden={groupIndex === 1}
                  >

                    {marqueeLoopItems.map(
                      (item, index) => (

                        <span
                          className="marquee-item"
                          key={`${item.id}-${index}`}
                        >

                          {item.icon !== 'none' && (

                            <svg
                              className="marquee-icon"
                              viewBox="0 0 24 24"
                              aria-hidden="true"
                            >

                              <MarqueeIcon
                                type={item.icon}
                              />

                            </svg>

                          )}

                          {item.name}

                          <b
                            className="marquee-slash"
                            aria-hidden="true"
                          >
                            /
                          </b>

                        </span>

                      )
                    )}

                  </div>

                )
              )}

            </div>

          </div>

        )}

      </main>


        {/* SELECTED WORK */}
        <section className="wrap section work-section" id="work">
          <div className="section-heading">
            <h2>Selected Work</h2>

            <div className="segmented">
              {['long', 'short'].map((item) => (
                <button
                  type="button"
                  key={item}
                  className={format === item ? 'active' : ''}
                  onClick={() => {
                    setFormat(item)
                    setNiche('All')
                  }}
                >
                  {item === 'short' ? 'Short-form' : 'Long-form'}
                </button>
              ))}
            </div>
          </div>

          <div className="chips">
            {workCategories.map((item) => (
              <button
                type="button"
                key={item}
                className={niche === item ? 'active' : ''}
                onClick={() => setNiche(item)}
              >
                {item}
              </button>
            ))}
          </div>

       
          <div className={`work-grid ${format}`}>
            {previewProjects.map((project, index) => (
              <article
                className="work-tile"
                key={`${project.title}-${index}`}
              >
                <span className="tile-niche">
                  {project.niche}
                </span>

                {project.media_url && project.media_type === 'video' ? (
                  <PortfolioVideo project={project} />
                ) : project.thumbnail_url || project.media_url ? (
                  <img
                    className="tile-media"
                    src={project.thumbnail_url || project.media_url}
                    alt={project.title}
                  />
                ) : (
                  <div className="tile-icon">
                    {project.icon}
                  </div>
                )}

                <span className="tile-title">
                  {project.title}
                </span>
              </article>
            ))}
          </div>


        <div className="portfolio-more">
          <button
            type="button"
            className="btn btn-line"
            onClick={() => navigate('/work')}
          >
            View Full Portfolio →
          </button>
        </div>
      </section>

      {/* WHY CHOOSE PRIME PRODUCTIONS */}

      <WhyChooseSection />

      
      {/* THUMBNAILS */}

      <section
        className="wrap section thumbnails-section"
        id="thumbs"
      >

        <div className="thumbnail-showcase-header">

          <div className="thumbnail-showcase-heading">

            <span className="eyebrow">
              THUMBNAIL SHOWCASE
            </span>

            <h2>
              DESIGNED TO GET <em>CLICKS.</em>
            </h2>

            <p>
              Every thumbnail has a story. Every click starts one.
            </p>

          </div>

          {/* FORMAT SWITCH */}

          <div className="thumbnail-format-switch">

            <button
              type="button"
              className={thumbFormat === 'long' ? 'active' : ''}
              onClick={() => {
                setThumbFormat('long')
                setThumbNiche('All')
              }}
            >
              Long-form
            </button>

            <button
              type="button"
              className={thumbFormat === 'short' ? 'active' : ''}
              onClick={() => {
                setThumbFormat('short')
                setThumbNiche('All')
              }}
            >
              Short-form
            </button>

          </div>

        </div>

        {/* DYNAMIC CATEGORY FILTERS */}

        <div className="thumbnail-filter-row">

          {thumbCategories.map((category) => (

            <button
              type="button"
              key={category}
              className={thumbNiche === category ? 'active' : ''}
              onClick={() => setThumbNiche(category)}
            >
              {category}
            </button>

          ))}

        </div>

        {/* THUMBNAIL SHOWCASE GRID */}

        <div className={`thumbnail-gallery ${thumbFormat}`}>

          {visibleThumbs.map((thumb, index) => (

            <article
              className="thumbnail-gallery-card"
              key={thumb.id || `${thumb.title}-${index}`}
            >

              {thumb.image_url ? (

                <img
                  src={thumb.image_url}
                  alt={thumb.title}
                  loading="lazy"
                />

              ) : (

                <div className="thumbnail-gallery-placeholder">

                  <span>{thumb.niche}</span>

                  <h3>{thumb.after || thumb.title}</h3>

                  <small>PRIME PRODUCTIONS</small>

                </div>

              )}

            </article>

          ))}

        </div>

        {visibleThumbs.length === 0 && (
          <p className="empty-state">
            No thumbnails available.
          </p>
        )}

      </section>

      {/* SERVICES */}
      <section
        className="wrap section services-section"
        id="services"
      >
        <div className="eyebrow">WHAT WE DO</div>

        <h2 className="display-heading">
          CREATIVE WORK. <em>REAL IMPACT.</em>
        </h2>

        <p className="section-sub">
          From the first cut to the final export,
          we help your content look its best.
        </p>

        <div className="services-grid">
          {liveServices.map((service, index) => (
            <article
              className="service-card reveal"
              key={service.title}
              style={{
                animationDelay: `${index * 0.1}s`,
              }}
            >
              <div className="service-icon">
                {service.icon}
              </div>

              <h3>{service.title}</h3>

              <div className="service-tags">
                {service.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>

              <p>{service.desc}</p>

              <ul>
                {service.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>

              <div className="service-foot">
                <span>{service.time}</span>

                <button
                  type="button"
                  onClick={() => {
                    const title = service.title
                      .toLowerCase()
                      .trim()

                    if (title.includes('short')) {

                      navigate('/work?format=short')

                    } else if (title.includes('long')) {

                      navigate('/work?format=long')

                    } else if (title.includes('thumbnail')) {

                      setThumbFormat('long')
                      setThumbNiche('All')

                      navigate('/#thumbs')

                    } else {

                      navigate('/work')

                    }
                  }}
                >
                  See work →
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="callout">
          <h3>Ready to bring your next idea to life?</h3>

          <button
            type="button"
            className="btn btn-fill"
            onClick={openCalculator}
          >
            Start a Project →
          </button>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <TestimonialsSection testimonials={liveTestimonials} />

      {/* PRICING */}
      <PricingSection
        plans={livePricing}
        openCalculator={openCalculator}
        openBooking={openBooking}
        currencyData={currencyData}
      />

      {/* ABOUT TEASER */}
      <section className="wrap section about-teaser">
        <div className="eyebrow">OUR STORY</div>

        <h2 className="display-heading">
          GET TO KNOW <em>OUR JOURNEY.</em>
        </h2>

        <p className="section-sub">
          Discover the story and milestones behind Prime Productions.
        </p>

        <button
          type="button"
          className="btn btn-line"
          onClick={() => navigate('/about')}
        >
          Explore About Us →
        </button>
      </section>

      {/* FAQ & FINAL CONTACT */}

      <FAQContactSection
        openBooking={openBooking}
        openCalculator={openCalculator}
        navigate={navigate}
        contactSettings={contactSettings}
      />

      {/* FOOTER */}
      
      {/* =========================================
          PREMIUM FOOTER
      ========================================= */}

      <footer className="prime-premium-footer">

        <div className="prime-footer-inner">

          <div className="prime-footer-grid">

            {/* ORIGINAL BRAND LOGO */}

            <div className="prime-footer-brand">

              <button
                type="button"
                className="prime-footer-logo-btn"
                onClick={() => {
                  navigate('/')
                  window.scrollTo({
                    top: 0,
                    behavior: 'smooth',
                  })
                }}
              >

                <img
                  src={
                    theme === 'light'
                      ? '/images/Primedit-Final-01.png'
                      : '/images/Primedit-Final-05.png'
                  }
                  alt="Primedit Productions"
                  className="prime-footer-logo"
                />

              </button>

              <h3>Every frame. Every story.</h3>

              <p>
                Creative editing for content that
                connects, inspires and makes an impact.
              </p>


              {/* SOCIAL MEDIA ICONS */}

              <div className="prime-footer-socials">

                {[
                  ['instagram', SiInstagram],
                  ['email', null],
                  ['whatsapp', SiWhatsapp],
                  ['discord', SiDiscord],
                ].map(([key, SocialIcon]) => {

                  if (
                    contactSettings[`${key}_visible`] === false
                  ) return null

                  const href = getContactLink(
                    key,
                    contactSettings[key]
                  )

                  return (

                    <a
                      key={key}
                      href={href || undefined}
                      className={`footer-${key}`}
                      aria-label={`${key} contact`}
                      aria-disabled={!href}
                      target={
                        key === 'email'
                          ? undefined
                          : '_blank'
                      }
                      rel="noopener noreferrer"
                      onClick={event => {
                        if (!href) event.preventDefault()
                      }}
                    >

                      {SocialIcon ? (

                        <SocialIcon />

                      ) : (

                        <svg viewBox="0 0 24 24">

                          <rect
                            x="3"
                            y="5"
                            width="18"
                            height="14"
                            rx="3"
                          />

                          <path d="M3 7L12 13L21 7" />

                        </svg>

                      )}

                    </a>

                  )

                })}

              </div>

            </div>


            {/* EXPLORE COLUMN */}

            <div className="prime-footer-column">

              <h4>Explore</h4>

              <button
                type="button"
                onClick={() => {
                  navigate('/')
                  window.scrollTo({
                    top: 0,
                    behavior: 'smooth',
                  })
                }}
              >
                Home
              </button>

              <button
                type="button"
                onClick={() => navigate('/work')}
              >
                Our Work
              </button>

              <button
                type="button"
                onClick={() => {
                  setThumbFormat('long')
                  setThumbNiche('All')
                  navigate('/#thumbs')
                }}
              >
                Thumbnails
              </button>

              <button
                type="button"
                onClick={() => navigate('/about')}
              >
                About Us
              </button>

            </div>


            {/* DISCOVER COLUMN */}

            <div className="prime-footer-column">

              <h4>Discover</h4>

              <a href="#niches">
                Our Niches
              </a>

              <a href="#services">
                What we do
              </a>

              <a href="#pricing">
                Pricing
              </a>

              <a href="#faq">
                FAQs
              </a>

            </div>


            {/* CONTACT COLUMN */}

            <div className="prime-footer-column">

              <h4>Get in touch</h4>

              <p>
                Have something creative in mind?
                We'd love to hear from you.
              </p>

              <a
                href="#contact"
                className="prime-footer-connect"
              >

                Let's connect

                <span className="prime-footer-arrow">

                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >

                    <path d="M7 17L17 7M7 7H17V17" />

                  </svg>

                </span>

              </a>

            </div>

          </div>


          {/* AVAILABILITY STATUS */}

          <div className="prime-footer-status">

            <div className="prime-footer-available">

              <i />

              Available for new projects

            </div>

            <span>
              Made for creators. Built for brands.
            </span>

          </div>


          {/* ORIGINAL LARGE LOGO WATERMARK */}

          <div className="prime-footer-watermark">
            <span className="prime-watermark-name">
              PRIMEDIT
            </span>

            <span className="prime-watermark-subtitle">
              PRODUCTIONS
            </span>
          </div>


          {/* COPYRIGHT */}

          <div className="prime-footer-bottom">

            <span>
              © {new Date().getFullYear()} PrimEdit Productions.
              All rights reserved.
            </span>

          </div>

        </div>

      </footer>


      {/* MODALS */}
    <BookingModal
  open={bookingOpen}
  onClose={closeBooking}
  customPlanData={customPlanData}
/>

      <CalculatorModal
  open={calculatorOpen}
  onClose={() => setCalculatorOpen(false)}
  onBookCall={openCustomPlanBooking}
  settings={calculatorSettings}
  currencyData={currencyData}
/>
    </div>
  )
}

export default App