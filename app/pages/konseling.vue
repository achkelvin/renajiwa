<template>
  <WizardShell
    :title="m.konseling.title"
    :steps="m.konseling.steps"
    :current="result ? 3 : step"
    :can-next="canNext"
    :busy="busy"
    :error="error"
    :submit-label="m.common.submit"
    :next-label="step === 2 ? m.common.submit : undefined"
    :hide-footer="!!result"
    @back="back"
    @next="next"
  >
    <!-- 3. Ringkasan pesanan + pembayaran (setelah pesanan dibuat) -->
    <SuccessPanel
      v-if="result"
      :code="result.code"
      :service-id="result.serviceId"
      :date="result.date"
      :time="result.time"
      :base="result.base"
      :total="result.total"
      :discount="result.discountApplied"
      :pay-deadline="result.payDeadline"
      :name="form.person.nickname || form.person.fullName"
      :email="form.person.email"
      :email-sent="result.emailSent"
    />

    <!-- 1. Layanan & jadwal -->
    <div v-else-if="step === 1">
      <h1 class="text-2xl font-medium text-brand-700">{{ m.konseling.pickTitle }}</h1>
      <!-- Satu psikolog: pilihan helper disembunyikan (flag showPsychologistPicker) -->
      <p class="mt-2 flex items-center gap-2 text-sm text-ink/70">
        <img src="/brand/icon.svg" alt="" class="h-6 w-6 rounded-md" />
        {{ SITE.psychologist.name }}
      </p>

      <fieldset class="mt-6">
        <legend class="label">{{ m.konseling.serviceType }}</legend>
        <div class="grid gap-3 sm:grid-cols-2" role="radiogroup" :aria-label="m.konseling.serviceType">
          <button
            v-for="s in bookable"
            :key="s.id"
            type="button"
            role="radio"
            :aria-checked="form.serviceId === s.id"
            class="flex items-start justify-between gap-4 rounded-xl border p-4 text-left transition"
            :class="form.serviceId === s.id ? 'border-brand-700 bg-brand-50 ring-1 ring-brand-700' : 'border-sand-300 bg-white hover:border-brand-300'"
            @click="form.serviceId = s.id"
          >
            <span>
              <span class="flex flex-wrap items-center gap-2 font-semibold text-brand-700">
                {{ m.services[s.id].name }}
                <span v-if="s.recommended" class="rounded-full bg-accent-600 px-2 py-0.5 text-[11px] font-semibold text-white">{{ m.common.recommended }}</span>
              </span>
              <span class="mt-0.5 block text-xs leading-relaxed text-ink/60">{{ m.services[s.id].desc }}</span>
              <span v-if="s.id === 'mhcu'" class="mt-1.5 inline-block rounded-full bg-accent-50 px-2 py-0.5 text-[11px] font-semibold text-accent-700">
                {{ m.common.notDiagnosis }} · {{ m.common.noDiscount }}
              </span>
            </span>
            <span class="shrink-0 text-right">
              <span class="block font-semibold">{{ rupiah(s.priceIDR) }}</span>
              <span class="text-xs text-ink/55">{{ s.minutes }} {{ m.common.minutes }}</span>
            </span>
          </button>
        </div>

        <!-- Offline: by request, tidak dipesan langsung -->
        <div
          v-if="SITE.featureFlags.offlineEnabled"
          class="mt-3 flex flex-col gap-3 rounded-xl border border-dashed border-brand-700/30 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>
            <span class="flex items-center gap-2 font-semibold text-brand-700">
              {{ m.services.offline.name }}
              <span class="rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-semibold">{{ m.home.byRequest }}</span>
            </span>
            <span class="mt-0.5 block text-xs text-ink/60">{{ rupiah(offline!.priceIDR) }} · {{ m.home.offlineNote }} {{ m.konseling.offlineNote }}</span>
          </span>
          <a :href="waLink(m.home.offlineWa)" target="_blank" rel="noopener" class="btn-ghost shrink-0 !py-2">
            <WhatsAppIcon class="h-4 w-4" /> {{ m.common.askAdmin }}
          </a>
        </div>
      </fieldset>

      <h2 class="mt-8 font-sans text-sm font-semibold">{{ m.konseling.available }}</h2>
      <p class="mt-1 text-xs text-ink/55">{{ m.konseling.tzNote }}</p>
      <p class="mt-0.5 text-xs text-ink/55">
        {{ fmt(m.konseling.noticeNote, { h: currentService.minNoticeHours }) }} {{ m.konseling.morningNote }}
      </p>
      <p v-if="pending" class="mt-3 text-sm text-ink/60">{{ m.common.processing }}</p>
      <p v-else-if="!days.length" class="mt-3 text-sm text-ink/60">{{ m.konseling.noSchedule }}</p>
      <div v-for="d in shownDays" :key="d.date" class="mt-4">
        <h3 class="font-sans text-xs font-medium text-ink/60">{{ date(d.date) }}</h3>
        <div class="mt-1.5 flex flex-wrap gap-2">
          <button
            v-for="s in d.slots"
            :key="s.id"
            type="button"
            :disabled="!s.available"
            :aria-pressed="form.slotId === s.id"
            class="rounded-lg border px-3 py-1.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:text-ink/30 disabled:line-through"
            :class="form.slotId === s.id ? 'border-accent-600 bg-accent-600 text-white' : 'border-sand-300 bg-white enabled:hover:border-brand-500'"
            @click="form.slotId = s.id"
          >
            {{ s.time }}
            <span v-if="localTime(d.date, s.time)" class="ml-1 text-[11px] font-normal opacity-75">
              ({{ localTime(d.date, s.time) }} {{ m.konseling.local }})
            </span>
          </button>
        </div>
      </div>
      <button v-if="days.length > shownDays.length" type="button" class="mt-5 text-sm font-semibold text-accent-600 underline underline-offset-4" @click="dayLimit += 7">
        +7 {{ lang === 'en' ? 'more days' : 'hari berikutnya' }}
      </button>
    </div>

    <!-- 2. Formulir + persetujuan -->
    <div v-else>
      <h1 class="text-2xl font-medium text-brand-700">{{ m.konseling.formTitle }}</h1>
      <p class="mt-2 text-sm text-ink/70">{{ m.konseling.formLead }}</p>
      <p class="mb-6 mt-3 rounded-lg bg-accent-50 px-4 py-3 text-sm text-accent-700">{{ m.konseling.noDetail }}</p>
      <PersonFields v-model="form.person" v-model:valid="personValid" :service-id="form.serviceId" />

      <fieldset class="mt-6">
        <legend class="label">{{ m.konseling.topicsLegend }}</legend>
        <div class="flex flex-wrap gap-2">
          <label
            v-for="(t, i) in TOPICS"
            :key="t"
            class="cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent-500"
            :class="form.topics.includes(t) ? 'border-brand-700 bg-brand-700 text-sand-50' : 'border-sand-300 bg-white hover:border-brand-300'"
          >
            <input v-model="form.topics" type="checkbox" :value="t" class="sr-only" />
            {{ m.konseling.topics[i] }}
          </label>
        </div>
      </fieldset>

      <!-- Ringkasan singkat sebelum membuat pesanan -->
      <dl class="mt-8 divide-y divide-sand-200 rounded-xl border border-sand-300 bg-white text-sm">
        <div v-for="[k, v] in summary" :key="k" class="flex justify-between gap-6 px-5 py-3">
          <dt class="text-ink/60">{{ k }}</dt>
          <dd class="text-right font-medium">{{ v }}</dd>
        </div>
        <div class="flex items-baseline justify-between gap-6 bg-brand-50 px-5 py-4">
          <dt class="font-semibold">{{ m.common.total }}</dt>
          <dd class="text-right">
            <span v-if="price.discountApplied" class="mr-2 text-sm text-ink/45 line-through">{{ rupiah(price.base) }}</span>
            <span class="text-lg font-semibold text-brand-700">{{ rupiah(price.total) }}</span>
          </dd>
        </div>
      </dl>
      <p v-if="form.person.discount !== 'none' && !price.discountApplied" class="mt-2 text-xs text-ink/60">
        {{ m.konseling.discountNotApplicable }}
      </p>

      <!-- Persetujuan Layanan (legal C), MHCU (E), orang tua/wali (D) -->
      <section class="mt-8 rounded-xl border border-sand-300 bg-sand-50 p-5" aria-labelledby="consent-title">
        <h2 id="consent-title" class="font-display text-lg font-medium text-brand-700">{{ m.konseling.consentTitle }}</h2>
        <p class="mt-1 text-sm text-ink/70">{{ m.konseling.consentLead }}</p>
        <ol class="mt-3 max-h-56 list-decimal space-y-1.5 overflow-y-auto pl-5 pr-2 text-sm leading-relaxed text-ink/80">
          <li v-for="c in m.konseling.consentItems" :key="c">{{ c }}</li>
        </ol>
        <template v-if="form.serviceId === 'mhcu'">
          <h3 class="mt-5 font-display text-base font-medium text-brand-700">{{ m.konseling.mhcuConsentTitle }}</h3>
          <ol class="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-ink/80">
            <li v-for="c in m.konseling.mhcuConsentItems" :key="c">{{ c }}</li>
          </ol>
        </template>

        <p class="mt-5 rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-brand-700">
          {{ minor ? m.konseling.ageMinor : m.konseling.ageAdult }}
        </p>

        <div v-if="minor" class="mt-4 rounded-xl border border-accent-600/30 bg-accent-50 p-4">
          <p class="text-sm font-semibold text-accent-700">{{ m.konseling.guardianTitle }}</p>
          <label class="mt-2 flex cursor-pointer items-start gap-3 text-sm">
            <input v-model="form.guardianConsent" type="checkbox" class="mt-0.5 h-4 w-4 shrink-0 accent-brand-700" />
            <span>{{ m.konseling.guardianConsent }}</span>
          </label>
          <fieldset class="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <legend class="sr-only">{{ m.konseling.guardianRelation }}</legend>
            <span class="text-ink/70">{{ m.konseling.guardianRelation }}:</span>
            <label class="flex items-center gap-1.5">
              <input v-model="form.guardianRelation" type="radio" value="orang tua" class="accent-brand-700" />
              {{ m.konseling.relationParent }}
            </label>
            <label class="flex items-center gap-1.5">
              <input v-model="form.guardianRelation" type="radio" value="wali" class="accent-brand-700" />
              {{ m.konseling.relationGuardian }}
            </label>
          </fieldset>
        </div>

        <label class="mt-4 flex cursor-pointer items-start gap-3 text-sm">
          <input v-model="form.consent" type="checkbox" class="mt-0.5 h-4 w-4 shrink-0 accent-brand-700" />
          <span>
            {{ m.konseling.consentA }}
            <NuxtLink to="/kebijakan-privasi" target="_blank" class="font-semibold text-accent-600 underline">{{ m.konseling.consentPrivacy }}</NuxtLink>,
            <NuxtLink to="/syarat-layanan" target="_blank" class="font-semibold text-accent-600 underline">{{ m.konseling.consentTerms }}</NuxtLink>,
            <NuxtLink to="/syarat-layanan#persetujuan" target="_blank" class="font-semibold text-accent-600 underline">{{ m.konseling.consentConsent }}</NuxtLink>
            {{ m.konseling.consentB }}
          </span>
        </label>

        <div class="mt-4">
          <label class="label" for="k-sign">{{ m.konseling.signatureLabel }} <span class="text-accent-600" aria-hidden="true">*</span></label>
          <p class="mb-2 text-sm text-ink/75">{{ minor ? m.konseling.signatureGuardianText : m.konseling.signatureText }}</p>
          <input id="k-sign" v-model="form.signature" class="field" autocomplete="name" maxlength="80" :placeholder="m.konseling.signaturePh" />
          <p class="mt-1 text-xs text-ink/55">{{ m.konseling.signatureNote }}</p>
        </div>
      </section>
    </div>
  </WizardShell>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })
