// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Profile } from '../story/types.ts'
import { askProfile } from './form.ts'

let root: HTMLElement
const input = (name: string) =>
  root.querySelector(`input[name="${name}"]`) as HTMLInputElement
const radio = (name: string, value: string) =>
  root.querySelector(
    `input[name="${name}"][value="${value}"]`,
  ) as HTMLInputElement
const submit = () =>
  (root.querySelector('form') as HTMLFormElement).dispatchEvent(
    new Event('submit', { bubbles: true, cancelable: true }),
  )
const errorOf = (el: Element) =>
  root.querySelector('#' + el.getAttribute('aria-describedby'))
const fill = (name: string, ethnicity: string) => {
  input('name').value = name
  input('ethnicity').value = ethnicity
}

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  root = document.createElement('div')
  document.body.append(root)
})
afterEach(() => {
  vi.restoreAllMocks()
  root.remove()
})

describe('form', () => {
  it('has a real form, a heading and labeled fields', () => {
    void askProfile(root)
    const form = root.querySelector('form') as HTMLFormElement
    expect(form.noValidate).toBe(true)
    expect(root.querySelector('h2')?.textContent).toBe(
      'Create your character',
    )
    expect(form.querySelector('button')?.textContent).toBe('Start')
    for (const n of ['name', 'ethnicity']) {
      expect(input(n).autocomplete).toBe('off')
      expect(input(n).getAttribute('spellcheck')).toBe('false')
      expect(input(n).hasAttribute('maxlength')).toBe(false)
      expect(input(n).labels?.length).toBe(1)
    }
    expect(input('name').labels?.[0].textContent).toBe('First name')
    expect(input('ethnicity').labels?.[0].textContent).toBe('Ethnicity')
  })

  it('has three radio groups in fieldsets with legends', () => {
    void askProfile(root)
    const legends = [...root.querySelectorAll('fieldset legend')]
    expect(legends.map((l) => l.textContent)).toEqual([
      'Gender',
      'Personality',
      'Look',
    ])
    expect(root.querySelectorAll('input[name="gender"]').length).toBe(3)
    expect(root.querySelectorAll('input[name="personality"]').length).toBe(2)
    expect(root.querySelectorAll('input[name="look"]').length).toBe(6)
  })

  it('names each look and hides its picture', () => {
    void askProfile(root)
    const label = radio('look', '3').labels?.[0] as HTMLLabelElement
    expect(label.textContent).toBe('Look 3: black afro, green jacket')
    const canvas = label.querySelector('canvas') as HTMLCanvasElement
    expect(canvas.getAttribute('aria-hidden')).toBe('true')
    expect(radio('look', '6').labels?.[0].textContent).toBe(
      'Look 6: black beard, wine jacket',
    )
  })

  it('starts with Look 1 only, and focuses the name', () => {
    void askProfile(root)
    expect(radio('look', '1').checked).toBe(true)
    expect(root.querySelectorAll('input[name="gender"]:checked').length).toBe(0)
    expect(
      root.querySelectorAll('input[name="personality"]:checked').length,
    ).toBe(0)
    expect(document.activeElement).toBe(input('name'))
  })

  it('shows linked errors and focuses the name on an empty form', () => {
    void askProfile(root)
    submit()
    const errors = root.querySelectorAll('.error')
    expect(errors.length).toBe(4)
    for (const n of ['name', 'ethnicity']) {
      expect(input(n).getAttribute('aria-invalid')).toBe('true')
      expect(errorOf(input(n))?.classList.contains('error')).toBe(true)
    }
    expect(errorOf(input('name'))?.textContent).toBe(
      'Enter a name with 1 to 12 characters.',
    )
    for (const n of ['gender', 'personality']) {
      const set = input(n).closest('fieldset') as HTMLElement
      expect(errorOf(set)?.classList.contains('error')).toBe(true)
    }
    expect(document.activeElement).toBe(input('name'))
  })

  it('focuses the first radio of the first bad group', () => {
    void askProfile(root)
    fill('Ann', 'White')
    submit()
    expect(document.activeElement).toBe(radio('gender', 'male'))
    radio('gender', 'male').checked = true
    submit()
    expect(document.activeElement).toBe(radio('personality', 'likable'))
  })

  it('removes old errors on a new submit', () => {
    void askProfile(root)
    submit()
    const name = input('name')
    expect(name.hasAttribute('aria-invalid')).toBe(true)
    fill('Ann', 'White')
    radio('gender', 'female').checked = true
    submit()
    expect(root.querySelectorAll('.error').length).toBe(1)
    expect(name.hasAttribute('aria-invalid')).toBe(false)
    expect(name.hasAttribute('aria-describedby')).toBe(false)
  })

  it('does not duplicate errors after two bad submits', () => {
    void askProfile(root)
    submit()
    submit()
    expect(root.querySelectorAll('.error').length).toBe(4)
  })

  it('returns the parsed profile and empties the root', async () => {
    const done = vi.fn()
    void askProfile(root).then(done)
    fill('  Ann ', 'White')
    radio('gender', 'female').checked = true
    radio('personality', 'not-likable').checked = true
    radio('look', '4').checked = true
    submit()
    await Promise.resolve()
    expect(done).toHaveBeenCalledWith({
      name: 'Ann',
      gender: 'female',
      ethnicity: 'White',
      likable: false,
      look: 4,
    })
    expect(root.childNodes.length).toBe(0)
  })

  it('fills every field from a previous profile', () => {
    const previous: Profile = {
      name: 'Bo',
      gender: 'other',
      ethnicity: 'Thai',
      likable: true,
      look: 5,
    }
    void askProfile(root, previous)
    expect(input('name').value).toBe('Bo')
    expect(input('ethnicity').value).toBe('Thai')
    expect(radio('gender', 'other').checked).toBe(true)
    expect(radio('personality', 'likable').checked).toBe(true)
    expect(radio('look', '5').checked).toBe(true)
    expect(document.activeElement).toBe(input('name'))
    expect(input('name').selectionStart).toBe(0)
    expect(input('name').selectionEnd).toBe(2)
  })

  it('keeps previous not-likable and a name with markup as text', () => {
    const previous: Profile = {
      name: '<b>Al</b>',
      gender: 'male',
      ethnicity: 'X',
      likable: false,
      look: 2,
    }
    void askProfile(root, previous)
    expect(radio('personality', 'not-likable').checked).toBe(true)
    expect(input('name').value).toBe('<b>Al</b>')
    expect(root.querySelector('b')).toBeNull()
  })
})
