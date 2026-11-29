<template>
  <div class="mx-auto flex max-w-lg flex-col py-2">
    <p class="eyebrow">{{ m.success.idLabel }}: {{ code }}</p>
    <h1 class="mt-2 text-2xl font-medium text-brand-700">{{ m.success.title }}</h1>
    <p class="mt-1 text-sm text-ink/70">
      <template v-if="emailSent">{{ fmt(m.success.emailSent, { email }) }}</template>
      <template v-else>{{ m.success.emailFailed }}</template>
    </p>

    <dl class="mt-5 divide-y divide-sand-200 rounded-xl border border-sand-300 bg-white text-sm">
      <div class="flex justify-between gap-4 px-4 py-2.5">
        <dt class="text-ink/60">{{ m.success.status }}</dt>
        <dd class="font-semibold text-accent-700">{{ m.success.statusNames[status] }}</dd>
      </div>
      <div class="flex justify-between gap-4 px-4 py-2.5">
        <dt class="text-ink/60">{{ m.success.rowService }}</dt>
        <dd class="text-right font-medium">{{ m.services[serviceId].name }}</dd>
      </div>
      <div class="flex justify-between gap-4 px-4 py-2.5">
        <dt class="text-ink/60">{{ m.success.rowSchedule }}</dt>
        <dd class="text-right font-medium">{{ dateText(date) }}, {{ time }} WIB</dd>
      </div>
      <div v-if="localStart" class="flex justify-between gap-4 px-4 py-2.5">
        <dt class="text-ink/60">{{ m.success.rowLocal }}</dt>
        <dd class="text-right font-medium">{{ localStart }}</dd>
      </div>
      <div class="flex items-baseline justify-between gap-4 bg-brand-50 px-4 py-3">
        <dt class="font-semibold">{{ m.success.rowPrice }}</dt>
        <dd class="text-right">
          <span v-if="discount" class="mr-2 text-xs text-ink/45 line-through">{{ rupiah(base) }}</span>
          <span class="text-lg font-semibold text-brand-700">{{ rupiah(total) }}</span>
        </dd>
      </div>
    </dl>

    <!-- Rekening tujuan: hanya tampil di sini (brief bagian 7) -->
    <section class="mt-5 rounded-2xl border border-sand-300 bg-sand-50 p-4" aria-labelledby="pay-title">
      <h2 id="pay-title" class="font-display text-lg font-medium text-brand-700">{{ m.success.transferTo }}</h2>
      <ul class="mt-3 space-y-2">
        <li v-for="b in SITE.payment.banks" :key="b.bank" class="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3">
          <span>
            <span class="block text-xs font-semibold uppercase tracking-wider text-ink/55">{{ b.bank }}</span>
            <span class="font-mono text-base font-bold tracking-wide">{{ b.account }}</span>
            <span class="block text-xs text-ink/60">{{ fmt(m.success.holder, { name: b.name }) }}</span>
          </span>
          <button
            type="button"
            class="rounded-lg border border-sand-300 px-2.5 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-50"
            @click="copy(b.account, b.bank)"
          >
            {{ copied === b.bank ? m.success.copied : m.success.copy }}
          </button>
        </li>
      </ul>
      <p class="mt-2 text-xs text-ink/60">{{ m.success.otherMethods }}</p>
    </section>

    <!-- Batas bayar -->
    <section class="mt-4 rounded-2xl p-4" :class="expired ? 'bg-red-50 text-red-800' : 'bg-accent-50 text-accent-700'" aria-live="polite">
      <p class="text-sm font-semibold">{{ m.success.payBefore }}: {{ deadlineLabel }}</p>
      <p v-if="!expired && remaining" class="mt-0.5 font-mono text-lg font-bold">{{ fmt(m.success.remaining, { t: remaining }) }}</p>
      <p class="mt-1 text-xs">{{ expired ? m.success.expired : m.success.payBeforeNote }}</p>
    </section>

    <p class="mt-4 text-sm leading-relaxed text-ink/80">{{ m.success.afterTransfer }}</p>
    <p v-if="discount" class="mt-2 text-sm leading-relaxed text-ink/80">{{ m.success.discountProof }}</p>

    <a :href="waHref" target="_blank" rel="noopener" class="btn-primary mt-5 w-full" @click="markProof">
      <WhatsAppIcon class="h-4 w-4" /> {{ m.success.sendProof }}
    </a>
    <p v-if="status === 'menunggu verifikasi'" class="mt-2 text-center text-sm text-brand-700" role="status">{{ m.success.proofSent }}</p>
    <NuxtLink to="/" class="btn-ghost mt-3 w-full">{{ m.common.backHome }}</NuxtLink>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  code: string
  serviceId: ServiceId
  date: string
  time: string
  base: number
  total: number
  discount: DiscountId | null
  /** ISO */
  payDeadline: string
  name: string
  email: string
  emailSent: boolean
}>()

const { m, fmt, lang, date: dateText } = useLocale()
const copied = ref('')
const status = ref<'menunggu pembayaran' | 'menunggu verifikasi'>('menunggu pembayaran')

const deadlineMs = computed(() => Date.parse(props.payDeadline))
const deadlineLabel = computed(() => {
  const w = msToWib(deadlineMs.value)
  return `${dateText(w.date)}, ${w.time} WIB`
})

// hitung mundur batas bayar; berhenti saat bukti dikirim
const now = ref(Date.now())
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => (timer = setInterval(() => (now.value = Date.now()), 1000)))
onBeforeUnmount(() => clearInterval(timer))
const expired = computed(() => status.value === 'menunggu pembayaran' && now.value >= deadlineMs.value)
const remaining = computed(() => {
  if (status.value !== 'menunggu pembayaran') return ''
  const s = Math.max(0, Math.floor((deadlineMs.value - now.value) / 1000))
  const hh = Math.floor(s / 3600)
  const mm = Math.floor((s % 3600) / 60)
  const ss = s % 60
  return `${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`
})

// jam mulai sesi di zona waktu pemesan bila bukan WIB
const localStart = ref('')
onMounted(() => {
  if (-new Date().getTimezoneOffset() === 420) return
  const start = new Date(`${props.date}T${props.time}:00+07:00`)
  localStart.value = start.toLocaleString(lang.value === 'en' ? 'en-GB' : 'id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  })
})

async function copy(text: string, key: string) {
  try {
    await navigator.clipboard.writeText(text)
    copied.value = key
    setTimeout(() => (copied.value = ''), 2000)
  } catch {
    /* clipboard tidak tersedia; pengguna bisa menyalin manual */
  }
}

const waHref = computed(() =>
  waLink(
    fmt(m.value.success.waMessage, {
      code: props.code,
      name: props.name,
      service: m.value.services[props.serviceId].name,
      date: dateText(props.date),
      time: props.time,
    }),
  ),
)

/** Tombol bukti: status → menunggu verifikasi (timer berhenti). WhatsApp tetap terbuka lewat tautan. */
function markProof() {
  $fetch<{ status: string }>(`/api/orders/${props.code}/proof`, { method: 'POST' })
    .then((r) => {
      if (r.status === 'menunggu verifikasi') status.value = 'menunggu verifikasi'
    })
    .catch(() => {})
}
</script>
