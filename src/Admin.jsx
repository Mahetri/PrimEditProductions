import { useCallback, useEffect, useMemo, useState } from 'react'
import './Admin.css'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import WebsiteManager from './WebsiteManager'

const API = 'http://localhost:5000'

const SECTIONS = {
  projects: {
    title: 'Selected Work',
    singular: 'Project',
    description: 'Manage short-form and long-form video projects.',
    fields: [
      ['niche', 'Category', 'category'],
      ['format', 'Format (short / long)', 'select'],
      ['title', 'Project title'],
      ['description', 'Description', 'textarea'],
      ['icon', 'Icon / Emoji'],
      ['media_url', 'Video URL', 'upload'],
      ['media_type', 'Media type (image / video)'],
      ['thumbnail_url', 'Thumbnail image', 'upload'],
      ['external_url', 'External link'],
      ['sort_order', 'Display order', 'number'],
      ['is_published', 'Published', 'checkbox'],
    ],
  },

  thumbnails: {
    title: 'Thumbnails',
    singular: 'Thumbnail',
    description: 'Manage your final thumbnail designs.',
    fields: [
      ['niche', 'Category', 'category'],
      ['format', 'Format (short / long)', 'select'],
      ['image_url', 'Final Thumbnail', 'upload'],
      ['sort_order', 'Display order', 'number'],
      ['is_published', 'Published', 'checkbox'],
    ],
  },

  services: {
    title: 'Services',
    singular: 'Service',
    description: 'Manage the services displayed on your website.',
    fields: [
      ['title', 'Service title'],
      ['icon', 'Icon / Emoji'],
      ['description', 'Description', 'textarea'],
      ['tags', 'Tags (one per line)', 'array'],
      ['points', 'Features (one per line)', 'array'],
      ['turnaround', 'Turnaround time'],
      ['sort_order', 'Display order', 'number'],
      ['is_published', 'Published', 'checkbox'],
    ],
  },

  pricing: {
    title: 'Pricing Plans',
    singular: 'Pricing plan',
    description: 'Manage your pricing packages.',
    fields: [
      ['name', 'Plan name'],
      ['description', 'Description', 'textarea'],
      ['features', 'Features (one per line)', 'array'],
      ['button_text', 'Button text'],
      ['plan_style', 'Plan style'],
      ['price_inr', 'Price (INR)', 'number'],
      ['price_usd', 'Price (USD)', 'number'],
      ['sort_order', 'Display order', 'number'],
      ['is_published', 'Published', 'checkbox'],
    ],
  },

  milestones: {
    title: 'Milestones',
    singular: 'Milestone',
    description: 'Manage your company milestones.',
    fields: [
      ['title', 'Milestone title'],
      ['description', 'Description', 'textarea'],
      ['sort_order', 'Display order', 'number'],
      ['is_published', 'Published', 'checkbox'],
    ],
  },

  testimonials: {
    title: 'Testimonials',
    singular: 'Testimonial',
    description: 'Manage client reviews and feedback.',
    fields: [
      ['client_name', 'Client name'],
      ['client_role', 'Client role'],
      ['message', 'Review message', 'textarea'],
      ['rating', 'Rating (1–5)', 'number'],
      ['image_url', 'Client image', 'upload'],
      ['sort_order', 'Display order', 'number'],
      ['is_published', 'Published', 'checkbox'],
    ],
  },
}

const MENU = [
  { id: 'dashboard', label: 'Dashboard', icon: '▦' },
  {
    id: 'website-manager',
    label: 'Website Manager',
    icon: '⚙'
  },
  { id: 'showreel', label: 'Hero Showreel', icon: '▶' },
  { id: 'niches', label: 'Niches', icon: '◇' },
  { id: 'projects', label: 'Selected Work', icon: '▣' },
  { id: 'thumbnails', label: 'Thumbnails', icon: '▧' },
  { id: 'services', label: 'Services', icon: '✳' },
  { id: 'pricing', label: 'Pricing Plans', icon: '₹' },
  { id: 'milestones', label: 'Milestones', icon: '◇' },
  { id: 'testimonials', label: 'Testimonials', icon: '❝' },
  { id: 'bookings', label: 'Book a call', icon: '▤' },
  { id: 'custom-plans', label: 'Custom Plans', icon: '₹' },
]

const EMPTY_BOOKING_STATUS = 'new'

function parseArray(value) {
  if (Array.isArray(value)) return value
  if (!value) return []

  try {
    const parsed = JSON.parse(value)
    if (Array.isArray(parsed)) return parsed
  } catch {
    // Plain text is also supported.
  }

  return String(value)
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)
}

function getInitialForm(section) {
  const result = {}

  section.fields.forEach(([key, , type]) => {
    if (type === 'checkbox') {
      result[key] = 1
    } else if (type === 'array') {
      result[key] = ''
    } else if (key === 'sort_order') {
      result[key] = 0
    } else if (key === 'media_type') {
      result[key] = 'video'
    } else if (key === 'format') {
      result[key] = 'short'
    } else {
      result[key] = ''
    }
  })

  return result
}

function prepareForm(item, section) {
  const result = {}

  section.fields.forEach(([key, , type]) => {
    const value = item?.[key]

    if (type === 'checkbox') {
      result[key] = Number(value) === 1 || value === true
    } else if (type === 'array') {
      result[key] = parseArray(value).join('\n')
    } else {
      result[key] = value ?? ''
    }
  })

  return result
}

function preparePayload(form, section) {
  const result = {}

  section.fields.forEach(([key, , type]) => {
    const value = form[key]

    if (type === 'checkbox') {
      result[key] = value ? 1 : 0
    } else if (type === 'array') {
      result[key] = String(value || '')
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean)
    } else if (type === 'number') {
      result[key] = value === '' ? 0 : Number(value)
    } else {
      result[key] = value
    }
  })

  return result
}

function mediaUrl(url) {
  if (!url) return ''

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }

  return `${API}${url.startsWith('/') ? '' : '/'}${url}`
}

function isVideoUrl(url) {
  return /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(url || '')
}

function HeroShowreel({ request, setError, setNotice }) {

  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(true)
  const [ready, setReady] = useState(false)


  // FETCH EXISTING SHOWREEL

  useEffect(() => {

    let active = true

    request('/api/admin/site-content/hero_showreel')

      .then(result => {

        if (!active) return

        const raw = result.data?.content

        const content =
          typeof raw === 'string'
            ? JSON.parse(raw)
            : raw

        setUrl(content?.video_url || '')
        setReady(true)

      })

      .catch(err => {

        if (!active) return

        if (err.message === 'Site content not found') {
          setReady(true)
        } else {
          setError(err.message)
        }

      })

      .finally(() => {
        if (active) setBusy(false)
      })

    return () => {
      active = false
    }

  }, [request, setError])



  // UPLOAD SHOWREEL VIDEO

  async function upload(file) {

    if (!file) return

    const allowedTypes = [
      'video/mp4',
      'video/webm'
    ]

    if (
      !allowedTypes.includes(file.type) ||
      file.size > 500 * 1024 * 1024
    ) {

      setError(
        'Choose an MP4 or WebM video up to 500 MB.'
      )

      return
    }

    setBusy(true)
    setError('')
    setNotice('')

    try {

      const body = new FormData()

      body.append('file', file)

      const result = await request(
        '/api/admin/upload',
        {
          method: 'POST',
          body
        }
      )

      if (!result.url) {
        throw new Error(
          'Upload did not return a URL.'
        )
      }

      setUrl(result.url)

      setNotice(
        'Video uploaded. Click Save Changes to publish it.'
      )

    } catch (err) {

      setError(err.message)

    } finally {

      setBusy(false)

    }

  }



  // SAVE SHOWREEL IN DATABASE

async function save() {

  setBusy(true)
  setError('')
  setNotice('')

  try {

    const result = await request(
      '/api/admin/site-content/hero_showreel',
      {
        method: 'PUT',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          content: {
            video_url: url
          }
        })
      }
    )

    console.log('Showreel save response:', result)

    if (!result.success) {
      throw new Error(
        result.message || 'Unable to save showreel'
      )
    }

    setNotice('Showreel saved successfully!')

    alert('Showreel saved successfully!')

  } catch (err) {

    console.error('Showreel save error:', err)

    setError(err.message)

    alert('Save failed: ' + err.message)

  } finally {

    setBusy(false)

  }

}



  // ADMIN PANEL UI

  return (

    <section className="admin-content">

      <div className="admin-section-heading">

        <div>

          <h3>Hero Showreel</h3>

          <p>
            Upload or replace the homepage video.
          </p>

        </div>

      </div>


      <div className="admin-upload-field hero-admin-upload">

        <label className="admin-upload-btn">

          {busy
            ? 'Please wait...'
            : 'Choose showreel video'
          }

          <input
            type="file"
            accept="video/mp4,video/webm"
            disabled={busy || !ready}

            onChange={e => {

              const file = e.target.files?.[0]

              e.target.value = ''

              upload(file)

            }}
          />

        </label>


        <p>
          MP4 / WebM · Maximum 500 MB
        </p>


        {/* VIDEO PREVIEW */}

        {url && (

          <video
            key={url}
            src={mediaUrl(url)}
            controls
            playsInline
            preload="metadata"
          />

        )}


        {/* ACTION BUTTONS */}

        <div className="hero-admin-actions">

          <button
  type="button"
  className="admin-primary-btn"
  disabled={busy || !ready}
  onClick={() => save()}
>
  {busy ? 'Please wait...' : 'Save Changes'}
</button>


          <button
            type="button"
            className="admin-primary-btn"
            disabled={busy || !ready || !url}

            onClick={() => {

              setUrl('')

              setNotice(
                'Click Save Changes to remove the showreel.'
              )

            }}
          >
            Remove video
          </button>

        </div>

      </div>

    </section>

  )

}


