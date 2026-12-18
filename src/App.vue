<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import {
  profile,
  newsletter,
  writing,
  workItems,
  skills,
} from './data'
import { attachDialogEnhancements, closeAnimatedDialog } from './utils/dialog'

// Flip to true whenever you're ready to publish the Writing carousel
const showWriting = false

const palettes = [
  { id: 'midnight', label: 'Midnight', swatch: '#f59e0b', themeColor: '#070a0f' },
  { id: 'fizzy-light', label: 'Fizzy Pop', swatch: '#2c64f6', themeColor: '#f8f9fc' },
  { id: 'fizzy-dark', label: 'Fizzy Dusk', swatch: '#60a5fa', themeColor: '#161f2d' },
  { id: 'terracotta', label: 'Terracotta', swatch: '#c2522b', themeColor: '#f9f5ef' },
]

const activePalette = ref('midnight')
const isScrolled = ref(false)
const heroSentinelRef = ref(null)

// Featured spotlight items (1-over-2 bento)
const stationboardItem = computed(() => workItems.find((w) => w.id === 'stationboard'))
const cretelocalsItem = computed(() => workItems.find((w) => w.id === 'cretelocals'))
const thermelustItem = computed(() => workItems.find((w) => w.id === 'thermelust'))
const airTransferItem = computed(() => workItems.find((w) => w.id === 'air-transfer'))

// Unified Work & Projects carousel + filters
const activeFilter = ref('All')
const filters = computed(() => [
  { id: 'All', label: 'All', count: workItems.length },
  { id: 'project', label: 'Projects', count: workItems.filter((w) => w.kind === 'project').length },
  { id: 'company', label: 'Companies', count: workItems.filter((w) => w.kind === 'company').length },
  { id: 'sold', label: 'Exited', count: workItems.filter((w) => w.status === 'Sold').length },
])

const filteredWork = computed(() => {
  if (activeFilter.value === 'All') return workItems
  if (activeFilter.value === 'sold') return workItems.filter((w) => w.status === 'Sold')
  return workItems.filter((w) => w.kind === activeFilter.value)
})

const workTrackRef = ref(null)
const currentWorkIndex = ref(0)
const workAnnouncement = ref('')
let workHasInteracted = false
let workRaf = null
let workEndTimer = null

// Writing carousel state
const writingTrackRef = ref(null)
const currentWritingIndex = ref(0)
const writingAnnouncement = ref('')
let writingHasInteracted = false
let writingRaf = null
let writingEndTimer = null

// Dialog refs & state
const shareDialogRef = ref(null)
const workDialogRef = ref(null)
const articleDialogRef = ref(null)
const selectedWork = ref(null)
const selectedArticle = ref(null)
const copiedTarget = ref('')
const canNativeShare = ref(false)
const pageUrl = ref('https://victorbalta.com')

// Sublime Newsletter form state
const newsletterEmailRef = ref(null)
const newsletterEmail = ref('')
const newsletterTouched = ref(false)
const newsletterInvalid = ref(false)
const newsletterErrorMessage = ref('')
const newsletterSubscribed = ref(false)
const newsletterSubmitting = ref(false)
const newsletterAnnouncement = ref('')

const cleanups = []

const linkedinSocial = computed(() => profile.socials.find((s) => s.icon === 'linkedin'))
const githubSocial = computed(() => profile.socials.find((s) => s.icon === 'github'))

function applyPalette(id, persist = true) {
  if (!palettes.some((p) => p.id === id)) return
  activePalette.value = id
  document.documentElement.setAttribute('data-palette', id)

  const meta = palettes.find((p) => p.id === id)
  const themeMeta = document.querySelector('meta[name="theme-color"]')
  if (themeMeta && meta) {
    themeMeta.setAttribute('content', meta.themeColor)
  }

  if (persist) {
    try {
      localStorage.setItem('vb-palette', id)
      const url = new URL(window.location.href)
      url.searchParams.set('p', id)
      window.history.replaceState({}, '', url.toString())
    } catch {
      // Ignore storage/history restrictions
    }
  }
}

function cyclePalette() {
  const idx = palettes.findIndex((p) => p.id === activePalette.value)
  const next = palettes[(idx + 1) % palettes.length]
  if (next) applyPalette(next.id)
}

const currentPaletteMeta = computed(
  () => palettes.find((p) => p.id === activePalette.value) || palettes[0]
)

function topicStyle(topic) {
  const key = (topic || '').toLowerCase()
  if (key === 'building') {
    return { backgroundColor: 'var(--topic-building-bg)', color: 'var(--topic-building-ink)' }
  }
  if (key === 'growth') {
    return { backgroundColor: 'var(--topic-growth-bg)', color: 'var(--topic-growth-ink)' }
  }
  if (key === 'product') {
    return { backgroundColor: 'var(--topic-product-bg)', color: 'var(--topic-product-ink)' }
  }
  return { backgroundColor: 'var(--topic-leadership-bg)', color: 'var(--topic-leadership-ink)' }
}

function badgeStyle(item) {
  if (item.status === 'Sold') {
    return { backgroundColor: 'var(--badge-sold-bg)', color: 'var(--badge-sold-ink)' }
  }
  if (item.status === 'Live' || item.status === 'Current') {
    return { backgroundColor: 'var(--badge-live-bg)', color: 'var(--badge-live-ink)' }
  }
  return { backgroundColor: 'var(--badge-chapter-bg)', color: 'var(--badge-chapter-ink)' }
}

function copyText(text, labelKey) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => {})
  }
  copiedTarget.value = labelKey
  setTimeout(() => {
    if (copiedTarget.value === labelKey) copiedTarget.value = ''
  }, 2000)
}

function openShareModal() {
  shareDialogRef.value?.showModal()
}

function closeShareModal() {
  closeAnimatedDialog(shareDialogRef.value)
}

