
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  UserRound,
  Users,
  MapPin,
  BriefcaseBusiness,
  Phone,
  Check,
  Layers,
  LoaderCircle,
} from 'lucide-react'
import MagneticButton from '../../components/common/MagneticButton'
import { saveOnboardingProfile as persistOnboardingProfile } from '../../services/profileService'

const states = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
]

const initialForm = {
  fullName: '',
  dateOfBirth: '',
  state: '',
  city: '',
  occupation: '',
  employmentType: '',
  phone: '',
  usageMode: '',
}

function formatDateForInput(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getDateYearsAgo(years) {
  const date = new Date()
  date.setFullYear(date.getFullYear() - years)
  return formatDateForInput(date)
}

function calculateAge(dateOfBirth) {
  const birthDate = new Date(`${dateOfBirth}T00:00:00`)

  if (Number.isNaN(birthDate.getTime())) {
    return Number.NaN
  }

  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  const birthdayHasPassed =
    today.getMonth() > birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() &&
      today.getDate() >= birthDate.getDate())

  if (!birthdayHasPassed) {
    age -= 1
  }

  return age
}

const modes = [
  {
    id: 'individual',
    title: 'Individual',
    description: 'Manage your personal finances privately.',
    icon: UserRound,
  },
  {
    id: 'group',
    title: 'Group',
    description: 'Manage shared expenses and group finances.',
    icon: Users,
  },
]

const MAX_PROFILE_SAVE_WAIT_MS = 4000