/* ========================================
   NICHES MANAGEMENT
======================================== */

function NichesManager({ request, setError, setNotice }) {

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [ready, setReady] = useState(false)

  // LOAD NICHES FROM DATABASE

  useEffect(() => {

    let active = true

    async function loadNiches() {

      try {

        const result = await request(
          '/api/admin/site-content/niches'
        )

        const raw = result.data?.content

        const parsed =
          typeof raw === 'string'
            ? JSON.parse(raw)
            : raw

        if (!Array.isArray(parsed)) {
          throw new Error('Invalid niches data')
        }

        if (active) {
          setItems(parsed)
          setReady(true)
        }

      } catch (err) {

        if (active) setError(err.message)

      } finally {

        if (active) setLoading(false)

      }

    }

    loadNiches()

    return () => {
      active = false
    }

  }, [request, setError])


  // ADD NEW NICHE

  function addNiche() {

    setItems(current => [

      ...current,

      {
        id: Date.now(),
        name: '',
        heading: '',
        description: '',
        image_url: '',
        art: 'Talking Heads',
        sort_order: current.length + 1,
        is_published: 1
      }

    ])

  }


  // UPDATE NICHE FIELD

  function updateNiche(index, field, value) {

    setItems(current =>
      current.map((item, i) =>
        i === index
          ? { ...item, [field]: value }
          : item
      )
    )

  }


  // DELETE NICHE

  function deleteNiche(index) {

    const confirmed = window.confirm(
      'Are you sure you want to delete this niche?'
    )

    if (!confirmed) return

    setItems(current =>
      current.filter((_, i) => i !== index)
    )

    setNotice(
      'Niche removed. Click Save Changes to publish.'
    )

  }


  // UPLOAD NICHE IMAGE

  async function uploadImage(index, file) {

    if (!file) return

    if (!file.type.startsWith('image/')) {

      setError('Please select an image file.')
      return

    }

    setUploading(true)
    setError('')
    setNotice('')

    try {

      const body = new FormData()

      body.append('file', file)

      const result = await request(
        '/api/admin/upload',
        {
          method: 'POST',
          body
        }
      )

      if (!result.url) {
        throw new Error('Image upload failed')
      }

      updateNiche(
        index,
        'image_url',
        result.url
      )

      setNotice(
        'Image uploaded. Click Save Changes.'
      )

    } catch (err) {

      setError(err.message)

    } finally {

      setUploading(false)

    }

  }


  // SAVE ALL NICHES

  async function saveNiches() {

    if (!ready || uploading || saving) return

    setError('')
    setNotice('')

    const invalid = items.some(item =>
      !String(item.name || '').trim() ||
      !String(item.heading || '').trim() ||
      !String(item.description || '').trim()
    )

    if (invalid) {

      setError(
        'Please fill niche name, heading and description.'
      )

      return

    }

    setSaving(true)

    try {

      const content = items.map((item, index) => ({

        ...item,

        name: item.name.trim(),

        heading: item.heading.trim(),

        description: item.description.trim(),

        sort_order: Number(
          item.sort_order ?? index + 1
        ),

        is_published:
          Number(item.is_published ?? 1) === 1
            ? 1
            : 0

      }))

      await request(
        '/api/admin/site-content/niches',
        {
          method: 'PUT',

          body: JSON.stringify({
            content
          })
        }
      )

      setItems(content)

      setNotice(
        'Niches saved successfully!'
      )

    } catch (err) {

      setError(err.message)

    } finally {

      setSaving(false)

    }

  }


  if (loading) {

    return (
      <section className="admin-content">
        <p>Loading niches...</p>
      </section>
    )

  }


  if (!ready) {

    return (
      <section className="admin-content">
        <p>Unable to load niches. Please refresh.</p>
      </section>
    )

  }


  const busy = saving || uploading


  return (

    <section className="admin-content">

      <div className="admin-section-heading">

        <div>

          <div className="admin-eyebrow">
            CONTENT MANAGEMENT
          </div>

          <h3>Niches</h3>

          <p>
            Manage niche cards displayed on the homepage.
          </p>

        </div>

        <button
          type="button"
          className="admin-primary-btn"
          onClick={addNiche}
          disabled={busy}
        >
          + Add New Niche
        </button>

      </div>


      <div className="admin-niches-grid">

        {items.map((item, index) => (

          <article
            className="admin-niche-card"
            key={item.id ?? index}
          >

            <div className="admin-niche-header">

              <h3>
                {item.name || 'New Niche'}
              </h3>

              <button
                type="button"
                className="admin-niche-delete"
                disabled={busy}
                onClick={() => deleteNiche(index)}
              >
                Delete
              </button>

            </div>


            <fieldset
              disabled={busy}
              style={{
                border: 0,
                padding: 0,
                margin: 0,
                minWidth: 0
              }}
            >

              {/* NICHE NAME */}

              <div className="admin-form-field">

                <label>Niche Name</label>

                <input
                  value={item.name || ''}
                  placeholder="Enter niche name"
                  onChange={e =>
                    updateNiche(
                      index,
                      'name',
                      e.target.value
                    )
                  }
                />

              </div>


              {/* HEADING */}

              <div className="admin-form-field">

                <label>Heading</label>

                <input
                  value={item.heading || ''}
                  placeholder="Enter card heading"
                  onChange={e =>
                    updateNiche(
                      index,
                      'heading',
                      e.target.value
                    )
                  }
                />

              </div>


              {/* DESCRIPTION */}

              <div className="admin-form-field">

                <label>Description</label>

                <textarea
                  rows={3}
                  value={item.description || ''}
                  placeholder="Enter description"
                  onChange={e =>
                    updateNiche(
                      index,
                      'description',
                      e.target.value
                    )
                  }
                />

              </div>


              {/* NICHE IMAGE */}

              <div className="admin-form-field">

                <label>Niche Image</label>

                <input
                  value={item.image_url || ''}
                  placeholder="Image URL"
                  onChange={e =>
                    updateNiche(
                      index,
                      'image_url',
                      e.target.value
                    )
                  }
                />

                <label className="admin-upload-btn">

                  {uploading
                    ? 'Uploading...'
                    : 'Upload Image'}

                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => {

                      const file = e.target.files?.[0]

                      e.target.value = ''

                      uploadImage(index, file)

                    }}
                  />

                </label>


                {item.image_url && (

                  <div className="admin-niche-preview">

                    <img
                      src={mediaUrl(item.image_url)}
                      alt={item.name}
                    />

                    <button
                      type="button"
                      className="admin-niche-delete"
                      onClick={() =>
                        updateNiche(
                          index,
                          'image_url',
                          ''
                        )
                      }
                    >
                      Remove Image
                    </button>

                  </div>

                )}

              </div>


              {/* DEFAULT ILLUSTRATION */}

              <div className="admin-form-field">

                <label>Default Illustration</label>

                <select
                  value={
                    item.art ||
                    item.name ||
                    'Talking Heads'
                  }
                  onChange={e =>
                    updateNiche(
                      index,
                      'art',
                      e.target.value
                    )
                  }
                >

                  <option value="Real Estate">
                    Real Estate
                  </option>

                  <option value="Gaming">
                    Gaming
                  </option>

                  <option value="Talking Heads">
                    Talking Heads
                  </option>

                  <option value="Vlogs">
                    Vlogs
                  </option>

                </select>

              </div>


              {/* DISPLAY ORDER */}

              <div className="admin-form-field">

                <label>Display Order</label>

                <input
                  type="number"
                  min="1"
                  value={item.sort_order ?? index + 1}
                  onChange={e =>
                    updateNiche(
                      index,
                      'sort_order',
                      Number(e.target.value)
                    )
                  }
                />

              </div>


              {/* PUBLISH STATUS */}

              <label className="admin-niche-publish">

                <input
                  type="checkbox"
                  checked={
                    Number(item.is_published ?? 1) === 1
                  }
                  onChange={e =>
                    updateNiche(
                      index,
                      'is_published',
                      e.target.checked ? 1 : 0
                    )
                  }
                />

                Published on website

              </label>

            </fieldset>

          </article>

        ))}

      </div>


      {items.length === 0 && (
        <p>No niches added yet.</p>
      )}


      <div className="admin-niche-save">

        <button
          type="button"
          className="admin-primary-btn"
          onClick={saveNiches}
          disabled={busy}
        >
          {saving
            ? 'Saving...'
            : 'Save Changes'}
        </button>

      </div>

    </section>

  )

}