function openWorkSheet(item) {
  selectedWork.value = item
  nextTick(() => {
    workDialogRef.value?.showModal()
  })
}

function closeWorkSheet() {
  closeAnimatedDialog(workDialogRef.value)
}

function openArticleReader(article) {
  selectedArticle.value = article
  nextTick(() => {
    articleDialogRef.value?.showModal()
  })
}

function closeArticleReader() {
  closeAnimatedDialog(articleDialogRef.value)
}

function jumpToNewsletterFromArticle() {
  closeArticleReader()
  setTimeout(() => {
    const el = document.getElementById('newsletter')
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setTimeout(() => newsletterEmailRef.value?.focus(), 320)
  }, 160)
}

async function triggerNativeShare() {
  if (!navigator.share) return
  try {
    await navigator.share({
      title: `${profile.name} — ${profile.title}`,
      text: profile.headline,
      url: pageUrl.value,
    })
  } catch {
    // User dismissed native share sheet
  }
}

const shareLinks = computed(() => {
  const encodedUrl = encodeURIComponent(pageUrl.value)
  const encodedText = encodeURIComponent(`Check out ${profile.name} — ${profile.headline}`)
  return {
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    x: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
    email: `mailto:?subject=${encodeURIComponent(profile.name + ' | Product Builder')}&body=${encodedText}%0A%0A${encodedUrl}`,
  }
})

// Accessible Newsletter Validation
function validateNewsletterEmail(announce = false) {
  const input = newsletterEmailRef.value
  const value = newsletterEmail.value.trim()
  const isEmpty = value.length === 0
  const isValid = !isEmpty && (input ? input.validity.valid : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))

  if (!isValid) {
    newsletterInvalid.value = true
    newsletterErrorMessage.value = isEmpty
      ? 'Please enter your email address.'
      : 'Please enter a valid email address.'
    if (announce) {
      newsletterAnnouncement.value = `Email address: ${newsletterErrorMessage.value}`
    }
    return false
  }

  newsletterInvalid.value = false
  newsletterErrorMessage.value = ''
  newsletterAnnouncement.value = ''
  return true
}

function handleNewsletterBlur() {
  if (!newsletterTouched.value && newsletterEmail.value.trim() === '') return
  validateNewsletterEmail(true)
}

function handleNewsletterInput() {
  newsletterTouched.value = true
  if (newsletterInvalid.value) {
    validateNewsletterEmail(false)
  }
}

function handleNewsletterSubmit() {
  newsletterTouched.value = true
  if (!validateNewsletterEmail(false)) {
    newsletterEmailRef.value?.focus()
    return
  }
  newsletterSubmitting.value = true
  setTimeout(() => {
    newsletterSubmitting.value = false
    newsletterSubscribed.value = true
    newsletterAnnouncement.value = `Subscribed ${newsletterEmail.value.trim()} to occasional notes.`
  }, 220)
}

function resetNewsletter() {
  newsletterSubscribed.value = false
  newsletterEmail.value = ''
  newsletterTouched.value = false
  newsletterInvalid.value = false
  newsletterErrorMessage.value = ''
  newsletterAnnouncement.value = ''
  nextTick(() => newsletterEmailRef.value?.focus())
}

// Generic Carousel Position Helper
function getClosestSlideIndex(track) {
  if (!track || !track.children.length) return 0
  const trackRect = track.getBoundingClientRect()
  const paddingLeft = parseFloat(getComputedStyle(track).paddingLeft) || 0
  const anchorX = trackRect.left + paddingLeft

  let bestIndex = 0
  let bestDistance = Infinity
  for (let i = 0; i < track.children.length; i++) {
    const rect = track.children[i].getBoundingClientRect()
    const distance = Math.abs(rect.left - anchorX)
    if (distance < bestDistance) {
      bestDistance = distance
      bestIndex = i
    }
  }
  return bestIndex
}

function scrollTrackToIndex(track, index) {
  if (!track || !track.children.length) return 0
  const total = track.children.length
  const targetIndex = ((index % total) + total) % total
  const slide = track.children[targetIndex]
  if (!slide) return 0
  const paddingLeft = parseFloat(getComputedStyle(track).paddingLeft) || 0
  track.scrollTo({ left: slide.offsetLeft - paddingLeft })
  return targetIndex
}

// Work Carousel handlers
function scrollToWorkSlide(index, announce = true) {
  workHasInteracted = announce
  currentWorkIndex.value = scrollTrackToIndex(workTrackRef.value, index)
}

function syncWorkSettled() {
  const idx = getClosestSlideIndex(workTrackRef.value)
  currentWorkIndex.value = idx
  if (workHasInteracted) {
    const item = filteredWork.value[idx]
    if (item) {
      workAnnouncement.value = `Showing ${idx + 1} of ${filteredWork.value.length}: ${item.name}`
    }
  }
}

function handleWorkScroll() {
  workHasInteracted = true
  if (workRaf === null) {
    workRaf = requestAnimationFrame(() => {
      currentWorkIndex.value = getClosestSlideIndex(workTrackRef.value)
      workRaf = null
    })
  }
  if (!('onscrollend' in window)) {
    clearTimeout(workEndTimer)
    workEndTimer = setTimeout(syncWorkSettled, 140)
  }
}

watch(activeFilter, async () => {
  currentWorkIndex.value = 0
  workHasInteracted = false
  await nextTick()
  workTrackRef.value?.scrollTo({ left: 0, behavior: 'auto' })
})

// Writing Carousel handlers
function scrollToWritingSlide(index, announce = true) {
  writingHasInteracted = announce
  currentWritingIndex.value = scrollTrackToIndex(writingTrackRef.value, index)
}

function syncWritingSettled() {
  const idx = getClosestSlideIndex(writingTrackRef.value)
  currentWritingIndex.value = idx
  if (writingHasInteracted) {
    const article = writing[idx]
    if (article) {
      writingAnnouncement.value = `Showing note ${idx + 1} of ${writing.length}: ${article.title}`
    }
  }
}