const { m, date, lang, fmt } = useLocale()
useHead({ title: () => m.value.konseling.pageTitle })

const route = useRoute()
const bookable = SITE.services.filter((s) => s.bookable)
const offline = serviceById('offline')

// ?service=video dari tombol "Pesan" di beranda; bawaan Voice (brief bagian 4)
const preset = bookable.find((s) => s.id === route.query.service)
const form = reactive({
  serviceId: (preset?.id ?? SITE.defaultService) as ServiceId,
  slotId: '',
  person: emptyPerson(),
  topics: [] as string[],
  consent: false,
  guardianConsent: false,
  guardianRelation: 'orang tua' as 'orang tua' | 'wali',
  signature: '',
})

// jadwal mengikuti aturan layanan (MHCU minimal 24 jam)
const { data: sched, refresh, pending } = await useFetch('/api/schedule', {
  query: computed(() => ({ service: form.serviceId })),
})

const step = ref(1)
const busy = ref(false)
const error = ref('')
const personValid = ref(false)
const dayLimit = ref(7)
const result = ref<{
  code: string
  serviceId: ServiceId
  date: string
  time: string
  base: number
  total: number
  discountApplied: DiscountId | null
  payDeadline: string
  emailSent: boolean
} | null>(null)

const currentService = computed(() => serviceById(form.serviceId)!)
const days = computed(() => sched.value?.schedules ?? [])
const shownDays = computed(() => days.value.slice(0, dayLimit.value))
const slot = computed(() => {
  for (const d of days.value) {
    const s = d.slots.find((x) => x.id === form.slotId)
    if (s) return { date: d.date, ...s }
  }
})
// ganti layanan: jadwal bisa berbeda, pilih ulang
watch(() => form.serviceId, () => (form.slotId = ''))