export default function Admin({ onExit }) {
  const [token, setToken] = useState(
    () => localStorage.getItem('prime-admin-token') || ''
  )

  const [admin, setAdmin] = useState(null)
  const [active, setActive] = useState('dashboard')
  const [data, setData] = useState({})
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [login, setLogin] = useState({
    email: '',
    password: '',
  })

  const [loginLoading, setLoginLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [thumbnailFormatFilter, setThumbnailFormatFilter] = useState('all')
  const [uploading, setUploading] = useState('')

  const [categoryData, setCategoryData] = useState({
  short: [],
  long: [],
})

const [categoryReady, setCategoryReady] = useState(false)

const [categorySaving, setCategorySaving] = useState(false)

const [categoryModal, setCategoryModal] = useState({
  open: false,
  mode: 'add',
  format: 'short',
  oldName: '',
  name: '',
})

const [categoryModalError, setCategoryModalError] =
  useState('')

const categoryKey =
  active === 'projects'
    ? 'project_categories'
    : active === 'thumbnails'
      ? 'thumbnail_categories'
      : null

  const authHeaders = useMemo(
    () => ({
      Authorization: `Bearer ${token}`,
    }),
    [token]
  )

  const request = useCallback(async (path, options = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        ...(options.body instanceof FormData
          ? {}
          : { 'Content-Type': 'application/json' }),
        ...authHeaders,
        ...options.headers,
      },
    })

    const result = await response.json().catch(() => ({}))

    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('prime-admin-token')
        setToken('')
        setAdmin(null)
      }

      throw new Error(result.message || 'Something went wrong.')
    }

    return result
  }, [authHeaders])

  // LOAD DYNAMIC CATEGORIES

useEffect(() => {
  setCategoryReady(false)
  setCategoryData({ short: [], long: [] })

  if (!token || !categoryKey) return

  let mounted = true

  request(`/api/admin/site-content/${categoryKey}`)
    .then((result) => {
      const raw = result.data?.content

      const content =
        typeof raw === 'string'
          ? JSON.parse(raw)
          : raw

      if (mounted) {
        setCategoryData({
          short: content?.short || [],
          long: content?.long || [],
        })

        setCategoryReady(true)
      }
    })
    .catch((err) => {
      if (mounted) setError(err.message)
    })

  return () => {
    mounted = false
  }
}, [token, categoryKey, request])


// GET CATEGORY OPTIONS

function getCategoryOptions(selectedFormat) {
  const existing = (data[active] || [])
    .filter((item) => item.format === selectedFormat)
    .map((item) => item.niche)
    .filter(Boolean)

  return [
    ...new Set([
      ...(categoryData[selectedFormat] || []),
      ...existing,
    ]),
  ]
}


// OPEN ADD CATEGORY MODAL

function addCategory(selectedFormat) {
  if (!categoryKey || !categoryReady || categorySaving) return

  setCategoryModalError('')

  setCategoryModal({
    open: true,
    mode: 'add',
    format: selectedFormat,
    oldName: '',
    name: '',
  })
}


// OPEN EDIT CATEGORY MODAL

function editCategory(selectedFormat, categoryName) {
  if (!categoryReady || categorySaving) return

  setCategoryModalError('')

  setCategoryModal({
    open: true,
    mode: 'edit',
    format: selectedFormat,
    oldName: categoryName,
    name: categoryName,
  })
}


// OPEN DELETE CATEGORY MODAL

function deleteCategory(selectedFormat, categoryName) {
  if (!categoryReady || categorySaving) return

  setCategoryModalError('')

  setCategoryModal({
    open: true,
    mode: 'delete',
    format: selectedFormat,
    oldName: categoryName,
    name: categoryName,
  })
}


// CLOSE CATEGORY MODAL

function closeCategoryModal() {
  if (categorySaving) return

  setCategoryModalError('')

  setCategoryModal({
    open: false,
    mode: 'add',
    format: 'short',
    oldName: '',
    name: '',
  })
}