function handleWritingScroll() {
  writingHasInteracted = true
  if (writingRaf === null) {
    writingRaf = requestAnimationFrame(() => {
      currentWritingIndex.value = getClosestSlideIndex(writingTrackRef.value)
      writingRaf = null
    })
  }
  if (!('onscrollend' in window)) {
    clearTimeout(writingEndTimer)
    writingEndTimer = setTimeout(syncWritingSettled, 140)
  }
}

onMounted(() => {
  pageUrl.value = window.location.href
  canNativeShare.value = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const params = new URLSearchParams(window.location.search)
  const queryPalette = params.get('p')
  let savedPalette = null
  try {
    savedPalette = localStorage.getItem('vb-palette')
  } catch {
    savedPalette = null
  }
  const initialPalette = palettes.some((p) => p.id === queryPalette)
    ? queryPalette
    : palettes.some((p) => p.id === savedPalette)
      ? savedPalette
      : 'midnight'
  applyPalette(initialPalette, false)

  if (heroSentinelRef.value && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        isScrolled.value = !entries[0].isIntersecting
      },
      { threshold: 0 }
    )
    observer.observe(heroSentinelRef.value)
    cleanups.push(() => observer.disconnect())
  }

  cleanups.push(attachDialogEnhancements(shareDialogRef.value))
  cleanups.push(attachDialogEnhancements(workDialogRef.value))
  cleanups.push(attachDialogEnhancements(articleDialogRef.value))

  if ('onscrollend' in window) {
    const wt = workTrackRef.value
    const wrt = writingTrackRef.value
    if (wt) {
      wt.addEventListener('scrollend', syncWorkSettled)
      cleanups.push(() => wt.removeEventListener('scrollend', syncWorkSettled))
    }
    if (wrt) {
      wrt.addEventListener('scrollend', syncWritingSettled)
      cleanups.push(() => wrt.removeEventListener('scrollend', syncWritingSettled))
    }
  }
})

onBeforeUnmount(() => {
  cleanups.forEach((fn) => fn())
  if (workRaf !== null) cancelAnimationFrame(workRaf)
  if (writingRaf !== null) cancelAnimationFrame(writingRaf)
  clearTimeout(workEndTimer)
  clearTimeout(writingEndTimer)
})
</script>

