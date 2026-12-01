<template>
  <div class="space-y-9">
    <!-- 1. Kontak -->
    <section>
      <h2 class="form-group-title">{{ m.person.groupContact }}</h2>
      <div class="grid gap-5 sm:grid-cols-2">
        <div>
          <label class="label" for="pf-fullname">{{ m.person.fullName }} <Req /></label>
          <input id="pf-fullname" v-model="person.fullName" class="field" autocomplete="name" required :placeholder="m.person.fullNamePh" />
        </div>
        <div>
          <label class="label" for="pf-nick">
            {{ m.person.nickname }} <span class="font-normal text-ink/45">({{ m.common.optional }})</span>
          </label>
          <input id="pf-nick" v-model="person.nickname" class="field" autocomplete="nickname" :placeholder="m.person.nicknamePh" />
        </div>
        <div>
          <label class="label" for="pf-wa">{{ m.person.whatsapp }} <Req /></label>
          <input id="pf-wa" v-model.trim="person.whatsapp" class="field" type="tel" inputmode="tel" autocomplete="tel" required placeholder="081234567890" />
          <p class="hint" :class="person.whatsapp && !waOk ? '!text-red-700' : ''">{{ m.person.whatsappHint }}</p>
        </div>
        <div>
          <label class="label" for="pf-email">{{ m.person.email }} <Req /></label>
          <input id="pf-email" v-model.trim="person.email" class="field" type="email" autocomplete="email" required placeholder="nama@email.com" />
        </div>
        <div>
          <label class="label" for="pf-city">{{ m.person.city }} <Req /></label>
          <input id="pf-city" v-model="person.city" class="field" autocomplete="address-level2" required placeholder="Jakarta, Istanbul, Leiden…" />
        </div>
        <div>
          <label class="label" for="pf-country">{{ m.person.country }} <Req /></label>
          <input id="pf-country" v-model="person.country" class="field" autocomplete="country-name" required />
        </div>
      </div>
    </section>

    <!-- 2. Tentang kamu -->
    <section>
      <h2 class="form-group-title">{{ m.person.groupAbout }}</h2>
      <div class="grid gap-5 sm:grid-cols-2">
        <div>
          <label class="label" for="pf-birth">{{ m.person.birthDate }} <Req /></label>
          <input id="pf-birth" v-model="person.birthDate" class="field" type="date" :max="today" :lang="lang" required autocomplete="bday" />
          <p class="hint" :class="ageNote.warn ? '!font-medium !text-accent-700' : ''" aria-live="polite">{{ ageNote.text }}</p>
        </div>
        <div>
          <label class="label" for="pf-gender">{{ m.person.gender }} <Req /></label>
          <select id="pf-gender" v-model="person.gender" class="field" required>
            <option value="" disabled>{{ m.common.choose }}</option>
            <option v-for="o in GENDERS" :key="o" :value="o">{{ opt(o) }}</option>
          </select>
        </div>
        <div>
          <label class="label" for="pf-marital">{{ m.person.maritalStatus }} <Req /></label>
          <select id="pf-marital" v-model="person.maritalStatus" class="field" required>
            <option value="" disabled>{{ m.common.choose }}</option>
            <option v-for="o in MARITAL_STATUSES" :key="o" :value="o">{{ opt(o) }}</option>
          </select>
        </div>
        <div>
          <label class="label" for="pf-religion">{{ m.person.religion }} <Req /></label>
          <select id="pf-religion" v-model="person.religion" class="field" required>
            <option value="" disabled>{{ m.common.choose }}</option>
            <option v-for="o in RELIGIONS" :key="o" :value="o">{{ opt(o) }}</option>
          </select>
        </div>
        <div>
          <label class="label" for="pf-edu">{{ m.person.education }} <Req /></label>
          <select id="pf-edu" v-model="person.education" class="field" required>
            <option value="" disabled>{{ m.common.choose }}</option>
            <option v-for="o in EDUCATIONS" :key="o" :value="o">{{ opt(o) }}</option>
          </select>
        </div>
        <div>
          <label class="label" for="pf-job">{{ m.person.occupation }} <Req /></label>
          <input id="pf-job" v-model="person.occupation" class="field" autocomplete="organization-title" required :placeholder="m.person.occupationPh" />
        </div>

        <!-- Urutan kelahiran: anak ke- … dari … bersaudara -->
        <fieldset class="sm:col-span-2">
          <legend class="label">{{ m.person.siblings }} <Req /></legend>
          <div class="flex flex-wrap items-center gap-3 rounded-xl border border-sand-300 bg-white px-4 py-2.5 sm:w-fit">
            <span class="text-[15px] text-ink/75">{{ m.person.siblingOrder }}</span>
            <input
              v-model="person.siblingOrder"
              :aria-label="m.person.siblingOrder"
              class="field !min-h-10 !w-16 !rounded-lg !px-2 !py-2 text-center"
              type="number"
              inputmode="numeric"
              min="1"
              max="20"
              required
              :disabled="onlyChild"
            />
            <span class="text-[15px] text-ink/75">{{ m.person.siblingTotal.split('…')[0] }}</span>
            <input
              v-model="person.siblingTotal"
              :aria-label="m.person.siblingTotal"
              class="field !min-h-10 !w-16 !rounded-lg !px-2 !py-2 text-center"
              type="number"
              inputmode="numeric"
              min="1"
              max="20"
              required
              :disabled="onlyChild"
            />
            <span class="text-[15px] text-ink/75">{{ m.person.siblingTotal.split('…')[1] }}</span>
            <span class="mx-1 hidden h-6 w-px bg-sand-300 sm:block" aria-hidden="true" />
            <label class="flex cursor-pointer items-center gap-2 text-[15px]">
              <input v-model="onlyChild" type="checkbox" class="check !mt-0" />
              {{ m.person.onlyChild }}
            </label>
          </div>
          <p v-if="siblingsBad" class="hint !text-red-700">{{ errorText('siblings', lang) }}</p>
        </fieldset>

        <!-- Klien di bawah 18 tahun: didaftarkan orang tua/wali -->
        <fieldset v-if="minor" class="grid gap-5 rounded-xl border border-accent-600/30 bg-accent-50 p-4 sm:col-span-2 sm:grid-cols-2">
          <legend class="px-1 text-sm font-semibold text-accent-700">{{ m.person.guardianTitle }}</legend>
          <div>
            <label class="label" for="pf-gname">{{ m.person.guardianName }} <Req /></label>
            <input id="pf-gname" v-model="person.guardianName" class="field" required />
          </div>
          <div>
            <label class="label" for="pf-gcontact">{{ m.person.guardianContact }} <Req /></label>
            <input id="pf-gcontact" v-model="person.guardianContact" class="field" inputmode="tel" required />
          </div>
        </fieldset>
      </div>
    </section>

    <!-- 3. Tentang konseling -->
    <section>
      <h2 class="form-group-title">{{ m.person.groupSession }}</h2>
      <div class="grid gap-5 sm:grid-cols-2">
        <fieldset>
          <legend class="label">{{ m.person.counseledBefore }} <Req /></legend>
          <div class="grid min-h-12 grid-cols-2 gap-1 rounded-xl border border-sand-300 bg-white p-1">
            <label
              v-for="o in COUNSELED_OPTIONS"
              :key="o"
              class="flex cursor-pointer items-center justify-center rounded-lg text-[15px] transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent-500"
              :class="person.counseledBefore === o ? 'bg-brand-700 font-medium text-sand-50 shadow-sm' : 'text-ink/75 hover:bg-sand-100'"
            >
              <input v-model="person.counseledBefore" type="radio" :value="o" class="sr-only" />
              {{ opt(o) }}
            </label>
          </div>
        </fieldset>
        <div v-if="SITE.featureFlags.discountsEnabled">
          <label class="label" for="pf-discount">{{ m.person.discount }}</label>
          <select id="pf-discount" v-model="person.discount" class="field">
            <option v-for="d in DISCOUNT_OPTIONS" :key="d" :value="d" :disabled="d === 'student' && minor">
              {{ m.person.discountNames[d] }}
            </option>
          </select>
          <p class="hint">{{ m.person.discountHint }}</p>
        </div>
        <div class="sm:col-span-2">
          <label class="label" for="pf-goal">{{ m.person.goal }} <Req /></label>
          <textarea id="pf-goal" v-model="person.goal" class="field" rows="3" maxlength="300" required :placeholder="m.person.goalPh" />
          <p class="hint text-right tabular-nums">{{ person.goal.length }}/300</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