async function saveCategory(event) {
  event.preventDefault()

  if (!categoryKey || categorySaving) return

  const { mode, format, oldName } = categoryModal
  const name = categoryModal.name.trim()

  setCategoryModalError('')

  const existing = getCategoryOptions(format)

  const linkedItems = (data[active] || []).filter(
    (item) =>
      item.format === format &&
      item.niche?.toLowerCase() === oldName.toLowerCase()
  )

  if (mode !== 'delete') {
    if (!name) {
      setCategoryModalError('Please enter a category name.')
      return
    }

    if (name.length > 100) {
      setCategoryModalError('Maximum 100 characters allowed.')
      return
    }

    if (name.toLowerCase() === 'all') {
      setCategoryModalError('All is a reserved category name.')
      return
    }

    const duplicate = existing.some(
      (item) =>
        item.toLowerCase() === name.toLowerCase() &&
        !(mode === 'edit' && item === oldName)
    )

    if (duplicate) {
      setCategoryModalError('This category already exists.')
      return
    }
  }

  if (mode === 'delete' && linkedItems.length > 0) {
    setCategoryModalError(
      `This category contains ${linkedItems.length} item(s). Move them to another category before deleting.`
    )
    return
  }


  let updatedCategories = [
    ...(categoryData[format] || []),
  ]

  if (mode === 'add') {
    updatedCategories.push(name)
  }

  if (mode === 'edit') {
    updatedCategories = updatedCategories.filter(
      (item) => item !== oldName
    )

    updatedCategories.push(name)
  }

  if (mode === 'delete') {
    updatedCategories = updatedCategories.filter(
      (item) => item !== oldName
    )
  }

  const updated = {
    ...categoryData,
    [format]: [...new Set(updatedCategories)],
  }

  setCategorySaving(true)

  try {
    if (mode === 'edit') {

      const result = await request(
        `/api/admin/categories/${categoryKey}/rename`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            format: format,
            oldName: oldName,
            newName: name,
          }),
        }
      )

      setCategoryData(result.data || updated)

          await loadAdmin()

        } else if (mode === 'delete') {

          const result = await request(
            `/api/admin/categories/${categoryKey}`,
            {
              method: 'DELETE',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                format: format,
                name: oldName,
              }),
            }
          )

          setCategoryData(result.data || updated)

          await loadAdmin()

        } else {

      await request(
        `/api/admin/site-content/${categoryKey}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            content: updated,
          }),
        }
      )

      setCategoryData(updated)

    }

    if (modalOpen && (form.format || 'short') === format) {
      setForm((current) => ({
        ...current,
        niche:
          mode === 'delete'
            ? current.niche === oldName
              ? ''
              : current.niche
            : name,
      }))
    }

    setCategoryModal((current) => ({
      ...current,
      open: false,
    }))

    setNotice(
      mode === 'add'
        ? 'Category added successfully.'
        : mode === 'edit'
          ? 'Category updated successfully.'
          : 'Category deleted successfully.'
    )

  } catch (err) {
    setCategoryModalError(err.message)

  } finally {
    setCategorySaving(false)
  }
}
  const loadAdmin = useCallback(async () => {
    if (!token) return

    try {
      const result = await request('/api/auth/me')
      setAdmin(result.admin)
    } catch (err) {
      setError(err.message)
    }
  }, [token, request])

  const loadResource = useCallback(async (resource) => {
    setLoading(true)
    setError('')

    try {
      const result = await request(`/api/admin/${resource}`)

      setData((current) => ({
        ...current,
        [resource]: result.data || [],
      }))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [request])

  const loadBookings = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const result = await request('/api/admin/bookings')
      setBookings(result.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [request])

  useEffect(() => {
    if (token) loadAdmin()
  }, [token, loadAdmin])

  useEffect(() => {
    if (!token) return

    if (SECTIONS[active]) {
      loadResource(active)
    } else if (active === 'bookings') {
      loadBookings()
    }
  }, [active, token, loadResource, loadBookings])

  useEffect(() => {
    if (!token || active !== 'dashboard') return

    Object.keys(SECTIONS).forEach((resource) => {
      loadResource(resource)
    })

    loadBookings()
  }, [token, active, loadResource, loadBookings])

  async function handleLogin(event) {
    event.preventDefault()
    setLoginLoading(true)
    setError('')

    try {
      const response = await fetch(`${API}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(login),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Login failed.')
      }

      localStorage.setItem('prime-admin-token', result.token)

      setToken(result.token)
      setAdmin(result.admin)
      setActive('dashboard')

      setLogin({
        email: '',
        password: '',
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoginLoading(false)
    }
  }

  function logout() {
    localStorage.removeItem('prime-admin-token')

    setToken('')
    setAdmin(null)
    setData({})
    setBookings([])
    setActive('dashboard')
    setNotice('')
    setError('')
  }

  function openAdd() {
    const section = SECTIONS[active]

    setEditing(null)
    setForm(getInitialForm(section))
    setModalOpen(true)
    setError('')
  }

  function openEdit(item) {
    const section = SECTIONS[active]

    setEditing(item)
    setForm(prepareForm(item, section))
    setModalOpen(true)
    setError('')
  }

  function closeModal() {
    if (saving || uploading) return

    setModalOpen(false)
    setEditing(null)
    setForm({})
  }

  function updateField(key, value) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }))
  }

  async function uploadFile(key, file) {
    if (!file) return

    setUploading(key)
    setError('')
    setNotice('')

    try {
      const body = new FormData()
      body.append('file', file)

      const result = await request('/api/admin/upload', {
        method: 'POST',
        body,
      })

      if (!result.url) {
        throw new Error('Upload completed but file URL was not returned.')
      }

      updateField(key, result.url)
      setNotice('File uploaded successfully. Save changes to store it.')
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading('')
    }
  }

  async function saveItem(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      const payload = preparePayload(form, SECTIONS[active])

      const path = editing
        ? `/api/admin/${active}/${editing.id}`
        : `/api/admin/${active}`

      await request(path, {
        method: editing ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      })

      setModalOpen(false)
      setEditing(null)

      setNotice(
        editing
          ? 'Changes saved successfully.'
          : 'New item added successfully.'
      )

      await loadResource(active)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function deleteItem(item) {
    const section = SECTIONS[active]

    const label =
      item.title ||
      item.name ||
      item.client_name ||
      `#${item.id}`

    if (!window.confirm(`Delete "${label}" permanently?`)) return

    try {
      await request(`/api/admin/${active}/${item.id}`, {
        method: 'DELETE',
      })

      setNotice(`${section.singular} deleted successfully.`)
      await loadResource(active)
    } catch (err) {
      setError(err.message)
    }
  }

  async function togglePublish(item) {
    try {
      await request(`/api/admin/${active}/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          is_published: Number(item.is_published) === 1 ? 0 : 1,
        }),
      })

      setNotice('Publish status updated.')
      await loadResource(active)
    } catch (err) {
      setError(err.message)
    }
  }

  async function updateBookingStatus(id, status) {
    try {
      await request(`/api/admin/bookings/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })

      setNotice('Booking status updated.')
      await loadBookings()
    } catch (err) {
      setError(err.message)
    }
  }

  async function deleteBooking(booking) {
    if (
      !window.confirm(
        `Delete booking from ${booking.name || 'this client'}?`
      )
    ) {
      return
    }

    try {
      await request(`/api/admin/bookings/${booking.id}`, {
        method: 'DELETE',
      })

      setNotice('Booking deleted.')
      await loadBookings()
    } catch (err) {
      setError(err.message)
    }
  }

  const allItems = Object.values(data).flat()

  const publishedCount = allItems.filter(
    (item) => Number(item.is_published) === 1
  ).length

  const newBookings = bookings.filter(
    (item) => (item.status || EMPTY_BOOKING_STATUS) === 'new'
  ).length

  const filteredItems = (data[active] || []).filter((item) => {
    const matchesSearch = JSON.stringify(item)
      .toLowerCase()
       .includes(search.toLowerCase())
    
    const matchesFormat =
      active !== 'thumbnails' ||
      thumbnailFormatFilter === 'all' ||
      (item.format || '') === thumbnailFormatFilter
    
    return matchesSearch && matchesFormat
  })

  if (!token) {
    return (
      <main className="admin-login-page">
        <div className="admin-login-glow" />

        <form className="admin-login-card" onSubmit={handleLogin}>
          <div className="admin-brand-mark">
            P<span>.</span>
          </div>

          <div className="admin-eyebrow">PRIME PRODUCTIONS</div>

          <h1>
            Welcome <span>back.</span>
          </h1>

          <p>Sign in to manage your creative studio.</p>

          {error && (
            <div className="admin-alert error">
              {error}
            </div>
          )}

          <label htmlFor="admin-email">Email address</label>

          <input
            id="admin-email"
            type="email"
            placeholder="admin@example.com"
            value={login.email}
            onChange={(event) =>
              setLogin({
                ...login,
                email: event.target.value,
              })
            }
            required
          />

          <label htmlFor="admin-password">Password</label>

          <input
            id="admin-password"
            type="password"
            placeholder="Enter your password"
            value={login.password}
            onChange={(event) =>
              setLogin({
                ...login,
                password: event.target.value,
              })
            }
            required
          />

          <button
            className="admin-primary-btn admin-login-btn"
            disabled={loginLoading}
          >
            {loginLoading
              ? 'Signing in...'
              : 'Sign in to dashboard →'}
          </button>

          <button
            type="button"
            className="admin-back-link"
            onClick={onExit}
          >
            ← Back to website
          </button>
        </form>
      </main>
    )
  }

  return (
    <div className="admin-shell" data-lenis-prevent>
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <div className="admin-original-logo-box">
            <img
              src="/images/Primedit-Final-05.png"
              alt="PrimEdit Productions"
              className="admin-original-logo"
            />
          </div>
        </div>

        <div className="admin-side-label">WORKSPACE</div>

        <nav className="admin-nav">
          {MENU.map((item) => (
            <button
              key={item.id}
              className={active === item.id ? 'active' : ''}
              onClick={() => {
                setActive(item.id)
                setSearch('')
                setError('')
                setNotice('')
              }}
            >
              <span className="admin-nav-icon">
                {item.icon}
              </span>

              {item.label}

              {item.id === 'bookings' && newBookings > 0 && (
                <span className="admin-nav-count">
                  {newBookings}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-user-mini">
            <div className="admin-avatar">
              {(admin?.name || 'A').charAt(0).toUpperCase()}
            </div>

            <div className="admin-user-info">
              <strong>{admin?.name || 'Administrator'}</strong>
              <small>Administrator</small>
            </div>
          </div>

          <button
            className="admin-logout-btn"
            onClick={logout}
          >
            ↪ Sign out
          </button>

          <button
            className="admin-back-link side-back"
            onClick={onExit}
          >
            ← View website
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-top-eyebrow">
              PRIME PRODUCTIONS / ADMIN
            </span>

            <h2>
              {active === 'dashboard'
                ? 'Dashboard'
                : active === 'website-manager'
                  ? 'Website Manager'
                : active === 'custom-plans'
                  ? 'Custom Plans'
                : active === 'bookings'
                  ? 'Bookings'
                : active === 'showreel'
                  ? 'Hero Showreel'
                  : active === 'niches'
                    ? 'Niches'
                    : SECTIONS[active]?.title}
            </h2>
          </div>

          <div className="admin-top-right">
            <span className="admin-live-dot">
              System online
            </span>

            <div className="admin-top-avatar">
              {(admin?.name || 'A').charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {error && (
          <div className="admin-alert error admin-main-alert">
            {error}
            <button onClick={() => setError('')}>×</button>
          </div>
        )}

        {notice && (
          <div className="admin-alert success admin-main-alert">
            {notice}
            <button onClick={() => setNotice('')}>×</button>
          </div>
        )}

        {active === 'dashboard' && (
          <section className="admin-content">
            <div className="admin-welcome">
              <div>
                <div className="admin-eyebrow">
                  YOUR CREATIVE CONTROL ROOM
                </div>

                <h1>
                  Make it <span>matter.</span>
                </h1>

                <p>
                  Manage your website content, projects and client
                  enquiries from one place.
                </p>
              </div>

              <div className="admin-welcome-art admin-brand-art">

                <div className="admin-brand-aura" />

                <img
                  src="/images/Primedit-Final-05.png"
                  alt="PrimEdit Productions"
                  className="admin-welcome-logo"
                />

              </div>
            </div>

            <div className="admin-stat-grid">
              <div className="admin-stat-card">
                <span>Total content</span>
                <strong>{allItems.length}</strong>
                <small>Across all sections</small>
              </div>

              <div className="admin-stat-card">
                <span>Published items</span>
                <strong>{publishedCount}</strong>
                <small>Visible content entries</small>
              </div>

              <div className="admin-stat-card">
                <span>Total enquiries</span>
                <strong>{bookings.length}</strong>
                <small>Client booking requests</small>
              </div>

              <div className="admin-stat-card">
                <span>New enquiries</span>
                <strong>{newBookings}</strong>
                <small>Need your attention</small>
              </div>
            </div>

            <BookingRevenue bookings={bookings} />

            <div className="admin-dashboard-heading">
              <div>
                <div className="admin-eyebrow">QUICK ACCESS</div>
                <h3>Manage your website</h3>
              </div>
            </div>

            <div className="admin-quick-grid">
              {MENU.filter(
                (item) => item.id !== 'dashboard'
              ).map((item) => (
                <button
                  className="admin-quick-card"
                  key={item.id}
                  onClick={() => setActive(item.id)}
                >
                  <span className="admin-quick-icon">
                    {item.icon}
                  </span>

                  <strong>{item.label}</strong>

                  <small>
                    {item.id === 'bookings'
                      ? `${bookings.length} enquiries`
                      : item.id === 'custom-plans'
                        ? 'View custom plan requests'
                      : item.id === 'showreel'
                        ? 'Manage homepage video'
                        : `${(data[item.id] || []).length} entries`}
                  </small>

                  <span className="admin-quick-arrow">↗</span>
                </button>
              ))}
            </div>

            <div className="admin-note">
              <span>✦</span>

              <div>
                <strong>
                  Changes are saved to your database
                </strong>

                <p>
                  Use the sections on the left to add, edit,
                  publish or remove website content.
                </p>
              </div>
            </div>
          </section>
        )}

        {active === 'website-manager' && (

          <WebsiteManager
            request={request}
            setError={setError}
            setNotice={setNotice}
          />

        )}

        {active === 'showreel' && (

  <HeroShowreel
    request={request}
    setError={setError}
    setNotice={setNotice}
  />
)}

{active === 'niches' && (

  <NichesManager
    request={request}
    setError={setError}
    setNotice={setNotice}
  />

)}
        {SECTIONS[active] && (
          <section className="admin-content">
            <div className="admin-section-heading">
              <div>
                <div className="admin-eyebrow">
                  CONTENT MANAGEMENT
                </div>

                <h3>{SECTIONS[active].title}</h3>

                <p>{SECTIONS[active].description}</p>
              </div>

              <button
                className="admin-primary-btn"
                onClick={openAdd}
              >
                ＋ Add {SECTIONS[active].singular}
              </button>
            </div>

            {/* DYNAMIC CATEGORY MANAGEMENT */}

            {(active === 'projects' ||
              active === 'thumbnails') && (

              <div className="admin-category-manager">

                <h3>Manage Categories</h3>

                {['short', 'long'].map((itemFormat) => (

                  <div
                    className="admin-category-group"
                    key={itemFormat}
                  >

                    <div className="admin-category-heading">

                      <h4>
                        {active === 'thumbnails'
                          ? itemFormat === 'short'
                            ? 'Vertical (9:16)'
                            : 'Horizontal (16:9)'
                          : itemFormat === 'short'
                            ? 'Short Form'
                            : 'Long Form'}
                      </h4>

                      <button
                        type="button"
                        className="admin-primary-btn"
                        disabled={!categoryReady || categorySaving}
                        onClick={() => addCategory(itemFormat)}
                      >
                        + Add Category
                      </button>

                    </div>

                    <div className="admin-category-list">

                      {getCategoryOptions(itemFormat).map(
                        (category) => (

                          <div
                            className="admin-category-chip"
                            key={category}
                          >
                            <span className="admin-category-name">
                              {category}
                            </span>

                            <div className="admin-category-actions">

                              <button
                                type="button"
                                className="admin-category-edit"
                                title="Edit Category"
                                disabled={!categoryReady || categorySaving}
                                onClick={() =>
                                  editCategory(itemFormat, category)
                                }
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                className="admin-category-delete"
                                title="Delete Category"
                                disabled={!categoryReady || categorySaving}
                                onClick={() =>
                                  deleteCategory(itemFormat, category)
                                }
                              >
                                Delete
                              </button>

                            </div>
                          </div>

                        )
                      )}

                    </div>

                  </div>

                ))}

              </div>

            )}

            <div className="admin-table-toolbar">
              <input
                type="search"
                placeholder={`Search ${SECTIONS[active].title.toLowerCase()}...`}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              {active === 'thumbnails' && (
                <select
                  className="admin-booking-status"
                  value={thumbnailFormatFilter}
                  onChange={(event) =>
                    setThumbnailFormatFilter(event.target.value)
                  }
                >
                  <option value="all">All Formats</option>
                  <option value="short">Short Form (9:16)</option>
                  <option value="long">Long Form (16:9)</option>
                  <option value="">Unassigned</option>
                </select>
              )}

              <button
                className="admin-secondary-btn"
                onClick={() => loadResource(active)}
              >
                ↻ Refresh
              </button>
            </div>

            {loading ? (
              <div className="admin-empty">
                Loading content...
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="admin-empty">
                <span>▣</span>

                <strong>No content found</strong>

                <p>
                  Add your first{' '}
                  {SECTIONS[active].singular.toLowerCase()}
                  {' '}to get started.
                </p>

                <button
                  className="admin-primary-btn"
                  onClick={openAdd}
                >
                  ＋ Add item
                </button>
              </div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Content</th>
                      <th>Details</th>
                      <th>Visibility</th>
                      <th>Order</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredItems.map((item) => {
                      const title =
                        item.title ||
                        item.name ||
                        item.client_name ||
                        `Item #${item.id}`

                      const subtitle =
                        item.niche ||
                        item.client_role ||
                        item.format ||
                        item.description ||
                        ''

                      const image =
                        item.thumbnail_url ||
                        item.image_url ||
                        item.after_image ||
                        ''

                      return (
                        <tr key={item.id}>
                          <td>
                            <div className="admin-table-content">
                              {image ? (
                                <img
                                  src={mediaUrl(image)}
                                  alt=""
                                />
                              ) : (
                                <div className="admin-table-placeholder">
                                  P.
                                </div>
                              )}

                              <div>
                                <strong>{title}</strong>
                                <small>#{item.id}</small>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="admin-muted-cell">
                              {subtitle || '—'}
                            </span>
                          </td>

                          <td>
                            <button
                              className={`admin-status ${
                                Number(item.is_published) === 1
                                  ? 'published'
                                  : 'draft'
                              }`}
                              onClick={() => togglePublish(item)}
                              title="Click to change publish status"
                            >
                              {Number(item.is_published) === 1
                                ? '● Published'
                                : '○ Draft'}
                            </button>
                          </td>

                          <td>{item.sort_order ?? 0}</td>

                          <td>
                            <div className="admin-row-actions">
                              <button onClick={() => openEdit(item)}>
                                Edit
                              </button>

                              <button
                                className="delete"
                                onClick={() => deleteItem(item)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {active === 'custom-plans' && (

  <CustomPlanRequests request={request} />

)}

        {active === 'bookings' && (
          <section className="admin-content">
            <div className="admin-section-heading">
              <div>
                <div className="admin-eyebrow">
                  CLIENT ENQUIRIES
                </div>

                <h3>Booking requests</h3>

                <p>
                  Review enquiries and update their progress.
                </p>
              </div>

              <button
                className="admin-secondary-btn"
                onClick={loadBookings}
              >
                ↻ Refresh
              </button>
            </div>

            {loading ? (
              <div className="admin-empty">
                Loading bookings...
              </div>
            ) : bookings.length === 0 ? (
              <div className="admin-empty">
                <span>▤</span>

                <strong>No bookings yet</strong>

                <p>
                  New website enquiries will appear here.
                </p>
              </div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table booking-table">
                  <thead>
                    <tr>
                      <th>Client</th>
                      <th>Contact number</th>
                      <th>Email Address</th>
                      <th>Service</th>
                      <th>Date / Time</th>
                      <th>Note</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                 <tbody>
  {bookings.map((booking) => (
    <tr key={booking.id}>
      <td>
        <strong>{booking.name}</strong>
        <small>#{booking.id}</small>
      </td>

      <td>{booking.contact || '—'}</td>
      <td>{booking.email || '—'}</td>
      <td>{booking.service || '—'}</td>

      <td>
        {booking.booking_date || '—'}
        <small>
          {booking.booking_time || ''}
        </small>
      </td>

      <td className="admin-booking-note">
        {booking.note || '—'}
      </td>

      <td>
        <select
          className="admin-booking-status"
          value={booking.status || EMPTY_BOOKING_STATUS}
          onChange={(event) =>
            updateBookingStatus(
              booking.id,
              event.target.value
            )
          }
        >
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="in_progress">In progress</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </td>

      <td>
        <button
          className="admin-delete-text"
          onClick={() => deleteBooking(booking)}
        >
          Delete
        </button>
      </td>
    </tr>
  ))}
</tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>

      {/* CATEGORY MANAGEMENT MODAL */}

      {categoryModal.open && (

        <div
          className="admin-modal-backdrop admin-category-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeCategoryModal()
            }
          }}
        >

          <form
            className="admin-modal admin-category-modal"
            onSubmit={saveCategory}
          >

            <div className="admin-modal-head">

              <div>
                <div className="admin-eyebrow">
                  CATEGORY MANAGEMENT
                </div>

                <h3>
                  {categoryModal.mode === 'add'
                    ? 'Add New Category'
                    : categoryModal.mode === 'edit'
                      ? 'Edit Category'
                      : 'Delete Category'}
                </h3>
              </div>

              <button
                type="button"
                className="admin-modal-close"
                onClick={closeCategoryModal}
                disabled={categorySaving}
              >
                ×
              </button>

            </div>

            {categoryModal.mode === 'delete' ? (

              <div className="admin-category-delete-message">

                <h4>
                  Delete "{categoryModal.oldName}"?
                </h4>

                <p>
                  Are you sure you want to delete this category?
                  This action cannot be undone.
                </p>

                <p>
                  Categories containing projects or thumbnails
                  cannot be deleted.
                </p>

              </div>

            ) : (

              <div className="admin-category-form">

                <div className="admin-form-field">

                  <label>Format</label>

                  <input
                    type="text"
                    readOnly
                    value={
                      active === 'thumbnails'
                        ? categoryModal.format === 'short'
                          ? 'Vertical (9:16)'
                          : 'Horizontal (16:9)'
                        : categoryModal.format === 'short'
                          ? 'Short Form (9:16)'
                          : 'Long Form (16:9)'
                    }
                  />

                </div>

                <div className="admin-form-field">

                  <label htmlFor="category-name">
                    Category Name
                  </label>

                  <input
                    id="category-name"
                    type="text"
                    placeholder="Enter category name"
                    value={categoryModal.name}
                    maxLength={100}
                    autoFocus
                    required
                    disabled={categorySaving}
                    onChange={(event) => {
                      setCategoryModalError('')

                      setCategoryModal((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }}
                  />

                </div>

              </div>

            )}

            {categoryModalError && (
              <div className="admin-alert error">
                {categoryModalError}
              </div>
            )}

            <div className="admin-modal-actions">

              <button
                type="button"
                className="admin-secondary-btn"
                onClick={closeCategoryModal}
                disabled={categorySaving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className={
                  categoryModal.mode === 'delete'
                    ? 'admin-category-confirm-delete'
                    : 'admin-primary-btn'
                }
                disabled={categorySaving}
              >

                {categorySaving
                  ? 'Processing...'
                  : categoryModal.mode === 'add'
                    ? 'Add Category'
                    : categoryModal.mode === 'edit'
                      ? 'Save Changes'
                      : 'Delete Category'}

              </button>

            </div>

          </form>

        </div>

      )}

      {modalOpen && SECTIONS[active] && (
        <div
          className="admin-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal()
            }
          }}
        >
          <form
            className="admin-modal"
            onSubmit={saveItem}
          >
            <div className="admin-modal-head">
              <div>
                <div className="admin-eyebrow">
                  {editing ? 'EDIT CONTENT' : 'NEW CONTENT'}
                </div>

                <h3>
                  {editing ? 'Edit' : 'Add'}{' '}
                  {SECTIONS[active].singular}
                </h3>
              </div>

              <button
                type="button"
                className="admin-modal-close"
                onClick={closeModal}
              >
                ×
              </button>
            </div>

            <div className="admin-form-grid">
              {SECTIONS[active].fields.map(
                ([key, label, type]) => (
                  <div
                    className={`admin-form-field ${
                      type === 'textarea' ||
                      type === 'array' ||
                      type === 'upload'
                        ? 'wide'
                        : ''
                    }`}
                    key={key}
                  >
                    {type === 'checkbox' ? (
                      <label className="admin-checkbox-label">
                        <input
                          type="checkbox"
                          checked={Boolean(form[key])}
                          onChange={(event) =>
                            updateField(
                              key,
                              event.target.checked
                            )
                          }
                        />

                        <span>{label}</span>
                      </label>
                    ) : (
                      <>
                        <label htmlFor={`field-${key}`}>
                          {label}
                        </label>

                        {type === 'category' ? (

                          <div className="admin-category-input">

                            <select
                              id={`field-${key}`}
                              value={form[key] || ''}
                              required
                              onChange={(event) =>
                                updateField(key, event.target.value)
                              }
                            >

                              <option value="">Select Category</option>

                              {[
                                ...new Set([
                                  ...getCategoryOptions(form.format || 'short'),
                                  ...(form[key] ? [form[key]] : []),
                                ]),
                              ].map((category) => (

                                <option key={category} value={category}>
                                  {category}
                                </option>

                              ))}

                            </select>

                            <button
                              type="button"
                              className="admin-primary-btn"
                              disabled={!categoryReady || categorySaving}
                              onClick={() => addCategory(form.format || 'short')}
                            >
                              + Add Category
                            </button>

                          </div>

                        ) : type === 'textarea' || type === 'array' ? (
                          <textarea
                            id={`field-${key}`}
                            rows={type === 'array' ? 4 : 3}
                            placeholder={
                              type === 'array'
                                ? 'Enter one item per line'
                                : `Enter ${label.toLowerCase()}`
                            }
                            value={form[key] ?? ''}
                            onChange={(event) =>
                              updateField(
                                key,
                                event.target.value
                              )
                            }
                          />
                        ) : type === 'select' ? (
                          <select
                            id={`field-${key}`}
                            value={form[key] ?? 'short'}
                            onChange={(event) => {
                              const value = event.target.value

                              setForm((current) => ({
                                ...current,
                                [key]: value,
                                ...(key === 'format' ? { niche: '' } : {}),
                              }))
                            }}
                          >
                            <option value="short">
                              {active === 'thumbnails'
                                ? 'Vertical (9:16)'
                                : 'Short Form (9:16)'}
                            </option>

                            <option value="long">
                              {active === 'thumbnails'
                                ? 'Horizontal (16:9)'
                                : 'Long Form (16:9)'}
                            </option>
                          </select>
                        ) : type === 'upload' ? (
                          <div className="admin-upload-field">
                            <input
                              id={`field-${key}`}
                              type="text"
                              placeholder="Paste URL or upload a file"
                              value={form[key] ?? ''}
                              onChange={(event) =>
                                updateField(
                                  key,
                                  event.target.value
                                )
                              }
                            />

                            <label className="admin-upload-btn">
                              {uploading === key
                                ? 'Uploading...'
                                : 'Choose file'}

                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                                disabled={Boolean(uploading)}
                                onChange={(event) => {
                                  uploadFile(
                                    key,
                                    event.target.files?.[0]
                                  )

                                  event.target.value = ''
                                }}
                              />
                            </label>

                            {form[key] && (
                              <div className="admin-upload-preview">
                                <div className="admin-upload-preview-heading">
                                  <strong>
                                    Uploaded file preview
                                  </strong>

                                  <span>
                                    File ready
                                  </span>
                                </div>

                                {isVideoUrl(form[key]) ? (
                                  <video
                                    src={mediaUrl(form[key])}
                                    controls
                                    className="admin-upload-preview-media"
                                  >
                                    Your browser does not support video.
                                  </video>
                                ) : (
                                  <img
                                    src={mediaUrl(form[key])}
                                    alt={`${label} preview`}
                                    className="admin-upload-preview-media"
                                    onError={(event) => {
                                      event.currentTarget.style.display =
                                        'none'
                                    }}
                                  />
                                )}

                                <a
                                  href={mediaUrl(form[key])}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="admin-upload-preview-link"
                                >
                                  Open uploaded file ↗
                                </a>

                                <button
                                  type="button"
                                  className="admin-upload-remove"
                                  onClick={() =>
                                    updateField(key, '')
                                  }
                                >
                                  Remove file
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <input
                            id={`field-${key}`}
                            type={
                              type === 'number'
                                ? 'number'
                                : 'text'
                            }
                            value={form[key] ?? ''}
                            placeholder={`Enter ${label.toLowerCase()}`}
                            onChange={(event) =>
                              updateField(
                                key,
                                event.target.value
                              )
                            }
                          />
                        )}
                      </>
                    )}
                  </div>
                )
              )}
            </div>

            {error && (
              <div className="admin-alert error">
                {error}
              </div>
            )}

            <div className="admin-modal-actions">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={closeModal}
                disabled={saving || Boolean(uploading)}
              >
                Cancel
              </button>

              <button
                className="admin-primary-btn"
                disabled={saving || Boolean(uploading)}
              >
                {saving
                  ? 'Saving...'
                  : editing
                    ? 'Save changes'
                    : 'Add to website'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
// ========================================
// CUSTOM PLAN REQUESTS
// ========================================

function CustomPlanRequests({ request }) {

  const [rows, setRows] = useState([])
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')


  // LOAD CUSTOM PLAN BOOKINGS

  const loadPlans = useCallback(async () => {

    setLoading(true)
    setError('')

    try {

      const result = await request(
        '/api/admin/custom-plans'
      )

      setRows(result.data || [])

    } catch (err) {

      setError(err.message)

    } finally {

      setLoading(false)

    }

  }, [request])


  useEffect(() => {

    loadPlans()

  }, [loadPlans])


  // READ CALCULATOR JSON

  function getDetails(row) {

    const data = row?.calculator_details

    if (!data) return {}

    if (typeof data === 'object') {
      return data
    }

    try {

      return JSON.parse(data) || {}

    } catch {

      return {}

    }

  }


  // PRICE FORMAT

  function money(value, currency = 'INR') {

    if (value === null || value === undefined) {
      return '—'
    }

    try {

      return new Intl.NumberFormat('en-IN', {

        style: 'currency',

        currency,

        maximumFractionDigits: 2

      }).format(Number(value))

    } catch {

      return `${currency} ${value}`

    }

  }


  // DATE FORMAT

  function formatDate(value) {

    if (!value) return '—'

    return String(value).slice(0, 10)

  }


  // SEARCH

  const filteredRows = rows.filter(row => {

    const details = getDetails(row)

    return `

      ${row.name || ''}

      ${row.email || ''}

      ${row.contact || ''}

      ${details.content_type || ''}

    `.toLowerCase().includes(

      search.trim().toLowerCase()

    )

  })


  const details = getDetails(selected)


  // CLOSE MODAL WITH ESCAPE KEY

  useEffect(() => {

    if (!selected) return

    function handleEscape(event) {

      if (event.key === 'Escape') {

        setSelected(null)

      }

    }

    window.addEventListener(
      'keydown',
      handleEscape
    )

    return () => {

      window.removeEventListener(
        'keydown',
        handleEscape
      )

    }

  }, [selected])


  // DETAILS ROW COMPONENT

  function DetailRows({ items }) {

    return items.map(([label, value]) => (

      <div
        className="cp-detail-row"
        key={label}
      >

        <span>{label}</span>

        <strong>
          {value === '' ||
           value === null ||
           value === undefined
            ? '—'
            : value}
        </strong>

      </div>

    ))

  }


  return (

    <section className="admin-content cp-admin">

      {/* SECTION HEADER */}

      <div className="cp-section-header">

        <div>

          <h3>Custom Plan Requests</h3>

          <p>
            {rows.length} custom plan bookings
          </p>

        </div>

        <button
          type="button"
          className="admin-secondary-btn"
          onClick={loadPlans}
          disabled={loading}
        >

          {loading ? 'Loading...' : 'Refresh'}

        </button>

      </div>


      {/* SEARCH BAR */}

      <div className="cp-toolbar">

        <input
          type="search"
          placeholder="Search name, email or phone..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

      </div>


      {error && (

        <p className="cp-error">
          {error}
        </p>

      )}


      {/* COMPACT DATA TABLE */}

      <div className="admin-table-wrap cp-table-wrap">

        <table className="admin-table cp-table">

          <thead>

            <tr>

              <th>ID</th>

              <th>Client</th>

              <th>Phone</th>

              <th>Content Type</th>

              <th>Estimate</th>

              <th>Booking Date</th>

              <th>Status</th>

              <th>Action</th>

            </tr>

          </thead>


          <tbody>

            {filteredRows.map(row => {

              const data = getDetails(row)

              return (

                <tr key={row.id}>

                  <td>#{row.id}</td>

                  <td>

                    <strong>{row.name}</strong>

                    <small>
                      {row.email || '—'}
                    </small>

                  </td>

                  <td>
                    {row.contact || '—'}
                  </td>

                  <td>
                    {data.content_type || '—'}
                  </td>

                  <td className="cp-price">

                    {money(row.package_price)}

                  </td>

                  <td>

                    {formatDate(row.booking_date)}

                    <small>
                      {row.booking_time || ''}
                    </small>

                  </td>

                  <td>

                    <span className="cp-status">

                      {(row.status || 'new')
                        .replace(/_/g, ' ')}

                    </span>

                  </td>

                  <td>

                    <button
                      type="button"
                      className="admin-secondary-btn cp-view-btn"
                      onClick={() => setSelected(row)}
                    >

                      View

                    </button>

                  </td>

                </tr>

              )

            })}


            {!filteredRows.length && (

              <tr>

                <td
                  colSpan={8}
                  className="cp-empty"
                >

                  {loading
                    ? 'Loading requests...'
                    : error
                      ? 'Unable to load requests.'
                      : 'No custom plan requests found.'}

                </td>

              </tr>

            )}

          </tbody>

        </table>

      </div>


      {/* VIEW DETAILS POPUP */}

      {selected && (

        <div
          className="cp-overlay"
          onClick={() => setSelected(null)}
        >

          <div
            className="cp-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Custom plan details"
            onClick={e => e.stopPropagation()}
          >

            {/* HEADER */}

            <div className="cp-dialog-header">

              <div>

                <h3>
                  Custom Plan #{selected.id}
                </h3>

                <small>
                  Complete client and plan details
                </small>

              </div>

              <button
                type="button"
                className="admin-secondary-btn"
                onClick={() => setSelected(null)}
              >

                Close ×

              </button>

            </div>


            {/* DETAILS BODY */}

            <div className="cp-dialog-body">

              <div className="cp-detail-grid">


                {/* CLIENT INFORMATION */}

                <div className="cp-detail-section">

                  <h4>Client Information</h4>

                  <DetailRows items={[

                    ['Name', selected.name],

                    ['Email', selected.email],

                    ['Phone', selected.contact],

                    ['Service', selected.service],

                    [
                      'Booking Date',
                      formatDate(selected.booking_date)
                    ],

                    [
                      'Booking Time (IST)',
                      selected.booking_time
                    ],

                    [
                      'Status',
                      (selected.status || 'new')
                        .replace(/_/g, ' ')
                    ]

                  ]} />

                </div>


                {/* SELECTED REQUIREMENTS */}

                <div className="cp-detail-section">

                  <h4>Plan Selections</h4>

                  <DetailRows items={[

                    [
                      'Creator Stage',
                      details.creator_stage
                    ],

                    [
                      'Content Type',
                      details.content_type
                    ],

                    [
                      'Video Length',
                      details.video_length
                    ],

                    [
                      'Raw Footage',
                      details.raw_footage
                    ],

                    [
                      'Editing Style',
                      details.editing_style
                    ],

                    [
                      'Monthly Videos',
                      details.monthly_volume
                    ],

                    [
                      'Short Videos',
                      details.short_videos
                    ],

                    [
                      'Thumbnails Per Video',
                      details.thumbnails_per_video
                    ],

                    [
                      'Total Thumbnails',
                      details.thumbnails
                    ]

                  ]} />

                </div>


                {/* PRICING BREAKDOWN */}

                <div className="cp-detail-section">

                  <h4>Pricing Breakdown</h4>

                  <DetailRows items={[

                    [
                      'Price Per Video',
                      money(details.unit_price)
                    ],

                    [
                      'Volume Discount',
                      `${Number(details.discount || 0) * 100}%`
                    ],

                    [
                      'Editing Total',
                      money(details.editing_total)
                    ],

                    [
                      'Short Add-ons',
                      money(details.short_addon_total)
                    ],

                    [
                      'Thumbnail Add-ons',
                      money(details.thumbnail_addon_total)
                    ],

                    [
                      'Client Currency',
                      details.display_currency || 'INR'
                    ],

                    [
                      'Displayed Estimate',
                      money(
                        details.displayed_total,
                        details.display_currency || 'INR'
                      )
                    ]

                  ]} />

                </div>


                {/* BOOKING NOTES */}

                <div className="cp-detail-section">

                  <h4>Booking Notes</h4>

                  <p className="cp-booking-note">

                    {selected.note ||
                      'No additional notes.'}

                  </p>

                </div>


                {/* ORIGINAL SELECTIONS */}

                <div className="cp-detail-section cp-full-width">

                  <details className="cp-original">

                    <summary>
                      View All Original Selections
                    </summary>

                    <DetailRows items={[

                      [
                        'Creator Stage',
                        details.all_selections?.stage
                          ?.slice(0, 2).join(' — ')
                      ],

                      [
                        'Content Type',
                        details.all_selections?.type
                          ?.slice(0, 2).join(' — ')
                      ],

                      [
                        'Video Length',
                        details.all_selections?.length
                          ?.slice(0, 2).join(' — ')
                      ],

                      [
                        'Raw Footage',
                        details.all_selections?.raw
                          ?.slice(0, 2).join(' — ')
                      ],

                      [
                        'Editing Style',
                        details.all_selections?.style
                          ?.slice(0, 2).join(' — ')
                      ]

                    ]} />

                  </details>

                </div>

              </div>

            </div>


            {/* TOTAL PRICING FOOTER */}

            <div className="cp-dialog-footer">

              <div>

                <small>
                  Estimated Monthly Total
                </small>

                <h2>
                  {money(selected.package_price)}
                </h2>

              </div>

              <button
                type="button"
                className="admin-secondary-btn"
                onClick={() => setSelected(null)}
              >

                Close

              </button>

            </div>

          </div>

        </div>

      )}

    </section>

  )

}

/* ========================================
   BOOKING REVENUE DASHBOARD
======================================== */

function BookingRevenue({ bookings = [] }) {

  const currentYear = new Date().getFullYear()

  const [year, setYear] = useState(currentYear)

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr',
    'May', 'Jun', 'Jul', 'Aug',
    'Sep', 'Oct', 'Nov', 'Dec'
  ]

  const formatMoney = value =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(value)

  const chartData = months.map(month => ({
    month,
    packages: 0,
    custom: 0,
    total: 0
  }))

  bookings.forEach(row => {

    // Cancelled bookings exclude
    if (row.status === 'cancelled') return

    // Booking create hone ki date
    const date = new Date(
      row.created_at || row.booking_date
    )

    if (Number.isNaN(date.getTime())) return

    if (date.getFullYear() !== Number(year)) return

    // Booking price
    const amount = Number(row.package_price || 0)

    if (!Number.isFinite(amount) || amount <= 0) return

    // Calculator details
    let details = row.calculator_details

    if (typeof details === 'string') {
      try {
        details = JSON.parse(details)
      } catch {
        details = {}
      }
    }

    // Identify Custom Plan
    const isCustomPlan =
      details?.source === 'custom-plan' ||
      String(row.package_name || '')
        .trim()
        .toLowerCase() === 'custom plan'

    const month = date.getMonth()

    if (isCustomPlan) {

      chartData[month].custom += amount

    } else {

      chartData[month].packages += amount

    }

    chartData[month].total += amount

  })

  const packageTotal = chartData.reduce(
    (sum, item) => sum + item.packages, 0
  )

  const customTotal = chartData.reduce(
    (sum, item) => sum + item.custom, 0
  )

  const totalRevenue = packageTotal + customTotal

  const pieData = [
    {
      name: 'Packages',
      value: packageTotal,
      color: '#9333ea'
    },
    {
      name: 'Custom Plans',
      value: customTotal,
      color: '#c084fc'
    }
  ]

  const displayPieData = totalRevenue > 0
    ? pieData
    : [{ name: 'No bookings', value: 1, color: '#30243d' }]

  return (

    <div className="admin-revenue-panel">

      {/* LEFT SIDE GRAPH */}

      <div className="admin-revenue-left">

        <div className="admin-revenue-header">

          <div className="admin-revenue-title">

            <div className="admin-revenue-icon">
              ₹
            </div>

            <div>

              <h3>Booking Revenue Overview</h3>

              <p>
                Booking value from Packages & Custom Plans
              </p>

            </div>

          </div>

          <select
            value={year}
            onChange={e => setYear(Number(e.target.value))}
            className="admin-revenue-filter"
          >

            {[0, 1, 2, 3, 4].map(offset => (

              <option
                key={offset}
                value={currentYear - offset}
              >
                {offset === 0
                  ? 'This Year'
                  : currentYear - offset}
              </option>

            ))}

          </select>

        </div>

        <div className="admin-revenue-chart">

          <ResponsiveContainer width="100%" height="100%">

            <AreaChart
              data={chartData}
              margin={{
                top: 15,
                right: 15,
                left: 15,
                bottom: 5
              }}
            >

              <defs>

                <linearGradient
                  id="revenueGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >

                  <stop
                    offset="0%"
                    stopColor="#9333ea"
                    stopOpacity={0.45}
                  />

                  <stop
                    offset="100%"
                    stopColor="#9333ea"
                    stopOpacity={0.02}
                  />

                </linearGradient>

              </defs>

              <CartesianGrid
                stroke="#30243d"
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="month"
                stroke="#a8a0b8"
                fontSize={11}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                stroke="#a8a0b8"
                fontSize={10}
                axisLine={false}
                tickLine={false}
                width={75}
                tickFormatter={formatMoney}
              />

              <Tooltip
                formatter={value => formatMoney(value)}
                contentStyle={{
                  background: '#21152f',
                  border: '1px solid #49305f',
                  borderRadius: '12px',
                  color: '#ffffff'
                }}
                labelStyle={{ color: '#ffffff' }}
              />

              <Area
                type="monotone"
                dataKey="total"
                name="Total Revenue"
                stroke="#a855f7"
                strokeWidth={3}
                fill="url(#revenueGradient)"
                dot={{ r: 3, fill: '#a855f7' }}
                activeDot={{ r: 6 }}
              />

              <Area
                type="monotone"
                dataKey="packages"
                name="Packages"
                stroke="#c084fc"
                strokeWidth={2}
                fill="transparent"
                dot={false}
              />

              <Area
                type="monotone"
                dataKey="custom"
                name="Custom Plans"
                stroke="#e9d5ff"
                strokeWidth={2}
                fill="transparent"
                dot={false}
              />

            </AreaChart>

          </ResponsiveContainer>

        </div>

        {/* GRAPH LEGEND */}

        <div className="admin-revenue-legend">

          <div>
            <i style={{ background: '#a855f7' }} />
            <span>Total Revenue</span>
            <strong>{formatMoney(totalRevenue)}</strong>
          </div>

          <div>
            <i style={{ background: '#c084fc' }} />
            <span>Packages</span>
            <strong>{formatMoney(packageTotal)}</strong>
          </div>

          <div>
            <i style={{ background: '#e9d5ff' }} />
            <span>Custom Plans</span>
            <strong>{formatMoney(customTotal)}</strong>
          </div>

        </div>

      </div>

      {/* RIGHT SIDE DONUT GRAPH */}

      <div className="admin-revenue-right">

        <h3>Booking Revenue Split</h3>

        <div className="admin-revenue-split">

          <div className="admin-revenue-donut">

            <ResponsiveContainer width="100%" height="100%">

              <PieChart>

                <Pie
                  data={displayPieData}
                  dataKey="value"
                  innerRadius="70%"
                  outerRadius="95%"
                  paddingAngle={totalRevenue > 0 ? 3 : 0}
                  stroke="none"
                >

                  {displayPieData.map(item => (

                    <Cell
                      key={item.name}
                      fill={item.color}
                    />

                  ))}

                </Pie>

                {totalRevenue > 0 && (
                  <Tooltip
                    formatter={value => formatMoney(value)}
                    contentStyle={{
                      background: '#21152f',
                      border: '1px solid #49305f',
                      borderRadius: '10px'
                    }}
                  />
                )}

              </PieChart>

            </ResponsiveContainer>

            <div className="admin-donut-center">

              <strong>
                {formatMoney(totalRevenue)}
              </strong>

              <span>Total Revenue</span>

            </div>

          </div>

          <div className="admin-donut-legend">

            {pieData.map(item => (

              <div
                key={item.name}
                className="admin-donut-item"
              >

                <div>

                  <i style={{ background: item.color }} />

                  <span>{item.name}</span>

                </div>

                <strong>
                  {formatMoney(item.value)}
                </strong>

                <small>

                  {totalRevenue
                    ? ((item.value / totalRevenue) * 100)
                        .toFixed(1)
                    : '0.0'}%

                </small>

              </div>

            ))}

          </div>

        </div>

      </div>

    </div>

  )

}