const minor = computed(() => isMinor(form.person.birthDate))
const price = computed(() => priceFor(form.serviceId, form.person.discount, minor.value))

/** Jam lokal pemesan bila zona waktunya bukan WIB. */
const browserOffset = ref<number | null>(null)
onMounted(() => (browserOffset.value = -new Date().getTimezoneOffset()))
function localTime(d: string, t: string) {
  if (browserOffset.value === null || browserOffset.value === 420) return ''
  return new Date(`${d}T${t}:00+07:00`).toLocaleTimeString(lang.value === 'en' ? 'en-GB' : 'id-ID', { hour: '2-digit', minute: '2-digit' })
}

const canNext = computed(() => {
  if (step.value === 1) return !!slot.value?.available
  // langkah 2: tombol selalu aktif; bila ada yang kurang, next() menyebutkan apa yang perlu diisi
  return true
})

/** Hal pertama yang belum lengkap di langkah 2 (null = siap). */
function missing(): string | null {
  const l = lang.value
  const p = personError(form.person, l)
  if (p) return p
  if (minor.value && !form.guardianConsent) return errorText('guardianConsent', l)
  if (!form.consent) return errorText('consent', l)
  if (form.signature.trim().length < 3) return errorText(minor.value ? 'guardianSignature' : 'signature', l)
  return null
}

