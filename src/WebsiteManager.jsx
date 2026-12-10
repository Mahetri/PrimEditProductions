import { useEffect, useState } from 'react'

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

  card_label: "LET'S CONNECT",
  card_heading: 'Pick where to reach us',
  note: 'No commitment. Just great ideas.',

  instagram: '',
  email: '',
  whatsapp: '',
  discord: '',

  instagram_visible: true,
  email_visible: true,
  whatsapp_visible: true,
  discord_visible: true,

  instagram_title: 'Message us on Instagram',
  instagram_subtitle: 'Connect with our team',

  email_title: 'Send us an email',
  email_subtitle: 'Email our team',

  whatsapp_title: 'WhatsApp',
  whatsapp_subtitle: 'Chat with us',

  discord_title: 'Discord',
  discord_subtitle: 'Message us directly',
}

const faqDefaultSettings = {
  type: 'settings',
  label: 'QUESTIONS',
  heading: 'Good to',
  highlight: 'know.',
  description: 'Something else on your mind? Just message us.',
  button_text: 'Ask me anything',
  button_redirect: 'booking',
  button_visible: true,
  visible: true,
}

const faqDefaults = [
  {
    id: 'faq-1',
    question: 'What information do you need from us?',
    answer: 'Share your raw footage, creative brief, reference videos and preferred editing style. Not sure where to start? We will guide you through it.',
    visible: true,
  },
  {
    id: 'faq-2',
    question: 'How long does video editing take?',
    answer: 'Delivery timelines depend on the video format, complexity and project requirements. We discuss your deadline before starting.',
    visible: true,
  },
  {
    id: 'faq-3',
    question: 'What does working together look like?',
    answer: 'We understand your goals, plan the creative direction, edit your content, collect your feedback and deliver the final video.',
    visible: true,
  },
  {
    id: 'faq-4',
    question: 'Do you design thumbnails?',
    answer: 'Yes, we create thumbnails designed around your content, audience and brand identity.',
    visible: true,
  },
  {
    id: 'faq-5',
    question: 'Do you offer revisions?',
    answer: 'Yes. Revision terms are discussed before starting your project.',
    visible: true,
  },
  {
    id: 'faq-6',
    question: 'What kinds of channels do you work with?',
    answer: 'We work with creators, businesses, podcasts, real estate, gaming, talking heads and personal brands.',
    visible: true,
  },
  {
    id: 'faq-7',
    question: 'How do I get started?',
    answer: 'Book a free strategy call with our team to discuss your project and creative requirements.',
    visible: true,
  },
]