export default function OnboardingPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  function update(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  function validatePersonalDetails() {
    if (form.fullName.trim().length < 2) {
      return 'Please enter your full name.'
    }

    if (!form.dateOfBirth) {
      return 'Please select your date of birth.'
    }

    const age = calculateAge(form.dateOfBirth)

    if (!Number.isInteger(age)) {
      return 'Please select a valid date of birth.'
    }

    if (age < 18 || age > 120) {
      return 'Caiakho is available for adults aged 18 and above.'
    }

    if (!form.state) {
      return 'Please select your Indian state or territory.'
    }

    if (form.city.trim().length < 2) {
      return 'Please enter your city.'
    }

    if (!form.occupation.trim()) {
      return 'Please enter your occupation.'
    }

    if (!form.employmentType) {
      return 'Please select your employment type.'
    }

    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      return 'Enter a valid 10-digit Indian mobile number.'
    }

    return ''
  }

  function continueToPreferences(event) {
    event.preventDefault()

    const validationError = validatePersonalDetails()

    if (validationError) {
      setError(validationError)
      return
    }

    setError('')
    setStep(2)
  }

  async function saveOnboardingProfile(usageMode = form.usageMode) {
    const age = calculateAge(form.dateOfBirth)

    if (!Number.isInteger(age)) {
      throw new Error('Your date of birth is invalid. Please review your profile.')
    }

    const profile = {
      fullName: form.fullName.trim(),
      age,
      isAdultConfirmed: age >= 18,
      country: 'IN',
      state: form.state,
      city: form.city.trim(),
      occupation: form.occupation.trim(),
      employmentType: form.employmentType,
      phoneNumber: `+91${form.phone}`,
      usageMode,
    }

    await persistOnboardingProfile(profile)
  }

  function getProfileSaveError(saveError) {
    if (saveError?.code === 'permission-denied') {
      return 'Firestore rules blocked saving your profile. Check the rules for the users collection.'
    }

    const message =
      saveError instanceof Error
        ? saveError.message
        : 'An unexpected error occurred.'

    return `Your profile could not be saved: ${message}`
  }

  async function finishPreferences(usageMode = form.usageMode) {
    if (!usageMode) {
      setError('Please choose how you want to use Caiakho.')
      return
    }

    setError('')
    setSavingProfile(true)
    const startedAt = Date.now()
    let redirectedToDashboard = false

    try {
      const savePromise = saveOnboardingProfile(usageMode)
      let timeoutId
      const saveResult = await Promise.race([
        savePromise.then(() => 'saved'),
        new Promise((resolve) => {
          timeoutId = window.setTimeout(
            () => resolve('timed-out'),
            MAX_PROFILE_SAVE_WAIT_MS
          )
        }),
      ])
      window.clearTimeout(timeoutId)

      if (saveResult === 'timed-out') {
        redirectedToDashboard = true
        navigate('/dashboard', {
          replace: true,
          state: {
            onboardingSavePending: true,
            profileFullName: form.fullName.trim(),
          },
        })

        savePromise.then(
          () => {
            window.dispatchEvent(
              new CustomEvent('caiakho:onboarding-save-status', {
                detail: {
                  type: 'success',
                  message: 'Your profile has been saved.',
                  fullName: form.fullName.trim(),
                },
              })
            )
          },
          (saveError) => {
            console.error('Onboarding profile save failed after redirect.', saveError)
            window.dispatchEvent(
              new CustomEvent('caiakho:onboarding-save-status', {
                detail: {
                  type: 'error',
                  message: getProfileSaveError(saveError),
                },
              })
            )
          }
        )
        return
      }

      const remainingDelay = Math.max(0, 2000 - (Date.now() - startedAt))

      if (remainingDelay > 0) {
        await new Promise((resolve) => {
          window.setTimeout(resolve, remainingDelay)
        })
      }

      navigate('/dashboard', {
        replace: true,
        state: { profileFullName: form.fullName.trim() },
      })
    } catch (saveError) {
      setError(getProfileSaveError(saveError))
    } finally {
      if (!redirectedToDashboard) {
        setSavingProfile(false)
      }
    }
  }

  return (
    <main className="onboarding-page">
      <header className="onboarding-header">
        <Link to="/" className="onboarding-brand" aria-label="Caiakho home">
          <img src="/logo.jpeg" alt="" />
          <span>Caiakho</span>
        </Link>

        <span className="onboarding-secure">
          Your money. Your space.
        </span>
      </header>

      <section className="onboarding-container">
        <div className="onboarding-heading">
          <span className="onboarding-eyebrow">
            LET'S GET YOU STARTED
          </span>

          <h1>
            A little about <span>you.</span>
          </h1>

          <p>
            Set up your profile to make Caiakho feel like yours.
          </p>
        </div>

        <div className="onboarding-progress">
          <div className="onboarding-progress-track">
            <div
              className="onboarding-progress-fill"
              style={{
                width: `${(step / 2) * 100}%`,
              }}
            />
          </div>

          <div className="onboarding-progress-labels">
            <span className={step === 1 ? 'active' : 'complete'}>
              {step > 1 ? '✓' : '01'} Personal details
            </span>

            <span className={step === 2 ? 'active' : ''}>
              02 Preferences
            </span>
          </div>
        </div>

        <div className="onboarding-card">
          {step === 1 && (
            <>
              <div className="onboarding-section-title">
                <div>
                  <h2>Personal information</h2>
                  <p>Tell us a few things about yourself.</p>
                </div>

                <span className="onboarding-icon">
                  <UserRound size={22} />
                </span>
              </div>

              <form onSubmit={continueToPreferences} noValidate>
                <div className="onboarding-field">
                  <label htmlFor="fullName">Full name</label>

                  <input
                    id="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={(e) =>
                      update('fullName', e.target.value)
                    }
                    required
                  />
                </div>

                <div className="onboarding-field">
                  <label htmlFor="dateOfBirth">Date of birth</label>

                  <input
                    id="dateOfBirth"
                    type="date"
                    lang="en-IN"
                    min={getDateYearsAgo(120)}
                    max={getDateYearsAgo(18)}
                    autoComplete="bday"
                    value={form.dateOfBirth}
                    onChange={(e) =>
                      update('dateOfBirth', e.target.value)
                    }
                    required
                  />

                  <small>
                    Select your day, month, and year. Caiakho is designed for adults aged 18+.
                  </small>
                </div>

                <div className="onboarding-field">
                  <label htmlFor="state">
                    <MapPin size={15} /> State / Union Territory
                  </label>

                  <select
                    id="state"
                    value={form.state}
                    onChange={(e) =>
                      update('state', e.target.value)
                    }
                    required
                  >
                    <option value="">Select your state</option>

                    {states.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="onboarding-field">
                  <label htmlFor="city">City</label>

                  <input
                    id="city"
                    type="text"
                    placeholder="Enter your city"
                    autoComplete="address-level2"
                    value={form.city}
                    onChange={(e) =>
                      update('city', e.target.value)
                    }
                    required
                  />
                </div>

                <div className="onboarding-field">
                  <label htmlFor="occupation">
                    <BriefcaseBusiness size={15} /> Occupation
                  </label>

                  <input
                    id="occupation"
                    type="text"
                    placeholder="e.g. Software developer, Student"
                    value={form.occupation}
                    onChange={(e) =>
                      update('occupation', e.target.value)
                    }
                    required
                  />
                </div>

                <div className="onboarding-field">
                  <label htmlFor="employmentType">
                    Employment type
                  </label>

                  <select
                    id="employmentType"
                    value={form.employmentType}
                    onChange={(e) =>
                      update('employmentType', e.target.value)
                    }
                    required
                  >
                    <option value="">Select employment type</option>
                    <option value="government">Government</option>
                    <option value="private">Private</option>
                    <option value="self-employed">Self-employed</option>
                    <option value="student">Student</option>
                    <option value="homemaker">Homemaker</option>
                    <option value="unemployed">Currently unemployed</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="onboarding-field">
                  <label htmlFor="phone">
                    <Phone size={15} /> Mobile number
                  </label>

                  <div className="onboarding-phone">
                    <span>🇮🇳 +91</span>

                    <input
                      id="phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      placeholder="10-digit mobile number"
                      maxLength={10}
                      value={form.phone}
                      onChange={(e) =>
                        update(
                          'phone',
                          e.target.value.replace(/\D/g, '').slice(0, 10)
                        )
                      }
                      required
                    />
                  </div>

                  <small>
                    Your number will be saved to your profile.
                  </small>
                </div>

                {error && (
                  <div className="onboarding-error" role="alert">
                    {error}
                  </div>
                )}

                <MagneticButton
                  type="submit"
                  className="onboarding-primary"
                >
                  Continue
                  <span className="ref-nav__cta-indicator" aria-hidden="true" />
                </MagneticButton>
              </form>
            </>
          )}

          {step === 2 && (
            <>
              <div className="onboarding-section-title">
                <div>
                  <h2>How will you use Caiakho?</h2>
                  <p>Choose an option to save your profile and continue.</p>
                </div>

                <span className="onboarding-icon">
                  <Layers size={22} />
                </span>
              </div>

              <div className="onboarding-mode-list">
                {modes.map((mode) => {
                  const Icon = mode.icon
                  const selected = form.usageMode === mode.id

                  return (
                    <button
                      type="button"
                      key={mode.id}
                      className={`onboarding-mode ${
                        selected ? 'selected' : ''
                      }`}
                      onClick={() => {
                        update('usageMode', mode.id)
                        setError('')
                      }}
                      disabled={savingProfile}
                    >
                      <span className="onboarding-mode-icon">
                        <Icon size={22} />
                      </span>

                      <span className="onboarding-mode-text">
                        <strong>{mode.title}</strong>
                        <small>{mode.description}</small>
                      </span>

                      <span className="onboarding-radio">
                        {selected && <Check size={15} />}
                      </span>
                    </button>
                  )
                })}
              </div>

              {error && (
                <div className="onboarding-error">
                  {error}
                </div>
              )}

              <MagneticButton
                type="button"
                className="onboarding-primary"
                onClick={() => finishPreferences()}
                disabled={!form.usageMode || savingProfile}
              >
                {savingProfile ? (
                  <>
                    <LoaderCircle className="button-spinner" size={18} />
                    Saving your profile...
                  </>
                ) : (
                  <>
                    Save and continue
                  </>
                )}
                <span className="ref-nav__cta-indicator" aria-hidden="true" />
              </MagneticButton>

              <button
                type="button"
                className="onboarding-back"
                onClick={() => {
                  setStep(1)
                  setError('')
                }}
              >
                <ArrowLeft size={16} />
                Back to personal details
              </button>
            </>
          )}

        </div>

        <p className="onboarding-footer">
          Your information is used to personalize your Caiakho experience.
        </p>
      </section>
    </main>
  )
}