const summary = computed<[string, string][]>(() => {
  const k = m.value.konseling
  const s = currentService.value
  const rows: [string, string][] = [
    [k.rowService, `${m.value.services[s.id].name} · ${s.minutes} ${m.value.common.minutes}`],
    [k.rowPsychologist, SITE.psychologist.name],
    [k.rowSchedule, slot.value ? `${date(slot.value.date)}, ${slot.value.time} WIB` : '-'],
    [k.rowName, form.person.nickname || form.person.fullName || '-'],
    [k.rowTopics, form.topics.map((t) => k.topics[TOPICS.indexOf(t as any)] ?? t).join(', ') || '-'],
  ]
  if (price.value.discountApplied)
    rows.push([k.rowDiscount, `${m.value.person.discountNames[price.value.discountApplied]} — ${k.discountPending}`])
  return rows
})

function back() {
  error.value = ''
  step.value--
}

async function next() {
  error.value = ''
  if (step.value === 1) {
    step.value = 2
    return
  }
  const why = missing()
  if (why) {
    error.value = why
    return
  }
  await submit()
}

async function submit() {
  busy.value = true
  try {
    result.value = await $fetch('/api/bookings', {
      method: 'POST',
      body: {
        serviceId: form.serviceId,
        slotId: form.slotId,
        person: form.person,
        topics: form.topics,
        consent: form.consent,
        guardianConsent: form.guardianConsent,
        guardianRelation: form.guardianRelation,
        signature: form.signature,
        lang: lang.value,
      },
    })
    window.scrollTo({ top: 0 })
  } catch (e: any) {
    error.value = e?.data?.message ?? m.value.common.sendFailed
    if (e?.statusCode === 409 || e?.statusCode === 400) {
      // slot keburu diambil atau tidak lagi bisa dipesan: muat ulang jadwal
      await refresh()
      if (!slot.value?.available) {
        form.slotId = ''
        step.value = 1
      }
    }
  } finally {
    busy.value = false
  }
}
</script>