<template>
  <div id="top" class="studio-canvas">
    <a href="#main-content" class="skip-link visually-hidden">Skip to content</a>

    <div class="studio-shell">
      <!-- Sticky Top Chrome -->
      <header class="top-chrome">
        <div class="top-chrome-inner">
          <a
            href="#top"
            class="brand-chip"
            :class="{ 'is-scrolled': isScrolled }"
            aria-label="Victor Balta — Back to top"
          >
            <span
              class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
              style="background: var(--accent); color: var(--accent-ink);"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2 2 7l10 5 10-5-10-5Z" />
                <path d="m2 12 10 5 10-5" />
                <path d="m2 17 10 5 10-5" />
              </svg>
            </span>
            <span class="brand-chip-name">{{ profile.name }}</span>
          </a>

          <nav aria-label="Page sections" class="top-nav-pill">
            <a href="#work" class="top-nav-link hidden sm:inline-flex">Work</a>
            <a v-if="showWriting" href="#writing" class="top-nav-link hidden sm:inline-flex">Writing</a>
            <button
              type="button"
              class="icon-circle-btn"
              :aria-label="`Switch color theme (current: ${currentPaletteMeta.label})`"
              @click="cyclePalette"
            >
              <span
                class="h-3.5 w-3.5 rounded-full ring-2 ring-current/25"
                :style="{ backgroundColor: currentPaletteMeta.swatch }"
                aria-hidden="true"
              ></span>
            </button>
            <button
              type="button"
              class="icon-circle-btn"
              aria-label="Share this page"
              @click="openShareModal"
            >
              <svg viewBox="0 0 24 24" class="h-[17px] w-[17px]" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 3v12" />
                <path d="m7 8 5-5 5 5" />
                <path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
              </svg>
            </button>
          </nav>
        </div>
      </header>

      <main id="main-content" tabindex="-1" class="outline-none">
        <!-- 1. Full-Bleed Portrait Hero Stage -->
        <section class="relative pb-7">
          <div ref="heroSentinelRef" class="pointer-events-none absolute top-0 left-0 h-28 w-px" aria-hidden="true"></div>

          <div class="hero-photo-stage">
            <img
              :src="profile.image"
              :alt="profile.name"
              width="800"
              height="1200"
              fetchpriority="high"
              class="hero-photo"
            />
          </div>

          <div class="hero-copy">
            <div
              class="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold"
              style="background: var(--surface-card); border: 1px solid var(--border); color: var(--heading);"
            >
              <span class="live-dot" aria-hidden="true"></span>
              <span>{{ profile.currentRole }}</span>
            </div>

            <h1 class="hero-headline">
              Product builder turning
              <span class="headline-accent">insights into impact.</span>
            </h1>

            <p class="mx-auto mt-3 max-w-[38ch] text-[0.92rem] leading-relaxed" style="color: var(--muted);">
              {{ profile.about }}
            </p>

            <div class="mt-5 flex items-center justify-center gap-2.5">
              <a
                v-if="linkedinSocial"
                :href="linkedinSocial.url"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-action btn-primary px-6"
              >
                <svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0 fill-current" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                </svg>
                <span>LinkedIn</span>
                <span class="arrow-shift" aria-hidden="true">→</span>
              </a>

              <a
                v-if="githubSocial"
                :href="githubSocial.url"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-action btn-secondary px-5"
              >
                <svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0 fill-current" aria-hidden="true">
                  <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
                </svg>
                <span>GitHub</span>
              </a>
            </div>
          </div>
        </section>

        <!-- 2. Lenny-Style 1-over-2 Visual Spotlight Bento -->
        <section aria-labelledby="spotlight-heading" class="px-5 pb-8">
          <div class="mb-3.5 flex items-baseline justify-between gap-2">
            <h2 id="spotlight-heading" class="font-heading text-[1.22rem] font-bold tracking-[-0.02em]">
              Selected <span class="headline-accent">highlights</span>
            </h2>
            <span class="font-mono-label text-[0.68rem]" style="color: var(--muted);">
              TAP TO INSPECT
            </span>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <!-- Top Full-Width Spotlight Card -->
            <button
              v-if="stationboardItem"
              type="button"
              class="bento-tile col-span-2 p-4"
              @click="openWorkSheet(stationboardItem)"
            >
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-3.5">
                  <div class="tilted-frame h-14 w-14 shrink-0 -rotate-2">
                    <img
                      :src="stationboardItem.image"
                      :alt="stationboardItem.name"
                      width="56"
                      height="56"
                      loading="lazy"
                      decoding="async"
                      class="h-full w-full rounded-lg object-cover"
                    />
                  </div>
                  <div>
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="font-heading text-base font-bold" style="color: var(--heading);">
                        {{ stationboardItem.name }}
                      </span>
                      <span
                        class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono-label text-[0.63rem] font-semibold uppercase"
                        :style="badgeStyle(stationboardItem)"
                      >
                        <span class="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true"></span>
                        Live
                      </span>
                    </div>
                    <p class="mt-1 text-xs leading-relaxed" style="color: var(--muted);">
                      {{ stationboardItem.description }}
                    </p>
                  </div>
                </div>
                <span class="text-sm font-semibold" style="color: var(--muted);" aria-hidden="true">↗</span>
              </div>
            </button>

            <!-- Bottom-Left Spotlight Card: cretelocals.com -->
            <button
              v-if="cretelocalsItem"
              type="button"
              class="bento-tile justify-between p-4"
              @click="openWorkSheet(cretelocalsItem)"
            >
              <div class="flex items-center justify-between gap-1">
                <span
                  class="rounded-full px-2 py-0.5 font-mono-label text-[0.63rem] font-semibold uppercase"
                  :style="badgeStyle(cretelocalsItem)"
                >
                  Built &amp; Sold
                </span>
                <span class="text-xs" style="color: var(--muted);" aria-hidden="true">↗</span>
              </div>

              <div class="mx-auto my-3.5">
                <div class="tilted-frame h-16 w-16 -rotate-3">
                  <img
                    :src="cretelocalsItem.image"
                    :alt="cretelocalsItem.name"
                    width="64"
                    height="64"
                    loading="lazy"
                    decoding="async"
                    class="h-full w-full rounded-lg object-cover"
                  />
                </div>
              </div>

              <div>
                <div class="font-heading text-[0.94rem] font-bold leading-snug" style="color: var(--heading);">
                  {{ cretelocalsItem.name }}
                </div>
                <p class="mt-0.5 text-xs leading-snug" style="color: var(--muted);">
                  Travel marketplace, acquired.
                </p>
              </div>
            </button>

            <!-- Bottom-Right Spotlight Card: thermelust.com -->
            <button
              v-if="thermelustItem"
              type="button"
              class="bento-tile justify-between p-4"
              @click="openWorkSheet(thermelustItem)"
            >
              <div class="flex items-center justify-between gap-1">
                <span
                  class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono-label text-[0.63rem] font-semibold uppercase"
                  :style="badgeStyle(thermelustItem)"
                >
                  <span class="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true"></span>
                  Live
                </span>
                <span class="text-xs" style="color: var(--muted);" aria-hidden="true">↗</span>
              </div>

              <div class="mx-auto my-3.5">
                <div class="tilted-frame h-16 w-16 rotate-3">
                  <img
                    :src="thermelustItem.image"
                    :alt="thermelustItem.name"
                    width="64"
                    height="64"
                    loading="lazy"
                    decoding="async"
                    class="h-full w-full rounded-lg object-cover"
                  />
                </div>
              </div>

              <div>
                <div class="font-heading text-[0.94rem] font-bold leading-snug" style="color: var(--heading);">
                  {{ thermelustItem.name }}
                </div>
                <p class="mt-0.5 text-xs leading-snug" style="color: var(--muted);">
                  Wellness &amp; thermal spa travel.
                </p>
              </div>
            </button>
          </div>
        </section>

        <!-- 3. Work & Projects — 3:2 Visual Carousel (Companies + Indie Builds Unified) -->
        <section
          id="work"
          aria-roledescription="carousel"
          aria-label="Work and projects"
          class="pb-8 scroll-mt-16"
        >
          <div class="mb-3 flex items-center justify-between gap-2 px-5">
            <div>
              <h2 class="font-heading text-[1.22rem] font-bold tracking-[-0.02em]">
                Work &amp; <span class="headline-accent">projects</span>
              </h2>
              <p class="mt-0.5 text-xs" style="color: var(--muted);">
                Products I’ve built and teams I’ve helped shape.
              </p>
            </div>

            <div class="flex items-center gap-1.5">
              <button
                type="button"
                class="carousel-arrow-btn"
                aria-label="Previous work item"
                @click="scrollToWorkSlide(currentWorkIndex - 1, true)"
              >
                <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                class="carousel-arrow-btn"
                aria-label="Next work item"
                @click="scrollToWorkSlide(currentWorkIndex + 1, true)"
              >
                <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Filter Pills -->
          <div class="mb-3 flex flex-wrap items-center gap-1.5 px-5" role="group" aria-label="Filter work and projects">
            <button
              v-for="filter in filters"
              :key="filter.id"
              type="button"
              :aria-pressed="activeFilter === filter.id"
              class="min-h-[30px] rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer"
              :style="
                activeFilter === filter.id
                  ? 'background: var(--accent); color: var(--accent-ink); border: 1px solid transparent;'
                  : 'background: var(--surface-card); color: var(--muted); border: 1px solid var(--border);'
              "
              @click="activeFilter = filter.id"
            >
              {{ filter.label }}
              <span class="ml-0.5 opacity-75">({{ filter.count }})</span>
            </button>
          </div>

          <!-- 3:2 Visual Peeking Track -->
          <div
            ref="workTrackRef"
            class="carousel-track"
            tabindex="0"
            role="group"
            aria-label="Work and project slides"
            @scroll.passive="handleWorkScroll"
          >
            <div
              v-for="(item, index) in filteredWork"
              :key="item.id"
              role="group"
              aria-roledescription="slide"
              :aria-label="`${index + 1} of ${filteredWork.length}`"
              class="carousel-slide"
            >
              <button
                type="button"
                class="carousel-card-btn group"
                @click="openWorkSheet(item)"
              >
                <div
                  class="carousel-stage flex flex-col justify-between p-4"
                  style="background: var(--newsletter-bg);"
                >
                  <div class="flex items-start justify-between gap-2">
                    <span
                      class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono-label text-[0.64rem] font-semibold uppercase"
                      :style="badgeStyle(item)"
                    >
                      <span
                        v-if="item.status === 'Live' || item.status === 'Current'"
                        class="h-1.5 w-1.5 rounded-full bg-emerald-400"
                        aria-hidden="true"
                      ></span>
                      {{ item.kind === 'company' && item.status !== 'Current' ? item.period : item.status }}
                    </span>

                    <span
                      class="inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      style="background: var(--surface-subtle); color: var(--heading); border: 1px solid var(--border);"
                      aria-hidden="true"
                    >
                      ↗
                    </span>
                  </div>

                  <div class="flex items-center justify-center py-1">
                    <div
                      class="h-20 w-20 overflow-hidden rounded-2xl bg-white p-2 shadow-md transition-transform duration-200 group-hover:scale-105"
                      style="border: 1px solid rgba(15, 23, 42, 0.1);"
                    >
                      <img
                        :src="item.image"
                        :alt="item.name"
                        width="80"
                        height="80"
                        loading="lazy"
                        decoding="async"
                        class="h-full w-full rounded-xl object-contain"
                      />
                    </div>
                  </div>

                  <div class="flex items-center justify-between gap-2 font-mono-label text-[0.68rem]" style="color: var(--muted);">
                    <span class="truncate">{{ item.domain }}</span>
                    <span class="shrink-0 opacity-80">{{ item.subtitle }}</span>
                  </div>
                </div>

                <!-- Caption Below Card (Lenny Carousel Rhythm) -->
                <div class="mt-2.5 px-0.5">
                  <h3 class="font-heading text-[0.98rem] font-bold leading-snug" style="color: var(--heading);">
                    {{ item.name }}
                  </h3>
                  <p class="mt-0.5 line-clamp-2 text-[0.82rem] leading-snug" style="color: var(--muted);">
                    {{ item.description }}
                  </p>
                </div>
              </button>
            </div>
          </div>

          <p class="visually-hidden" role="status" aria-live="polite">
            {{ workAnnouncement }}
          </p>

          <nav
            v-if="filteredWork.length > 1"
            aria-label="Choose a work slide"
            class="mt-1.5 flex items-center justify-center"
          >
            <button
              v-for="(item, index) in filteredWork"
              :key="`wdot-${item.id}`"
              type="button"
              class="carousel-marker-btn"
              :aria-label="`Go to ${index + 1}: ${item.name}`"
              :aria-current="currentWorkIndex === index ? 'true' : undefined"
              @click="scrollToWorkSlide(index, true)"
            >
              <span class="carousel-marker-dot" aria-hidden="true"></span>
            </button>
          </nav>
        </section>

        <!-- 4. Writing — Editorial Carousel (Hidden until showWriting = true) -->
        <section
          v-if="showWriting"
          id="writing"
          aria-roledescription="carousel"
          aria-label="Writing and notes"
          class="pb-6 scroll-mt-16"
        >
          <div class="mb-3 flex items-center justify-between gap-2 px-5">
            <div>
              <h2 class="font-heading text-[1.22rem] font-bold tracking-[-0.02em]">
                Recent <span class="headline-accent">writing</span>
              </h2>
              <p class="mt-0.5 text-xs" style="color: var(--muted);">
                Short notes on product craft, growth, and building.
              </p>
            </div>

            <div class="flex items-center gap-1.5">
              <button
                type="button"
                class="carousel-arrow-btn"
                aria-label="Previous note"
                @click="scrollToWritingSlide(currentWritingIndex - 1, true)"
              >
                <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                class="carousel-arrow-btn"
                aria-label="Next note"
                @click="scrollToWritingSlide(currentWritingIndex + 1, true)"
              >
                <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>

          <div
            ref="writingTrackRef"
            class="carousel-track"
            tabindex="0"
            role="group"
            aria-label="Writing slides"
            @scroll.passive="handleWritingScroll"
          >
            <div
              v-for="(article, index) in writing"
              :key="article.id"
              role="group"
              aria-roledescription="slide"
              :aria-label="`${index + 1} of ${writing.length}`"
              class="carousel-slide"
            >
              <button
                type="button"
                class="carousel-card-btn group"
                @click="openArticleReader(article)"
              >
                <!-- Editorial 3:2 Cover Card -->
                <div class="carousel-stage flex flex-col justify-between p-4">
                  <div class="flex items-center justify-between gap-2">
                    <span
                      class="rounded-full px-2.5 py-0.5 font-mono-label text-[0.64rem] font-semibold uppercase"
                      :style="topicStyle(article.topic)"
                    >
                      {{ article.topic }}
                    </span>
                    <span class="font-mono-label text-[0.68rem]" style="color: var(--muted);">
                      {{ article.readTime }}
                    </span>
                  </div>

                  <h3 class="my-auto py-2 font-heading text-[1.12rem] font-bold leading-snug tracking-[-0.02em]" style="color: var(--heading);">
                    {{ article.title }}
                  </h3>

                  <div class="flex items-center justify-between text-xs font-semibold" style="color: var(--muted);">
                    <span class="font-mono-label text-[0.68rem]">{{ article.date }}</span>
                    <span class="transition-transform duration-150 group-hover:translate-x-0.5" style="color: var(--heading);">
                      Read note →
                    </span>
                  </div>
                </div>

                <!-- Summary Below -->
                <p class="mt-2 line-clamp-2 px-0.5 text-[0.81rem] leading-snug" style="color: var(--muted);">
                  {{ article.summary }}
                </p>
              </button>
            </div>
          </div>

          <p class="visually-hidden" role="status" aria-live="polite">
            {{ writingAnnouncement }}
          </p>

          <nav aria-label="Choose a writing note" class="mt-1.5 flex items-center justify-center">
            <button
              v-for="(article, index) in writing"
              :key="`dot-${article.id}`"
              type="button"
              class="carousel-marker-btn"
              :aria-label="`Go to note ${index + 1}: ${article.title}`"
              :aria-current="currentWritingIndex === index ? 'true' : undefined"
              @click="scrollToWritingSlide(index, true)"
            >
              <span class="carousel-marker-dot" aria-hidden="true"></span>
            </button>
          </nav>
        </section>

        <!-- 5. Sublime Compact Newsletter Strip (At the Bottom) -->
        <section id="newsletter" aria-labelledby="newsletter-heading" class="px-5 pb-6 scroll-mt-16">
          <div class="sublime-newsletter px-3.5 py-3">
            <div
              v-if="newsletterSubscribed"
              class="flex flex-wrap items-center justify-between gap-2 py-1"
            >
              <div class="flex items-center gap-2 text-xs font-semibold" style="color: var(--badge-live-ink);">
                <span aria-hidden="true">✓</span>
                <span>You’re on the list ({{ newsletterEmail.trim() }}) — concept preview</span>
              </div>
              <button
                type="button"
                class="text-xs font-semibold underline cursor-pointer bg-transparent border-0 p-1"
                style="color: var(--muted);"
                @click="resetNewsletter"
              >
                Reset
              </button>
            </div>

            <form
              v-else
              novalidate
              aria-labelledby="newsletter-heading"
              @submit.prevent="handleNewsletterSubmit"
            >
              <div class="flex flex-col gap-3">
                <div class="flex items-center gap-3 min-w-0">
                  <img
                    :src="profile.editorialPhoto"
                    alt=""
                    width="42"
                    height="42"
                    loading="lazy"
                    decoding="async"
                    class="h-10 w-10 shrink-0 rounded-xl object-cover"
                    style="border: 1px solid var(--border-strong);"
                  />
                  <div class="min-w-0">
                    <h2 id="newsletter-heading" class="font-heading text-[0.88rem] font-bold leading-tight">
                      {{ newsletter.title }}
                    </h2>
                    <p class="mt-0.5 text-[0.76rem] leading-snug" style="color: var(--muted);">
                      {{ newsletter.subtitle }}
                    </p>
                  </div>
                </div>

                <div class="flex items-center gap-2">
                  <div class="min-w-0 flex-1">
                    <label for="newsletter-email" class="visually-hidden">
                      Email address
                    </label>
                    <input
                      id="newsletter-email"
                      ref="newsletterEmailRef"
                      v-model="newsletterEmail"
                      type="email"
                      name="email"
                      required
                      autocomplete="email"
                      autocorrect="off"
                      autocapitalize="none"
                      spellcheck="false"
                      enterkeyhint="send"
                      :placeholder="newsletter.placeholder"
                      :aria-invalid="newsletterInvalid ? 'true' : 'false'"
                      :aria-describedby="newsletterInvalid ? 'newsletter-email-error' : undefined"
                      data-error="newsletter-email-error"
                      class="sublime-input"
                      :class="{ 'is-invalid': newsletterInvalid }"
                      @blur="handleNewsletterBlur"
                      @input="handleNewsletterInput"
                    />
                  </div>
                  <button
                    type="submit"
                    :disabled="newsletterSubmitting"
                    class="btn-action btn-primary shrink-0 px-5 text-xs"
                  >
                    <span>{{ newsletterSubmitting ? '…' : newsletter.ctaLabel }}</span>
                    <span v-if="!newsletterSubmitting" class="arrow-shift" aria-hidden="true">→</span>
                  </button>
                </div>
              </div>

              <p
                v-if="newsletterInvalid"
                id="newsletter-email-error"
                class="mt-2 flex items-center gap-1.5 text-xs font-semibold"
                style="color: var(--error-ink);"
              >
                <span aria-hidden="true">!</span>
                <span>{{ newsletterErrorMessage }}</span>
              </p>
            </form>

            <p class="visually-hidden" role="status" aria-live="polite">
              {{ newsletterAnnouncement }}
            </p>
          </div>
        </section>

        <!-- 6. Footer with macOS-Style Magnifying Social Dock -->
        <footer class="px-5 pb-8 pt-1 text-center">
          <nav aria-label="Quick links dock" class="social-dock">
            <a
              v-if="linkedinSocial"
              :href="linkedinSocial.url"
              target="_blank"
              rel="noopener noreferrer"
              class="dock-item"
              aria-label="LinkedIn"
            >
              <span class="dock-tooltip" aria-hidden="true">LinkedIn</span>
              <svg viewBox="0 0 24 24" class="h-5 w-5 fill-current" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
              </svg>
            </a>

            <a
              v-if="githubSocial"
              :href="githubSocial.url"
              target="_blank"
              rel="noopener noreferrer"
              class="dock-item"
              aria-label="GitHub"
            >
              <span class="dock-tooltip" aria-hidden="true">GitHub</span>
              <svg viewBox="0 0 24 24" class="h-5 w-5 fill-current" aria-hidden="true">
                <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
              </svg>
            </a>

            <a
              v-if="stationboardItem"
              :href="stationboardItem.link"
              target="_blank"
              rel="noopener noreferrer"
              class="dock-item"
              aria-label="stationboard.live"
            >
              <span class="dock-tooltip" aria-hidden="true">Stationboard</span>
              <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="4" y="3" width="16" height="15" rx="3" />
                <path d="M4 11h16" />
                <path d="M12 3v8" />
                <path d="m8 21 2-3" />
                <path d="m16 21-2-3" />
                <circle cx="8.5" cy="14.5" r="1" fill="currentColor" />
                <circle cx="15.5" cy="14.5" r="1" fill="currentColor" />
              </svg>
            </a>

            <a
              v-if="airTransferItem"
              :href="airTransferItem.link"
              target="_blank"
              rel="noopener noreferrer"
              class="dock-item"
              aria-label="Air Transfer"
            >
              <span class="dock-tooltip" aria-hidden="true">Air Transfer</span>
              <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 3v12" />
                <path d="m7 8 5-5 5 5" />
                <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
              </svg>
            </a>

            <button
              type="button"
              class="dock-item"
              aria-label="Share this page"
              @click="openShareModal"
            >
              <span class="dock-tooltip" aria-hidden="true">Share</span>
              <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <path d="m8.59 13.51 6.83 3.98" />
                <path d="m15.41 6.51-6.82 3.98" />
              </svg>
            </button>
          </nav>

          <ul class="m-0 mt-3 flex list-none flex-wrap justify-center gap-1.5 p-0" role="list" aria-label="Areas of craft">
            <li
              v-for="skill in skills"
              :key="skill"
              class="rounded-full px-2.5 py-0.5 font-mono-label text-[0.66rem]"
              style="background: var(--surface-card); color: var(--muted); border: 1px solid var(--border);"
            >
              {{ skill }}
            </li>
          </ul>

          <p class="mt-4 font-mono-label text-[0.7rem]" style="color: var(--muted);">
            © {{ new Date().getFullYear() }} {{ profile.name }}
          </p>
        </footer>
      </main>
    </div>

    <!-- Article Reader Modal (<dialog closedby="any">) -->
    <dialog
      ref="articleDialogRef"
      closedby="any"
      aria-labelledby="article-reader-title"
      class="reader-dialog"
    >
      <div v-if="selectedArticle" class="p-6">
        <div class="flex items-start justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <span
              class="rounded-full px-2.5 py-0.5 font-mono-label text-[0.68rem] font-semibold uppercase"
              :style="topicStyle(selectedArticle.topic)"
            >
              {{ selectedArticle.topic }}
            </span>
            <span class="font-mono-label text-xs" style="color: var(--muted);">
              {{ selectedArticle.date }} · {{ selectedArticle.readTime }}
            </span>
          </div>

          <button
            type="button"
            autofocus
            aria-label="Close note reader"
            class="carousel-arrow-btn shrink-0"
            @click="closeArticleReader"
          >
            <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <h1 id="article-reader-title" class="font-heading mt-3.5 text-[1.4rem] font-bold leading-tight tracking-[-0.025em]">
          {{ selectedArticle.title }}
        </h1>

        <p class="mt-2 text-sm leading-relaxed" style="color: var(--muted);">
          {{ selectedArticle.summary }}
        </p>

        <div class="mt-5 space-y-4 pt-5 text-[0.94rem] leading-relaxed" style="border-top: 1px solid var(--border); color: var(--ink);">
          <p v-for="(paragraph, idx) in selectedArticle.body" :key="idx">
            {{ paragraph }}
          </p>
        </div>

        <div
          class="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5"
          style="background: var(--surface-card); border: 1px solid var(--border);"
        >
          <span class="text-xs" style="color: var(--muted);">
            Want occasional notes like this?
          </span>
          <button
            type="button"
            class="btn-action btn-primary min-h-[36px] px-4 py-1 text-xs"
            @click="jumpToNewsletterFromArticle"
          >
            <span>Join newsletter</span>
            <span class="arrow-shift" aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </dialog>

    <!-- Native Share Modal (<dialog closedby="any">) -->
    <dialog
      ref="shareDialogRef"
      closedby="any"
      aria-labelledby="share-dialog-title"
      class="hub-dialog"
    >
      <div class="p-5">
        <div class="flex items-center justify-between gap-3">
          <h1 id="share-dialog-title" class="font-heading text-[1.2rem] font-bold tracking-[-0.02em]">
            Share {{ profile.name }}
          </h1>
          <button
            type="button"
            autofocus
            aria-label="Close share dialog"
            class="carousel-arrow-btn"
            @click="closeShareModal"
          >
            <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <button
          type="button"
          class="surface-card surface-card-interactive mt-4 flex w-full items-center gap-3.5 p-3.5 text-left"
          @click="copyText(pageUrl, 'card')"
        >
          <img
            :src="profile.image"
            :alt="profile.name"
            width="56"
            height="56"
            class="h-14 w-14 shrink-0 rounded-xl object-cover object-top"
            style="border: 1px solid var(--border);"
          />
          <div class="min-w-0 flex-1">
            <div class="font-heading text-base font-bold leading-tight" style="color: var(--heading);">
              {{ profile.name }}
            </div>
            <div class="mt-0.5 truncate text-xs" style="color: var(--muted);">
              {{ profile.currentRole }}
            </div>
            <div
              class="mt-1.5 inline-flex items-center rounded-full px-2.5 py-0.5 font-mono-label text-[0.68rem] font-semibold"
              style="background: var(--accent-soft); color: var(--heading);"
            >
              {{ copiedTarget === 'card' ? '✓ Link copied' : 'Tap to copy URL' }}
            </div>
          </div>
        </button>

        <div class="mt-5 grid grid-cols-4 gap-3 text-center">
          <button
            type="button"
            class="flex flex-col items-center gap-1.5 cursor-pointer group"
            @click="copyText(pageUrl, 'btn')"
          >
            <span
              class="flex h-12 w-12 items-center justify-center rounded-full transition-transform duration-150 group-hover:-translate-y-0.5"
              style="background: var(--accent); color: var(--accent-ink);"
            >
              <svg v-if="copiedTarget !== 'btn'" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              <svg v-else viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </span>
            <span class="text-xs font-semibold" style="color: var(--heading);">
              {{ copiedTarget === 'btn' ? 'Copied!' : 'Copy link' }}
            </span>
          </button>

          <a
            :href="shareLinks.linkedin"
            target="_blank"
            rel="noopener noreferrer"
            class="flex flex-col items-center gap-1.5 no-underline group"
          >
            <span
              class="flex h-12 w-12 items-center justify-center rounded-full transition-transform duration-150 group-hover:-translate-y-0.5"
              style="background: var(--surface-card); color: var(--heading); border: 1px solid var(--border-strong);"
            >
              <svg viewBox="0 0 24 24" class="h-5 w-5 fill-current" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
              </svg>
            </span>
            <span class="text-xs font-semibold" style="color: var(--heading);">LinkedIn</span>
          </a>

          <a
            :href="shareLinks.x"
            target="_blank"
            rel="noopener noreferrer"
            class="flex flex-col items-center gap-1.5 no-underline group"
          >
            <span
              class="flex h-12 w-12 items-center justify-center rounded-full transition-transform duration-150 group-hover:-translate-y-0.5"
              style="background: var(--surface-card); color: var(--heading); border: 1px solid var(--border-strong);"
            >
              <svg viewBox="0 0 24 24" class="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </span>
            <span class="text-xs font-semibold" style="color: var(--heading);">X</span>
          </a>

          <a
            :href="shareLinks.email"
            class="flex flex-col items-center gap-1.5 no-underline group"
          >
            <span
              class="flex h-12 w-12 items-center justify-center rounded-full transition-transform duration-150 group-hover:-translate-y-0.5"
              style="background: var(--surface-card); color: var(--heading); border: 1px solid var(--border-strong);"
            >
              <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-10 6L2 7" />
              </svg>
            </span>
            <span class="text-xs font-semibold" style="color: var(--heading);">Email</span>
          </a>
        </div>

        <button
          v-if="canNativeShare"
          type="button"
          class="btn-action btn-secondary mt-4 w-full"
          @click="triggerNativeShare"
        >
          <span>More share options…</span>
        </button>
      </div>
    </dialog>

    <!-- Work & Project Quick-View Bottom Sheet (<dialog closedby="any">) -->
    <dialog
      ref="workDialogRef"
      closedby="any"
      aria-labelledby="work-sheet-title"
      class="project-sheet"
    >
      <div v-if="selectedWork" class="p-5 pb-7">
        <div class="mx-auto mb-4 h-1 w-10 rounded-full" style="background: var(--border-strong);" aria-hidden="true"></div>

        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-3.5">
            <div class="h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-white p-1.5 shadow-sm" style="border: 1px solid var(--border);">
              <img
                :src="selectedWork.image"
                :alt="selectedWork.name"
                width="56"
                height="56"
                class="h-full w-full rounded-xl object-contain"
              />
            </div>
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h1 id="work-sheet-title" class="font-heading text-[1.28rem] font-bold leading-tight tracking-[-0.02em]">
                  {{ selectedWork.name }}
                </h1>
                <span
                  class="rounded-full px-2 py-0.5 font-mono-label text-[0.65rem] font-semibold uppercase"
                  :style="badgeStyle(selectedWork)"
                >
                  {{ selectedWork.kind === 'company' ? selectedWork.period : selectedWork.status }}
                </span>
              </div>
              <p class="mt-0.5 text-xs font-medium" style="color: var(--muted);">
                {{ selectedWork.subtitle }} · <span class="font-mono-label">{{ selectedWork.domain }}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            autofocus
            aria-label="Close details"
            class="carousel-arrow-btn shrink-0"
            @click="closeWorkSheet"
          >
            <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p class="mt-4 text-[0.92rem] leading-relaxed" style="color: var(--ink);">
          {{ selectedWork.story || selectedWork.description }}
        </p>

        <div class="mt-3.5 flex flex-wrap gap-1.5">
          <span
            v-for="tag in selectedWork.tech"
            :key="tag"
            class="rounded-full px-2.5 py-0.5 font-mono-label text-xs font-medium"
            style="background: var(--surface-subtle); color: var(--heading); border: 1px solid var(--border);"
          >
            {{ tag }}
          </span>
        </div>

        <div v-if="selectedWork.link" class="mt-5" style="border-top: 1px solid var(--border);">
          <a
            :href="selectedWork.link"
            target="_blank"
            rel="noopener noreferrer"
            class="group flex items-center justify-between py-3.5 text-[0.94rem] font-bold no-underline"
            style="color: var(--heading); border-bottom: 1px solid var(--border);"
          >
            <span>Visit {{ selectedWork.name }}</span>
            <span class="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true">↗</span>
          </a>

          <button
            type="button"
            class="flex w-full items-center justify-between py-3.5 text-left text-[0.92rem] font-semibold cursor-pointer"
            style="color: var(--muted);"
            @click="copyText(selectedWork.link, 'work')"
          >
            <span>{{ copiedTarget === 'work' ? '✓ Link copied!' : 'Copy URL' }}</span>
            <span aria-hidden="true">{{ copiedTarget === 'work' ? '✓' : '⎘' }}</span>
          </button>
        </div>
      </div>
    </dialog>
  </div>
</template>