const whyDefaults = [
  {
    type: 'settings',
    label: 'WHY WORK WITH US',
    heading: 'Why Choose',
    highlight: 'Prime Productions?',
    description: "We're not just editors – we're your creative partners",
    visible: true,
  },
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

const whyIconOptions = [
  ['zap', 'Lightning'],
  ['shield', 'Quality / Shield'],
  ['clock', 'Clock / Time'],
  ['message', 'Communication'],
  ['camera', 'Camera'],
  ['video', 'Video Editing'],
  ['star', 'Star'],
  ['check', 'Checkmark'],
  ['headphones', 'Customer Support'],
  ['target', 'Target'],
  ['none', 'No Icon'],
]

const marqueeDefaults = [
  { id: '1', name: 'REAL ESTATE', icon: 'real-estate', visible: true },
  { id: '2', name: 'GAMING', icon: 'gaming', visible: true },
  { id: '3', name: 'TALKING HEADS', icon: 'microphone', visible: true },
  { id: '4', name: 'BUSINESS CLIENTS', icon: 'business', visible: true },
  { id: '5', name: 'YOUTUBE', icon: 'youtube', visible: true },
  { id: '6', name: 'REELS & SHORTS', icon: 'reels', visible: true },
]

const marqueeIconOptions = [
  ['real-estate', 'Real Estate'],
  ['gaming', 'Gaming'],
  ['microphone', 'Microphone'],
  ['business', 'Business'],
  ['youtube', 'YouTube'],
  ['reels', 'Reels & Shorts'],
  ['camera', 'Camera'],
  ['star', 'Star'],
  ['none', 'No Icon'],
]

const sections = [
  ['header_settings', 'Header & Navigation', '☰'],
  ['hero_content', 'Hero Content', '✦'],
  ['marquee_items', 'Marquee', '↔'],
  ['why_choose_us', 'Why Choose Us', '◇'],
  ['faqs', 'FAQs', '?'],
  ['contact_settings', 'Contact & Social Links', '☎'],
  ['footer_settings', 'Footer', '▤'],
  ['navigation_links', 'Links & Redirections', '↗'],
  ['section_visibility', 'Section Visibility', '◉'],
  ['booking_settings', 'Booking Settings', '▦'],
  ['seo_settings', 'SEO Settings', '◎'],
  ['media_library', 'Media Library', '▧'],
  ['brand_settings', 'Brand Settings', '✳'],
]

const arraySections = [
  'marquee_items',
  'why_choose_us',
  'faqs',
  'media_library',
]

const heroDefaults = {
  line_one: 'Edits that',
  highlight_one: 'HOOK.',
  line_two: 'Stories that',
  highlight_two: 'SELL.',
  primary_button: 'Start a project →',
  secondary_button: 'See our work →',
  primary_redirect: 'calculator',
  secondary_redirect: 'work',
}

const heroFields = [
  ['line_one', 'Heading Line 1'],
  ['highlight_one', 'Highlighted Word 1'],
  ['line_two', 'Heading Line 2'],
  ['highlight_two', 'Highlighted Word 2'],
  ['primary_button', 'Primary Button Text'],
  ['secondary_button', 'Secondary Button Text'],
]

const redirectOptions = [
  ['calculator', 'Custom Plan Calculator'],
  ['booking', 'Book a Call'],
  ['work', 'Selected Work'],
  ['long-work', 'Long Form Videos'],
  ['short-work', 'Short Form Videos'],
  ['thumbnails', 'Thumbnails'],
  ['pricing', 'Pricing'],
  ['contact', 'Contact'],
  ['about', 'About Us'],
]

const headerDefaults = {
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

function headerLogoUrl(value) {
  return value?.startsWith('/uploads/')
    ? `http://localhost:5000${value}`
    : value
}

export default function WebsiteManager({
  request,
  setError,
  setNotice,
}) {
  const [active, setActive] = useState(null)
  const [content, setContent] = useState('')
  const [original, setOriginal] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!active) return

    let mounted = true

    setLoading(true)
    setReady(false)
    setContent('')
    setError('')
    setNotice('')

    request(`/api/admin/site-content/${active}`)
      .then(result => {
        if (!mounted) return

        const raw = result.data.content

        const parsed =
          typeof raw === 'string'
            ? JSON.parse(raw)
            : raw

        const formatted = JSON.stringify(
          parsed,
          null,
          2
        )

        setContent(formatted)
        setOriginal(formatted)
        setReady(true)
      })
      .catch(err => {
        if (mounted) setError(err.message)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [active, request, setError, setNotice])

  function getHeroContent() {
    try {
        return {
        ...heroDefaults,
        ...JSON.parse(content),
        }
    } catch {
        return { ...heroDefaults }
    }
    }

    function updateHeroField(key, value) {
    setContent(
        JSON.stringify(
        {
            ...getHeroContent(),
            [key]: value,
        },
        null,
        2
        )
    )
    }

    const heroData = getHeroContent()

    const [uploadingLogo, setUploadingLogo] = useState(false)

    function getHeaderContent() {
    try {
        return {
        ...headerDefaults,
        ...JSON.parse(content),
        }
    } catch {
        return { ...headerDefaults }
    }
    }

    const headerData = getHeaderContent()

    function updateHeaderField(key, value) {
    setContent(
        JSON.stringify(
        {
            ...getHeaderContent(),
            [key]: value,
        },
        null,
        2
        )
    )
    }

    function updateMenu(index, key, value) {
    const menus = headerData.menus.map(
        (item, i) =>
        i === index
            ? { ...item, [key]: value }
            : item
    )

    updateHeaderField('menus', menus)
    }

    function addMenu() {
    updateHeaderField('menus', [
        ...headerData.menus,
        {
        id: String(Date.now()),
        label: 'New Menu',
        url: '/',
        visible: true,
        },
    ])
    }

    function deleteMenu(index) {
    if (!window.confirm('Delete this menu?')) return

    updateHeaderField(
        'menus',
        headerData.menus.filter((_, i) => i !== index)
    )
    }

    function moveMenu(index, direction) {
    const menus = [...headerData.menus]
    const next = index + direction

    if (next < 0 || next >= menus.length) return

    ;[menus[index], menus[next]] = [
        menus[next],
        menus[index],
    ]

    updateHeaderField('menus', menus)
    }

    async function uploadHeaderLogo(key, file) {
    if (!file) return

    setUploadingLogo(true)
    setError('')

    try {
        const formData = new FormData()
        formData.append('file', file)

        const result = await request(
        '/api/admin/upload',
        {
            method: 'POST',
            body: formData,
        }
        )

        const url =
        result.url ||
        result.data?.url ||
        result.file_url ||
        result.data?.file_url

        if (!url) {
        throw new Error('Upload URL not received.')
        }

        updateHeaderField(key, url)
        setNotice('Logo uploaded. Save changes to apply.')

    } catch (error) {
        setError(error.message)
    } finally {
        setUploadingLogo(false)
    }
    }

    function getMarqueeData() {
        try {
            const parsed = JSON.parse(content)

            if (Array.isArray(parsed) && parsed.length) {
            return parsed
            }
        } catch {}

        return [
            {
            type: 'settings',
            speed: 28,
            direction: 'normal',
            visible: true,
            },
            ...marqueeDefaults,
        ]
        }

        const marqueeData = getMarqueeData()

        const marqueeSettings = {
        speed: 28,
        direction: 'normal',
        visible: true,
        ...marqueeData.find(
            item => item.type === 'settings'
        ),
        }

        const marqueeItems = marqueeData.filter(
        item => item.type !== 'settings'
        )

        function updateMarquee(
        items,
        settings = marqueeSettings
        ) {
        setContent(
            JSON.stringify(
            [
                { ...settings, type: 'settings' },
                ...items,
            ],
            null,
            2
            )
        )
        }

        function updateMarqueeSetting(key, value) {
        updateMarquee(marqueeItems, {
            ...marqueeSettings,
            [key]: value,
        })
        }

        function updateMarqueeItem(index, key, value) {
        updateMarquee(
            marqueeItems.map((item, i) =>
            i === index
                ? { ...item, [key]: value }
                : item
            )
        )
        }

        function addMarqueeItem() {
        updateMarquee([
            ...marqueeItems,
            {
            id: String(Date.now()),
            name: 'NEW ITEM',
            icon: 'star',
            visible: true,
            },
        ])
        }

        function deleteMarqueeItem(index) {
        if (!window.confirm('Delete this marquee item?')) return

        updateMarquee(
            marqueeItems.filter((_, i) => i !== index)
        )
        }

        function moveMarqueeItem(index, direction) {
        const items = [...marqueeItems]
        const next = index + direction

        if (next < 0 || next >= items.length) return

        ;[items[index], items[next]] = [
            items[next],
            items[index],
        ]

        updateMarquee(items)
        }

        function getWhyData() {
            try {
                const parsed = JSON.parse(content)

                if (Array.isArray(parsed) && parsed.length) {
                return parsed
                }
            } catch {}

            return whyDefaults
            }

            const whyData = getWhyData()

            const whySettings = {
            ...whyDefaults[0],
            ...whyData.find(item => item.type === 'settings'),
            }

            const whyCards = whyData.filter(
            item => item.type !== 'settings'
            )

            function updateWhy(cards, settings = whySettings) {
            setContent(
                JSON.stringify(
                [
                    {
                    ...settings,
                    type: 'settings',
                    },
                    ...cards,
                ],
                null,
                2
                )
            )
            }

            function updateWhySetting(key, value) {
            updateWhy(whyCards, {
                ...whySettings,
                [key]: value,
            })
            }

            function updateWhyCard(index, key, value) {
            updateWhy(
                whyCards.map((item, i) =>
                i === index
                    ? { ...item, [key]: value }
                    : item
                )
            )
            }

            function deleteWhyCard(index) {
            if (!window.confirm('Delete this card?')) return

            updateWhy(
                whyCards.filter((_, i) => i !== index)
            )
            }

            function moveWhyCard(index, direction) {
            const cards = [...whyCards]
            const next = index + direction

            if (next < 0 || next >= cards.length) return

            ;[cards[index], cards[next]] = [
                cards[next],
                cards[index],
            ]

            updateWhy(cards)
            }

            function getFAQData() {
                if (active === 'faqs') {
                    try {
                    const parsed = JSON.parse(content)

                    if (Array.isArray(parsed) && parsed.length) {
                        return parsed
                    }
                    } catch {}
                }

                return [
                    faqDefaultSettings,
                    ...faqDefaults,
                ]
                }

                const faqData = getFAQData()

                const faqSettings = {
                ...faqDefaultSettings,
                ...faqData.find(item => item.type === 'settings'),
                }

                const faqItems = faqData.filter(
                item => item.type !== 'settings'
                )

                function updateFAQs(items, settings = faqSettings) {
                setContent(
                    JSON.stringify(
                    [
                        { ...settings, type: 'settings' },
                        ...items,
                    ],
                    null,
                    2
                    )
                )
                }

                function updateFAQSetting(key, value) {
                updateFAQs(faqItems, {
                    ...faqSettings,
                    [key]: value,
                })
                }

                function updateFAQItem(index, key, value) {
                updateFAQs(
                    faqItems.map((item, i) =>
                    i === index
                        ? { ...item, [key]: value }
                        : item
                    )
                )
                }

                function addFAQ() {
                updateFAQs([
                    ...faqItems,
                    {
                    id: `faq-${Date.now()}`,
                    question: 'New Question',
                    answer: '',
                    visible: true,
                    },
                ])
                }

                function deleteFAQ(index) {
                if (!window.confirm('Delete this FAQ?')) return

                updateFAQs(
                    faqItems.filter((_, i) => i !== index)
                )
                }

                function moveFAQ(index, direction) {
                const items = [...faqItems]
                const next = index + direction

                if (next < 0 || next >= items.length) return

                ;[items[index], items[next]] = [
                    items[next],
                    items[index],
                ]

                updateFAQs(items)
                }

                function getContactData() {
                    if (active === 'contact_settings') {
                        try {
                        const parsed = JSON.parse(content)

                        if (
                            parsed &&
                            typeof parsed === 'object' &&
                            !Array.isArray(parsed)
                        ) {
                            return {
                            ...contactDefaults,
                            ...parsed,
                            }
                        }
                        } catch {}
                    }

                    return { ...contactDefaults }
                    }

                    const contactData = getContactData()

                    function updateContactField(key, value) {
                    setContent(
                        JSON.stringify(
                        {
                            ...getContactData(),
                            [key]: value,
                        },
                        null,
                        2
                        )
                    )
                    }

  function openSection(key) {
    if (saving) return

    if (
      ready &&
      content !== original &&
      !window.confirm('Discard unsaved changes?')
    ) {
      return
    }

    setActive(key)
  }

  async function saveContent() {
    if (!ready || saving || !active) return

    setError('')
    setNotice('')

    try {
      const parsed = JSON.parse(content)

        if (active === 'contact_settings') {

    const data = {
        ...contactDefaults,
        ...parsed,
    }

    if (
        data.email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        data.email.trim()
        )
    ) {
        throw new Error('Enter a valid email address.')
    }

    if (
        data.whatsapp &&
        !/^[1-9]\d{7,14}$/.test(
        data.whatsapp.replace(/\D/g, '')
        )
    ) {
        throw new Error(
        'Enter WhatsApp number with country code.'
        )
    }

    for (const key of ['instagram', 'discord']) {

        if (!data[key]) continue

        let url

        try {
        url = new URL(data[key].trim())
        } catch {
        throw new Error(`Invalid ${key} URL.`)
        }

        if (url.protocol !== 'https:') {
        throw new Error(
            `${key} URL must start with https://`
        )
        }

    }

    }

      if (active === 'faqs') {

        if (!Array.isArray(parsed)) {
            throw new Error('Invalid FAQ content.')
        }

        const items = parsed.filter(
            item => item.type !== 'settings'
        )

        for (const faq of items) {

            if (!faq.question?.trim()) {
            throw new Error('FAQ question is required.')
            }

            if (!faq.answer?.trim()) {
            throw new Error('FAQ answer is required.')
            }

        }

        }

      if (active === 'why_choose_us') {
        if (!Array.isArray(parsed)) {
            throw new Error('Invalid Why Choose Us content.')
        }

        const cards = parsed.filter(
            item => item.type !== 'settings'
        )

        for (const card of cards) {
            if (!card.title?.trim()) {
            throw new Error('Card title is required.')
            }

            if (!card.description?.trim()) {
            throw new Error('Card description is required.')
            }
        }
        }

      if (active === 'header_settings') {
        const data = {
            ...headerDefaults,
            ...parsed,
        }

        if (!Array.isArray(data.menus)) {
            throw new Error('Invalid navigation menu.')
        }

        for (const menu of data.menus) {
            if (!menu.label?.trim()) {
            throw new Error('Menu name is required.')
            }

            const url = menu.url?.trim() || ''

            const valid =
            /^\/(?!\/|\\)[^\s\\]*$/.test(url) ||
            /^https?:\/\/[^\s\\]+$/i.test(url)

            if (!valid) {
            throw new Error(
                `Invalid redirection for ${menu.label}`
            )
            }
        }
        }

      if (arraySections.includes(active)) {
        if (!Array.isArray(parsed)) {
          throw new Error('Content must be an array.')
        }
      } else if (
        !parsed ||
        typeof parsed !== 'object' ||
        Array.isArray(parsed)
      ) {
        throw new Error('Content must be an object.')
      }

      setSaving(true)

      const result = await request(
        `/api/admin/site-content/${active}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            content: parsed,
          }),
        }
      )

      if (!result.success) {
        throw new Error(
          result.message || 'Unable to save content.'
        )
      }

      const formatted = JSON.stringify(
        parsed,
        null,
        2
      )

      setContent(formatted)
      setOriginal(formatted)
      setNotice('Content saved successfully!')

    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="admin-content">

      <div className="admin-section-heading">
        <div>
          <div className="admin-eyebrow">
            CONTENT MANAGEMENT
          </div>

          <h3>Website Manager</h3>

          <p>
            Manage website content, links and settings
            from one place.
          </p>
        </div>
      </div>

      <div className="website-manager-grid">

        {sections.map(([key, title, icon]) => (

          <button
            key={key}
            type="button"
            disabled={saving}
            className={`website-manager-card ${
              active === key ? 'active' : ''
            }`}
            onClick={() => openSection(key)}
          >
            <span className="wm-icon">
              {icon}
            </span>

            <strong>{title}</strong>

            <small>Manage settings →</small>
          </button>

        ))}

      </div>

      {active && (

        <div className="wm-editor">

          <div className="wm-editor-heading">

            <div>
              <h3>
                {sections.find(
                  item => item[0] === active
                )?.[1]}
              </h3>

              <p>Edit stored section content.</p>
            </div>

            <button
              type="button"
              className="admin-primary-btn"
              disabled={
                loading ||
                saving ||
                !ready ||
                content === original
              }
              onClick={saveContent}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>

          </div>

          {loading ? (

            <p>Loading content...</p>

          ) : ready ? (

            active === 'contact_settings' ? (

                <fieldset
                    className="wm-why-manager wm-contact-manager"
                    disabled={saving}
                >

                    <h4>Contact Section Settings</h4>

                    <label className="wm-visibility">

                    <input
                        type="checkbox"
                        checked={contactData.visible !== false}
                        onChange={e =>
                        updateContactField(
                            'visible',
                            e.target.checked
                        )
                        }
                    />

                    Show Contact Section

                    </label>

                    <div className="wm-form-grid">

                    {[
                        ['heading', 'Heading Line 1'],
                        ['second_line', 'Heading Line 2'],
                        ['highlight', 'Highlighted Text'],
                        ['description', 'Description'],
                        ['point_one', 'Point 1'],
                        ['point_two', 'Point 2'],
                        ['point_three', 'Point 3'],
                        ['card_label', 'Contact Card Label'],
                        ['card_heading', 'Contact Card Heading'],
                        ['note', 'Bottom Note'],
                    ].map(([key, label]) => (

                        <div className="wm-field" key={key}>

                        <label>{label}</label>

                        <input
                            value={contactData[key] ?? ''}
                            onChange={e =>
                            updateContactField(
                                key,
                                e.target.value
                            )
                            }
                        />

                        </div>

                    ))}

                    </div>

                    <h4>Social Media & Contact Details</h4>

                    <div className="wm-contact-social-grid">

                    {[
                        ['instagram', 'Instagram', 'https://instagram.com/...'],
                        ['email', 'Email', 'hello@example.com'],
                        ['whatsapp', 'WhatsApp', '+91XXXXXXXXXX'],
                        ['discord', 'Discord', 'https://discord.gg/...'],
                    ].map(([key, label, placeholder]) => (

                        <div
                        className="wm-why-edit-card"
                        key={key}
                        >

                        <div className="wm-why-card-top">

                            <strong>{label}</strong>

                            <label className="wm-visibility">

                            <input
                                type="checkbox"
                                checked={
                                contactData[`${key}_visible`] !== false
                                }
                                onChange={e =>
                                updateContactField(
                                    `${key}_visible`,
                                    e.target.checked
                                )
                                }
                            />

                            Show

                            </label>

                        </div>

                        <div className="wm-field">

                            <label>
                            {key === 'email'
                                ? 'Email Address'
                                : key === 'whatsapp'
                                ? 'WhatsApp Number'
                                : 'Profile URL'}
                            </label>

                            <input
                            placeholder={placeholder}
                            value={contactData[key] ?? ''}
                            onChange={e =>
                                updateContactField(
                                key,
                                e.target.value
                                )
                            }
                            />

                        </div>

                        <div className="wm-field">

                            <label>Display Title</label>

                            <input
                            value={contactData[`${key}_title`] ?? ''}
                            onChange={e =>
                                updateContactField(
                                `${key}_title`,
                                e.target.value
                                )
                            }
                            />

                        </div>

                        <div className="wm-field">

                            <label>Subtitle</label>

                            <input
                            value={contactData[`${key}_subtitle`] ?? ''}
                            onChange={e =>
                                updateContactField(
                                `${key}_subtitle`,
                                e.target.value
                                )
                            }
                            />

                        </div>

                        </div>

                    ))}

                    </div>

                    <div className="wm-why-preview">

                    <span className="wm-preview-label">
                        LIVE PREVIEW
                    </span>

                    {contactData.visible !== false ? (

                        <>

                        <h2>
                            {contactData.heading}

                            <br />

                            {contactData.second_line}{' '}

                            <em>{contactData.highlight}</em>
                        </h2>

                        <p>{contactData.description}</p>

                        <div className="wm-contact-preview-points">

                            {[
                            contactData.point_one,
                            contactData.point_two,
                            contactData.point_three,
                            ].filter(Boolean).map((point, index) => (

                            <div key={index}>
                                <span>{index + 1}</span>
                                {point}
                            </div>

                            ))}

                        </div>

                        <div className="wm-contact-preview-socials">

                            <small>{contactData.card_label}</small>

                            <h3>{contactData.card_heading}</h3>

                            {[
                            'instagram',
                            'email',
                            'whatsapp',
                            'discord',
                            ].filter(
                            key => contactData[`${key}_visible`] !== false
                            ).map(key => (

                            <div
                                className="wm-contact-preview-row"
                                key={key}
                            >

                                <strong>
                                {contactData[`${key}_title`]}
                                </strong>

                                <small>
                                {contactData[key] ||
                                    contactData[`${key}_subtitle`]}
                                </small>

                            </div>

                            ))}

                            <p>{contactData.note}</p>

                        </div>

                        </>

                    ) : (

                        <p>This section is hidden.</p>

                    )}

                    </div>

                </fieldset>

                ) : active === 'faqs' ? (

                <fieldset
                    className="wm-why-manager wm-faq-manager"
                    disabled={saving}
                >

                    <h4>Section Settings</h4>

                    <label className="wm-visibility">
                    <input
                        type="checkbox"
                        checked={faqSettings.visible !== false}
                        onChange={e =>
                        updateFAQSetting('visible', e.target.checked)
                        }
                    />
                    Show FAQ Section
                    </label>

                    <div className="wm-form-grid">

                    {[
                        ['label', 'Section Label'],
                        ['heading', 'Main Heading'],
                        ['highlight', 'Highlighted Text'],
                        ['description', 'Section Description'],
                        ['button_text', 'Button Text'],
                    ].map(([key, label]) => (

                        <div className="wm-field" key={key}>

                        <label>{label}</label>

                        <input
                            value={faqSettings[key] ?? ''}
                            onChange={e =>
                            updateFAQSetting(key, e.target.value)
                            }
                        />

                        </div>

                    ))}

                    <div className="wm-field">

                        <label>Button Redirection</label>

                        <select
                        value={faqSettings.button_redirect}
                        onChange={e =>
                            updateFAQSetting(
                            'button_redirect',
                            e.target.value
                            )
                        }
                        >

                        {redirectOptions.map(([value, label]) => (

                            <option key={value} value={value}>
                            {label}
                            </option>

                        ))}

                        </select>

                    </div>

                    </div>

                    <label className="wm-visibility">

                    <input
                        type="checkbox"
                        checked={faqSettings.button_visible !== false}
                        onChange={e =>
                        updateFAQSetting(
                            'button_visible',
                            e.target.checked
                        )
                        }
                    />

                    Show Ask Me Anything Button

                    </label>

                    <div className="wm-header-section-title">

                    <h4>Manage FAQs ({faqItems.length})</h4>

                    <button
                        type="button"
                        className="admin-primary-btn"
                        onClick={addFAQ}
                    >
                        + Add FAQ
                    </button>

                    </div>

                    <div className="wm-faq-list">

                    {faqItems.map((faq, index) => (

                        <div
                        className="wm-why-edit-card"
                        key={faq.id}
                        >

                        <div className="wm-why-card-top">

                            <span className="wm-why-number">
                            {String(index + 1).padStart(2, '0')}
                            </span>

                            <strong>FAQ {index + 1}</strong>

                            <div className="wm-why-card-actions">

                            <label className="wm-visibility">

                                <input
                                type="checkbox"
                                checked={faq.visible !== false}
                                onChange={e =>
                                    updateFAQItem(
                                    index,
                                    'visible',
                                    e.target.checked
                                    )
                                }
                                />

                                Show

                            </label>

                            <button
                                type="button"
                                className="wm-why-order-btn"
                                disabled={index === 0}
                                onClick={() => moveFAQ(index, -1)}
                            >
                                ↑
                            </button>

                            <button
                                type="button"
                                className="wm-why-order-btn"
                                disabled={index === faqItems.length - 1}
                                onClick={() => moveFAQ(index, 1)}
                            >
                                ↓
                            </button>

                            <button
                                type="button"
                                className="wm-delete-menu"
                                onClick={() => deleteFAQ(index)}
                            >
                                Delete
                            </button>

                            </div>

                        </div>

                        <div className="wm-field">

                            <label>Question</label>

                            <input
                            value={faq.question ?? ''}
                            onChange={e =>
                                updateFAQItem(
                                index,
                                'question',
                                e.target.value
                                )
                            }
                            />

                        </div>

                        <div className="wm-field">

                            <label>Answer</label>

                            <textarea
                            rows={3}
                            value={faq.answer ?? ''}
                            onChange={e =>
                                updateFAQItem(
                                index,
                                'answer',
                                e.target.value
                                )
                            }
                            />

                        </div>

                        </div>

                    ))}

                    </div>

                    <div className="wm-why-preview wm-faq-preview">

                    <span className="wm-preview-label">
                        LIVE PREVIEW
                    </span>

                    {faqSettings.visible !== false ? (

                        <>

                        <small>{faqSettings.label}</small>

                        <h2>
                            {faqSettings.heading}{' '}
                            <em>{faqSettings.highlight}</em>
                        </h2>

                        <p>{faqSettings.description}</p>

                        <div className="wm-faq-preview-list">

                            {faqItems
                            .filter(faq => faq.visible !== false)
                            .map(faq => (

                                <details key={faq.id}>

                                <summary>{faq.question}</summary>

                                <p>{faq.answer}</p>

                                </details>

                            ))}

                        </div>

                        </>

                    ) : (

                        <p>This section is hidden.</p>

                    )}

                    </div>

                </fieldset>

                ) : active === 'why_choose_us' ? (

                <fieldset
                    className="wm-why-manager"
                    disabled={saving}
                >

                    <h4>Section Settings</h4>

                    <label className="wm-visibility">

                    <input
                        type="checkbox"
                        checked={whySettings.visible !== false}
                        onChange={e =>
                        updateWhySetting(
                            'visible',
                            e.target.checked
                        )
                        }
                    />

                    Show Why Choose Us Section

                    </label>

                    <div className="wm-form-grid">

                    {[
                        ['label', 'Section Label'],
                        ['heading', 'Main Heading'],
                        ['highlight', 'Highlighted Heading'],
                        ['description', 'Section Description'],
                    ].map(([key, label]) => (

                        <div className="wm-field" key={key}>

                        <label>{label}</label>

                        <input
                            value={whySettings[key] ?? ''}
                            onChange={e =>
                            updateWhySetting(
                                key,
                                e.target.value
                            )
                            }
                        />

                        </div>

                    ))}

                    </div>

                    <div className="wm-header-section-title">

                    <h4>Manage Cards ({whyCards.length})</h4>


                    </div>

                    <div className="wm-why-card-list">

                    {whyCards.map((card, index) => (

                        <div
                        className="wm-why-edit-card"
                        key={card.id}
                        >

                        <div className="wm-why-card-top">

                            <span className="wm-why-number">
                            {String(index + 1).padStart(2, '0')}
                            </span>

                            <strong>Card {index + 1}</strong>

                            <div className="wm-why-card-actions">

                            <label className="wm-visibility">

                                <input
                                type="checkbox"
                                checked={card.visible !== false}
                                onChange={e =>
                                    updateWhyCard(
                                    index,
                                    'visible',
                                    e.target.checked
                                    )
                                }
                                />

                                Show

                            </label>

                            <button
                                type="button"
                                className="wm-why-order-btn"
                                disabled={index === 0}
                                onClick={() =>
                                moveWhyCard(index, -1)
                                }
                            >
                                ↑
                            </button>

                            <button
                                type="button"
                                className="wm-why-order-btn"
                                disabled={
                                index === whyCards.length - 1
                                }
                                onClick={() =>
                                moveWhyCard(index, 1)
                                }
                            >
                                ↓
                            </button>

                            <button
                                type="button"
                                className="wm-delete-menu"
                                onClick={() =>
                                deleteWhyCard(index)
                                }
                            >
                                Delete
                            </button>

                            </div>

                        </div>

                        <div className="wm-form-grid">

                            <div className="wm-field">

                            <label>Card Title</label>

                            <input
                                value={card.title ?? ''}
                                onChange={e =>
                                updateWhyCard(
                                    index,
                                    'title',
                                    e.target.value
                                )
                                }
                            />

                            </div>

                            <div className="wm-field">

                            <label>Card Icon</label>

                            <select
                                value={card.icon}
                                onChange={e =>
                                updateWhyCard(
                                    index,
                                    'icon',
                                    e.target.value
                                )
                                }
                            >

                                {whyIconOptions.map(
                                ([value, label]) => (

                                    <option
                                    key={value}
                                    value={value}
                                    >
                                    {label}
                                    </option>

                                )
                                )}

                            </select>

                            </div>

                        </div>

                        <div className="wm-field">

                            <label>Card Description</label>

                            <textarea
                            rows={3}
                            value={card.description ?? ''}
                            onChange={e =>
                                updateWhyCard(
                                index,
                                'description',
                                e.target.value
                                )
                            }
                            />

                        </div>

                        </div>

                    ))}

                    </div>

                    <div className="wm-why-preview">

                    <span className="wm-preview-label">
                        LIVE PREVIEW
                    </span>

                    {whySettings.visible !== false ? (

                        <>

                        <small>{whySettings.label}</small>

                        <h2>
                            {whySettings.heading}{' '}
                            <em>{whySettings.highlight}</em>
                        </h2>

                        <p>{whySettings.description}</p>

                        <div className="wm-why-preview-grid">

                            {whyCards
                            .filter(card => card.visible !== false)
                            .map((card, index) => (

                                <div
                                className="wm-why-preview-card"
                                key={card.id}
                                >

                                <span className="wm-why-number">
                                    {String(index + 1).padStart(2, '0')}
                                </span>

                                <strong>{card.title}</strong>

                                <p>{card.description}</p>

                                </div>

                            ))}

                        </div>

                        </>

                    ) : (

                        <p>This section is hidden.</p>

                    )}

                    </div>

                </fieldset>

                ) : active === 'marquee_items' ? (

                <fieldset
                    className="wm-marquee-manager"
                    disabled={saving}
                >

                    <h4>Animation Settings</h4>

                    <label className="wm-visibility">
                    <input
                        type="checkbox"
                        checked={marqueeSettings.visible !== false}
                        onChange={e =>
                        updateMarqueeSetting(
                            'visible',
                            e.target.checked
                        )
                        }
                    />
                    Show Marquee on Website
                    </label>

                    <div className="wm-form-grid">

                    <div className="wm-field">

                        <label>
                        Animation Duration — {marqueeSettings.speed}s
                        </label>

                        <input
                        type="range"
                        min="10"
                        max="90"
                        step="1"
                        value={marqueeSettings.speed}
                        onChange={e =>
                            updateMarqueeSetting(
                            'speed',
                            Number(e.target.value)
                            )
                        }
                        />

                        <small>
                        Lower duration = faster movement
                        </small>

                    </div>

                    <div className="wm-field">

                        <label>Movement Direction</label>

                        <select
                        value={marqueeSettings.direction}
                        onChange={e =>
                            updateMarqueeSetting(
                            'direction',
                            e.target.value
                            )
                        }
                        >

                        <option value="normal">
                            Right to Left
                        </option>

                        <option value="reverse">
                            Left to Right
                        </option>

                        </select>

                    </div>

                    </div>

                    <div className="wm-header-section-title">

                    <h4>Marquee Items ({marqueeItems.length})</h4>

                    <button
                        type="button"
                        className="admin-primary-btn"
                        onClick={addMarqueeItem}
                    >
                        + Add Item
                    </button>

                    </div>

                    <div className="wm-menu-list">

                    {marqueeItems.map((item, index) => (

                        <div
                        className="wm-menu-row"
                        key={item.id}
                        >

                        <div className="wm-menu-order">

                            <button
                            type="button"
                            disabled={index === 0}
                            onClick={() =>
                                moveMarqueeItem(index, -1)
                            }
                            >
                            ↑
                            </button>

                            <button
                            type="button"
                            disabled={
                                index === marqueeItems.length - 1
                            }
                            onClick={() =>
                                moveMarqueeItem(index, 1)
                            }
                            >
                            ↓
                            </button>

                        </div>

                        <div className="wm-field">

                            <label>Display Text</label>

                            <input
                            value={item.name}
                            onChange={e =>
                                updateMarqueeItem(
                                index,
                                'name',
                                e.target.value
                                )
                            }
                            />

                        </div>

                        <div className="wm-field">

                            <label>Icon</label>

                            <select
                            value={item.icon}
                            onChange={e =>
                                updateMarqueeItem(
                                index,
                                'icon',
                                e.target.value
                                )
                            }
                            >

                            {marqueeIconOptions.map(
                                ([value, label]) => (

                                <option
                                    key={value}
                                    value={value}
                                >
                                    {label}
                                </option>

                                )
                            )}

                            </select>

                        </div>

                        <label className="wm-visibility">

                            <input
                            type="checkbox"
                            checked={item.visible !== false}
                            onChange={e =>
                                updateMarqueeItem(
                                index,
                                'visible',
                                e.target.checked
                                )
                            }
                            />

                            Show

                        </label>

                        <button
                            type="button"
                            className="wm-delete-menu"
                            onClick={() =>
                            deleteMarqueeItem(index)
                            }
                        >
                            Delete
                        </button>

                        </div>

                    ))}

                    </div>

                    <div className="wm-marquee-preview">

                    <span className="wm-preview-label">
                        LIVE PREVIEW
                    </span>

                    {marqueeSettings.visible !== false &&
                    marqueeItems.some(item => item.visible !== false) ? (

                        <div className="wm-marquee-preview-window">

                        <div
                            className="wm-marquee-preview-track"
                            style={{
                            animationDuration:
                                `${marqueeSettings.speed}s`,
                            animationDirection:
                                marqueeSettings.direction,
                            }}
                        >

                            {[0, 1].map(group => (

                            <div
                                className="wm-marquee-preview-group"
                                key={group}
                                aria-hidden={group === 1}
                            >

                                {marqueeItems
                                .filter(item => item.visible !== false)
                                .map(item => (

                                    <span key={item.id}>
                                    {item.name}
                                    <b>/</b>
                                    </span>

                                ))}

                            </div>

                            ))}

                        </div>

                        </div>

                    ) : (

                        <p>Marquee hidden or no visible items.</p>

                    )}

                    </div>

                </fieldset>

                ) : active === 'header_settings' ? (

                <fieldset
                    className="wm-header-manager"
                    disabled={saving || uploadingLogo}
                >

                    <h4>Brand Logos</h4>

                    <div className="wm-form-grid">

                    {[
                        ['light_logo', 'Light Mode Logo'],
                        ['dark_logo', 'Dark Mode Logo'],
                    ].map(([key, label]) => (

                        <div className="wm-field" key={key}>

                        <label>{label}</label>

                        <div
                            className={`wm-logo-preview ${
                            key === 'light_logo' ? 'light' : 'dark'
                            }`}
                        >
                            <img
                            src={headerLogoUrl(headerData[key])}
                            alt={label}
                            />
                        </div>

                        <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/svg+xml"
                            onChange={e =>
                            uploadHeaderLogo(
                                key,
                                e.target.files?.[0]
                            )
                            }
                        />

                        <input
                            type="text"
                            value={headerData[key]}
                            onChange={e =>
                            updateHeaderField(key, e.target.value)
                            }
                        />

                        <button
                            type="button"
                            className="wm-reset-btn"
                            onClick={() =>
                            updateHeaderField(
                                key,
                                headerDefaults[key]
                            )
                            }
                        >
                            Restore Original Logo
                        </button>

                        </div>

                    ))}

                    </div>

                    <div className="wm-header-section-title">

                    <h4>Navigation Menu</h4>

                    <button
                        type="button"
                        className="admin-primary-btn"
                        onClick={addMenu}
                    >
                        + Add Menu
                    </button>

                    </div>

                    <div className="wm-menu-list">

                    {headerData.menus.map((item, index) => (

                        <div className="wm-menu-row" key={item.id}>

                        <div className="wm-menu-order">

                            <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => moveMenu(index, -1)}
                            >
                            ↑
                            </button>

                            <button
                            type="button"
                            disabled={
                                index === headerData.menus.length - 1
                            }
                            onClick={() => moveMenu(index, 1)}
                            >
                            ↓
                            </button>

                        </div>

                        <div className="wm-field">

                            <label>Menu Name</label>

                            <input
                            value={item.label}
                            onChange={e =>
                                updateMenu(index, 'label', e.target.value)
                            }
                            />

                        </div>

                        <div className="wm-field">

                            <label>Redirection URL</label>

                            <input
                            value={item.url}
                            placeholder="/work or https://..."
                            onChange={e =>
                                updateMenu(index, 'url', e.target.value)
                            }
                            />

                        </div>

                        <label className="wm-visibility">

                            <input
                            type="checkbox"
                            checked={item.visible !== false}
                            onChange={e =>
                                updateMenu(
                                index,
                                'visible',
                                e.target.checked
                                )
                            }
                            />

                            Show

                        </label>

                        <button
                            type="button"
                            className="wm-delete-menu"
                            onClick={() => deleteMenu(index)}
                        >
                            Delete
                        </button>

                        </div>

                    ))}

                    </div>

                    <h4>Header Action Button</h4>

                    <div className="wm-form-grid">

                    <div className="wm-field">

                        <label>Button Text</label>

                        <input
                        value={headerData.button_text}
                        onChange={e =>
                            updateHeaderField(
                            'button_text',
                            e.target.value
                            )
                        }
                        />

                    </div>

                    <div className="wm-field">

                        <label>Button Redirection</label>

                        <select
                        value={headerData.button_redirect}
                        onChange={e =>
                            updateHeaderField(
                            'button_redirect',
                            e.target.value
                            )
                        }
                        >

                        {[
                            ['booking', 'Book a Call'],
                            ['/', 'Homepage'],
                            ['/work', 'Selected Work'],
                            ['/#thumbs', 'Thumbnails'],
                            ['/#niches', 'Niches'],
                            ['/#services', 'Services'],
                            ['/#pricing', 'Pricing'],
                            ['/#contact', 'Contact'],
                            ['/about', 'About Us'],
                        ].map(([value, label]) => (

                            <option key={value} value={value}>
                            {label}
                            </option>

                        ))}

                        </select>

                    </div>

                    </div>

                    <label className="wm-visibility">

                    <input
                        type="checkbox"
                        checked={headerData.button_visible !== false}
                        onChange={e =>
                        updateHeaderField(
                            'button_visible',
                            e.target.checked
                        )
                        }
                    />

                    Show Header Action Button

                    </label>

                    {uploadingLogo && <p>Uploading logo...</p>}

                </fieldset>

                ) : active === 'hero_content' ? (

                <div className="wm-hero-manager">

                <div className="wm-form-grid">

                    {heroFields.map(([key, label]) => (

                    <div className="wm-field" key={key}>

                        <label>{label}</label>

                        <input
                        type="text"
                        value={heroData[key] ?? ''}
                        disabled={saving}
                        onChange={e =>
                            updateHeroField(key, e.target.value)
                        }
                        />

                    </div>

                    ))}

                    {[
                    ['primary_redirect', 'Primary Button Redirection'],
                    ['secondary_redirect', 'Secondary Button Redirection'],
                    ].map(([key, label]) => (

                    <div className="wm-field" key={key}>

                        <label>{label}</label>

                        <select
                        value={heroData[key]}
                        disabled={saving}
                        onChange={e =>
                            updateHeroField(key, e.target.value)
                        }
                        >

                        {redirectOptions.map(([value, name]) => (

                            <option key={value} value={value}>
                            {name}
                            </option>

                        ))}

                        </select>

                    </div>

                    ))}

                </div>

                <div className="wm-hero-preview">

                    <span className="wm-preview-label">
                    LIVE PREVIEW
                    </span>

                    <h2>
                    {heroData.line_one}{' '}
                    <em>{heroData.highlight_one}</em>
                    </h2>

                    <h2>
                    {heroData.line_two}{' '}
                    <em>{heroData.highlight_two}</em>
                    </h2>

                    <div className="wm-preview-actions">

                    <span className="wm-preview-primary">
                        {heroData.primary_button}
                    </span>

                    <span className="wm-preview-secondary">
                        {heroData.secondary_button}
                    </span>

                    </div>

                </div>

                </div>

            ) : (

                <textarea
                className="wm-json-editor"
                value={content}
                disabled={saving}
                onChange={e =>
                    setContent(e.target.value)
                }
                spellCheck={false}
                />

            )

            ) : (

            <p>Unable to load section content.</p>

          )}

          <button
            type="button"
            className="wm-reset-btn"
            disabled={!ready || saving}
            onClick={() => setContent(original)}
          >
            Reset Unsaved Changes
          </button>

        </div>

      )}

    </section>
  )
}