defineProps<{ serviceId?: string }>()
const person = defineModel<Person>({ required: true })
const valid = defineModel<boolean>('valid')
const { m, fmt, opt, lang } = useLocale()

const Req = () => h('span', { class: 'text-accent-600', 'aria-hidden': 'true' }, '*')
const today = new Date().toISOString().slice(0, 10)

const waOk = computed(() => WA_PATTERN.test(person.value.whatsapp.replace(/[\s-]/g, '')))
const minor = computed(() => isMinor(person.value.birthDate))

// diskon pelajar tidak berlaku untuk klien di bawah 18 tahun
watch(minor, (isKid) => {
  if (isKid && person.value.discount === 'student') person.value.discount = 'none'
})

const ageNote = computed(() => {
  if (!person.value.birthDate) return { text: m.value.person.ageAuto, warn: false }
  const age = ageFrom(person.value.birthDate)
  if (age === null) return { text: errorText('birthDate', lang.value), warn: true }
  if (age < ADULT_AGE) return { text: fmt(m.value.person.minorNote, { n: age }), warn: true }
  return { text: fmt(m.value.person.age, { n: age }), warn: false }
})

// "anak tunggal" mengisi keduanya 1 (brief bagian 8); input angka bisa memberi number
const onlyChild = ref(person.value.siblingOrder === '1' && person.value.siblingTotal === '1')
watch(onlyChild, (yes) => {
  if (yes) person.value.siblingOrder = person.value.siblingTotal = '1'
})
watch(
  () => [person.value.siblingOrder, person.value.siblingTotal],
  ([a, b]) => {
    if (typeof a === 'number') person.value.siblingOrder = String(a)
    if (typeof b === 'number') person.value.siblingTotal = String(b)
  },
)
const siblingsBad = computed(() => {
  const a = Number(person.value.siblingOrder)
  const b = Number(person.value.siblingTotal)
  return !!person.value.siblingOrder && !!person.value.siblingTotal && a > b
})

watchEffect(() => {
  valid.value = personError(person.value) === null
})
</script>
