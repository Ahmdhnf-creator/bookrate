import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const page = readFileSync(new URL('../app/account/edit/page.tsx', import.meta.url), 'utf8')
const form = readFileSync(new URL('../app/account/edit/profile-form.tsx', import.meta.url), 'utf8')

test('/account/edit: full-color heading + wrap + ProfileForm', () => {
  expect(page).toContain('font-home-display')
  expect(page).toContain('bg-home-cream')
  expect(page).toContain('ProfileForm')
  expect(page).not.toContain('PageHeader')
})

test('ProfileForm: token home-* inputs + AvatarUpload + updateProfile action', () => {
  expect(form).toContain('border-home-outline')
  expect(form).toContain('bg-white')
  expect(form).toContain('AvatarUpload')
  expect(form).toContain('updateProfile')
})
