import { getSprite, type SpriteId } from '../art/sprites/index.ts'
import {
  parseProfile,
  type ProfileErrors,
  type ProfileInput,
} from '../story/profile.ts'
import type { Profile } from '../story/types.ts'
import { el } from './el.ts'
import { toCanvas } from './bitmap.ts'

type Option = [value: string, text: string]
const GENDERS: Option[] = [
  ['male', 'Male'],
  ['female', 'Female'],
  ['other', 'Other'],
]
const PERSONALITIES: Option[] = [
  ['likable', 'Likable'],
  ['not-likable', 'Not likable'],
]
const LOOKS: Option[] = [
  ['1', 'Look 1: short brown hair, navy suit'],
  ['2', 'Look 2: long black hair, gray suit'],
  ['3', 'Look 3: black afro, green jacket'],
  ['4', 'Look 4: red ponytail, teal suit'],
  ['5', 'Look 5: blond curls, purple suit'],
  ['6', 'Look 6: black beard, wine jacket'],
]
const KEYS: (keyof ProfileInput)[] = [
  'name',
  'ethnicity',
  'gender',
  'personality',
  'look',
]

function textField(form: HTMLElement, id: keyof ProfileInput, text: string) {
  const box = el('div', form, 'field')
  const label = el('label', box)
  label.htmlFor = `field-${id}`
  label.textContent = text
  const input = el('input', box)
  input.id = `field-${id}`
  input.name = id
  input.autocomplete = 'off'
  input.setAttribute('spellcheck', 'false')
  return input
}

function group(
  form: HTMLElement,
  id: keyof ProfileInput,
  legend: string,
  options: Option[],
  chosen: string,
) {
  const set = el('fieldset', form, 'field')
  set.id = `field-${id}`
  el('legend', set).textContent = legend
  for (const [value, text] of options) {
    const label = el('label', set, 'option')
    const radio = el('input', label)
    radio.type = 'radio'
    radio.name = id
    radio.value = value
    radio.checked = value === chosen
    if (id === 'look') {
      const picture = toCanvas(getSprite(`look-${value}` as SpriteId))
      picture.setAttribute('aria-hidden', 'true')
      label.append(picture)
    }
    el('span', label).textContent = text
  }
}

export function askProfile(
  root: HTMLElement,
  previous?: Profile,
): Promise<Profile> {
  root.replaceChildren()
  el('h2', root).textContent = 'Create your character'
  const form = el('form', root, 'profile-form')
  form.noValidate = true
  const name = textField(form, 'name', 'First name')
  const ethnicity = textField(form, 'ethnicity', 'Ethnicity')
  group(form, 'gender', 'Gender', GENDERS, previous?.gender ?? '')
  const mood = previous && (previous.likable ? 'likable' : 'not-likable')
  group(form, 'personality', 'Personality', PERSONALITIES, mood ?? '')
  group(form, 'look', 'Look', LOOKS, String(previous?.look ?? 1))
  el('button', form).textContent = 'Start'
  if (previous) {
    name.value = previous.name
    ethnicity.value = previous.ethnicity
  }
  name.focus()
  name.select()

  return new Promise((resolve) => {
    const clear = () => {
      form.querySelectorAll('.error').forEach((e) => e.remove())
      form.querySelectorAll('[aria-invalid], [aria-describedby]').forEach(
        (n) => {
          n.removeAttribute('aria-invalid')
          n.removeAttribute('aria-describedby')
        },
      )
    }
    const show = (errors: ProfileErrors) => {
      let first: HTMLElement | null = null
      for (const key of KEYS) {
        const text = errors[key]
        if (!text) continue
        const field = form.querySelector(`#field-${key}`) as HTMLElement
        const error = el('p', field.closest('.field') as HTMLElement, 'error')
        error.id = `error-${key}`
        error.textContent = text
        field.setAttribute('aria-describedby', error.id)
        if (field instanceof HTMLInputElement) {
          field.setAttribute('aria-invalid', 'true')
        }
        first ??= field instanceof HTMLInputElement
          ? field
          : (field.querySelector('input') as HTMLElement)
      }
      first?.focus()
    }
    form.addEventListener('submit', (e) => {
      e.preventDefault()
      clear()
      const data = new FormData(form)
      const get = (k: string) => String(data.get(k) ?? '')
      const result = parseProfile({
        name: get('name'),
        gender: get('gender'),
        ethnicity: get('ethnicity'),
        personality: get('personality'),
        look: get('look'),
      })
      if ('errors' in result) return show(result.errors)
      root.replaceChildren()
      resolve(result.profile)
    })
  })
}
