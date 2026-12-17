// Prepare the production dotenv import locally. Never print or persist the payload.
const { spawnSync } = require('node:child_process')
const { createPrivateKey } = require('node:crypto')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { parseEnv } = require('node:util')

function prepare() {
  const root = resolve(__dirname, '..')
  const local = parseEnv(readFileSync(resolve(root, '.env.local'), 'utf8'))
  const source =
    local.FIREBASE_SERVICE_ACCOUNT_JSON ||
    readFileSync(resolve(root, local.GOOGLE_APPLICATION_CREDENTIALS), 'utf8')
  const key = JSON.parse(source.trim())
  if (
    local.FIREBASE_PROJECT_ID !== 'olyss-92f67' ||
    key.project_id !== local.FIREBASE_PROJECT_ID ||
    key.type !== 'service_account' ||
    !key.client_email?.endsWith('@' + key.project_id + '.iam.gserviceaccount.com') ||
    createPrivateKey(key.private_key).asymmetricKeyType !== 'rsa'
  )
    throw Error()

  // Limit the import to the fields used by the server. Single quotes keep PEM
  // newline escapes intact until JSON.parse runs in the Netlify function.
  const { type, project_id, client_email, private_key_id, private_key } = key
  const settings = {
    SITE_ORIGIN: 'https://olyss.netlify.app',
    FIREBASE_PROJECT_ID: local.FIREBASE_PROJECT_ID,
    FIREBASE_WEB_API_KEY: local.FIREBASE_WEB_API_KEY,
    FIREBASE_SERVICE_ACCOUNT_JSON: JSON.stringify({
      type,
      project_id,
      client_email,
      private_key_id,
      private_key,
    }),
  }
  const lines = Object.entries(settings).map(([name, value]) => {
    if (!value?.trim() || /['\r\n]/.test(value)) throw Error()
    return name + "='" + value + "'"
  })
  const payload = lines.join('\n')
  const parsed = parseEnv(payload)
  if (
    'FIREBASE_ADMIN_UID' in parsed ||
    Object.keys(settings).some((name) => parsed[name] !== settings[name])
  )
    throw Error()
  return payload
}

function main() {
  let payload
  try {
    payload = prepare()
  } catch {
    console.error('Check .env.local and the Firebase service account for olyss-92f67.')
    process.exitCode = 1
    return
  }
  if (process.argv[2] !== '--copy') {
    console.log(
      'Four settings validated for https://olyss.netlify.app. Manage FIREBASE_ADMIN_UID directly in Netlify. Use --copy for the Windows clipboard.',
    )
    return
  }
  // Use stdin so secrets never appear in process arguments or terminal output.
  const result = spawnSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      "$ErrorActionPreference='Stop'; [Console]::InputEncoding=[Text.Encoding]::UTF8; Set-Clipboard -Value ([Console]::In.ReadToEnd())",
    ],
    { input: payload, windowsHide: true },
  )
  if (result.status !== 0) {
    console.error('Could not copy the settings to the Windows clipboard.')
    process.exitCode = 1
    return
  }
  console.log(
    'Paste only into the Olyss Netlify production environment import. Clear clipboard history afterward.',
  )
}
main()
