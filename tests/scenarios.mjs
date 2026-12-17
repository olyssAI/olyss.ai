import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const baseURL = process.env.TEST_URL || 'http://127.0.0.1:3001'
assert(['127.0.0.1', 'localhost'].includes(new URL(baseURL).hostname))
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH })
const dir = 'qa/_refined/'
mkdirSync(dir, { recursive: true })
const issues = []
const p = await browser.newPage({
  baseURL,
  viewport: { width: 1536, height: 1024 },
  reducedMotion: 'reduce',
})
p.setDefaultTimeout(8500)
p.on('pageerror', (e) => issues.push(e.message))
p.on('request', (r) => {
  if (r.method() === 'POST') issues.push('Unexpected POST ' + r.url())
})
const go = async (path) => {
  await p.goto(path, { timeout: 45000 })
  await p.waitForTimeout(320)
}
const role = (role, name) => p.getByRole(role, { name, exact: true }).first()
const click = (name) => role('button', name).click()
const sw = (name) => role('switch', name).click()
const select = async (name, i) => {
  await role('combobox', name).click()
  await p.getByRole('option').nth(i).click()
}
const see = async (s) => {
  await p.getByText(s, { exact: false }).first().waitFor({ state: 'visible' })
}
const shot = async (name) => {
  await p.waitForTimeout(400)
  await p.screenshot({ path: dir + name + '.png' })
}
const fit = async (title) => {
  const width = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  if (width > 1) issues.push(title + ' overflow ' + width)
}
try {
  await go('/')
  for (let i = 0; i < 5; i++) {
    await select('Intelligence scenario', i)
    await p.waitForTimeout(90)
    assert.equal(
      await p.locator('[data-olyss-part=home-camera]').getAttribute('href'),
      '/modules/' + ['vision', 'voice', 'agents', 'automation', 'physical-ai'][i],
    )
    assert.equal(await p.locator('.log .event').count(), 3)
  }
  await go('/products/counter')
  assert.equal(new URL(p.url()).pathname, '/products/vision')
  await p.locator('.capabilities summary').first().click()
  await see('Smart customer recognition')
  console.log('core and redirects')
  await go('/modules/vision')
  await click('Arrival')
  await see('18 guests')
  await click('Recognition')
  await see('Alex Morgan')
  await click('Preferences')
  await see('Offer the usual?')
  await click('Order')
  await see('1,305')
  await sw('Add croissant')
  await see('1,287')
  await click('Customer Intelligence')
  await see('$18.26')
  await click('Loyalty & Retargeting')
  await click('Preview workflow')
  await see('Draft only')
  for (let i = 1; i < 5; i++) {
    await select('Campaign', i)
    await click('Preview workflow')
    await see('Draft only')
  }
  await click('Email')
  assert(await role('button', 'Preview workflow').isDisabled())
  await sw('Email opt-in')
  await click('Preview workflow')
  await see('Draft only')
  await sw('Loyalty check-in')
  await see('Anonymous guest')
  assert(!(await p.locator('main').innerText()).includes('Alex Morgan'))
  await click('Live Vision')
  await click('Campaign')
  await see('Anonymous guest')
  await sw('Loyalty check-in')
  await see('No offer prepared')
  await click('Analytics')
  await see('$18.47')
  await click('Smart Analytics')
  for (const period of ['Today', 'This Week', 'This Month']) {
    await click(period)
    for (const name of ['Footfall', 'Orders', 'Revenue', 'Movement', 'Loyalty']) {
      await click(name)
      if (name === 'Movement') await click('Entrance')
      else if (name !== 'Loyalty') await p.locator('.bars button').first().click()
      if (period === 'Today') await shot('chart' + name)
      await fit(period + name)
    }
  }
  await click('Business Insights')
  await click('This Week')
  await see('18%')
  await click('Live Vision')
  await click('Enlarge viewer')
  await p.keyboard.press('Escape')
  await click('Run journey')
  await see('Explore analytics')
  for (let i = 1; i < 7; i++) {
    await select('Industry', i)
    await click('Run scenario')
    await see('Step 06 / 06')
    await click('Scene Intelligence')
    await click('Operations')
    await click('Smart Analytics')
    await click('This Month')
    await click('Movement')
    await click('Business Insights')
    await see('observations')
    await fit('industry' + i)
  }
  console.log('journey, consent, campaign, analytics and industries')
  await go('/modules/voice')
  const samples = new Set()
  for (let i = 0; i < 7; i++) {
    await select('Voice scenario', i)
    samples.add(await p.locator('.transcript').innerText())
    await click('Start voice demo')
    await p.getByRole('dialog').getByText('Ask for a callback').click()
    await p.keyboard.press('Escape')
    await see('Human handover')
    await click('Play sample')
    await click('Pause')
    await role('slider', 'Sample time').press('End')
    await p.locator('.audio>.responses button').first().click()
    await see(i ? 'Choice recorded' : 'Appointment confirmed')
  }
  assert.equal(samples.size, 7)
  console.log('seven conversations and handovers')
  await go('/modules/agents')
  const results = new Set()
  for (let i = 0; i < 6; i++) {
    await select('Agent', i)
    await role('slider', 'Agent progress').press('Home')
    assert.equal(await p.locator('.conversation p').count(), 1)
    await click('Run agent')
    await p.waitForFunction(() => document.querySelectorAll('.conversation p').length === 3)
    results.add(await p.locator('.taskProgress b').innerText())
  }
  assert.equal(results.size, 6)
  console.log('six agent results')
  await go('/modules/automation')
  for (let i = 0; i < 5; i++) {
    await select('Workflow', i)
    const switches = p.getByRole('switch')
    assert.equal(await switches.count(), 6)
    for (let j = 0; j < 6; j++) {
      await switches.nth(j).click()
      await switches.nth(j).click()
    }
    await click('Run workflow')
    if (i === 3) {
      await click('Reject')
      await see('Not approved')
      await click('Run workflow')
      await click('Approve')
      await see('Approved')
    }
    await see('Simulation complete')
    await p.locator('.flowBar .segments button').last().click()
    await click('Run workflow')
    await see('Simulation complete')
    await click('Reset')
  }
  console.log('workflows, switches, policy branches and approval')
  await go('/modules/physical-ai')
  for (let i = 0; i < 5; i++) {
    await select('Simulation', i)
    for (const label of ['Understand', 'Decide', 'Act', 'Perceive']) await click(label)
    await click('Run simulation')
    await p.waitForFunction(() => document.querySelector('.robot input')?.value === '6')
    await p.waitForFunction(() => {
      const stage = document.querySelector('.robotMedia')
      return stage.firstElementChild.getBoundingClientRect().width > stage.clientWidth * 0.9
    })
    await shot('robot' + i)
    await click('Enlarge simulation')
    await p.keyboard.press('Escape')
    await click('Reset')
  }
  console.log('five simulations')
  await p.setViewportSize({ width: 320, height: 640 })
  await go('/modules/vision')
  for (const i of [1, 2, 3, 4, 0]) {
    await select('Vision workspace', i)
    if (i === 2)
      for (const item of ['Footfall', 'Revenue', 'Movement', 'Loyalty']) {
        await click(item)
        await fit(item)
      }
    await fit('mobile vision ' + i)
  }
  await click('Enlarge viewer')
  await p.keyboard.press('Escape')
  await click('Activity')
  await p.getByRole('dialog').waitFor()
  await p.keyboard.press('Escape')
  for (const [path, label, n] of [
    ['agents', 'Agent', 6],
    ['automation', 'Workflow', 5],
    ['voice', 'Voice scenario', 7],
    ['physical-ai', 'Simulation', 5],
  ]) {
    await go('/modules/' + path)
    for (let i = 0; i < n; i++) {
      await select(label, i)
      await fit(label + i)
    }
  }
  assert.deepEqual(issues, [])
  console.log('mobile scenarios and local-only demo checks passed')
} catch (e) {
  console.log(p.url(), (await p.locator('main').innerText()).slice(0, 800), issues)
  throw e
} finally {
  await browser.close()
}
