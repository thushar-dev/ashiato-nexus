// End-to-end checks for visitor identity.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const webOrigin = process.env.IDENTITY_WEB_URL || 'http://127.0.0.1:5187';
const apiOrigin = process.env.IDENTITY_API_URL || 'http://127.0.0.1:8017';
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const sessions = [];
  const api = `${apiOrigin}/api/v1`;
  const host = await (await page.request.post(`${api}/auth/login`, { data: { role: 'host' } })).json();
  const hostHeaders = { Authorization: `Bearer ${host.access_token}` };
  const eventName = `Identity Event ${Date.now()}`;
  const eventResponse = await page.request.post(`${api}/events`, { headers: hostHeaders, data: { name: eventName, location: 'Identity Test Hall', approval_mode: 'manual' } });
  assert.equal(eventResponse.status(), 201);
  const event = await eventResponse.json();
  for (const name of ['Sunil', 'Ananya Rao', 'Rahul']) {
    await page.goto(`${webOrigin}/visitor/register`);
    await page.locator('#vis-name').fill(name);
    await page.locator('#vis-org').fill('Browser Identity Tests');
    await page.locator('#vis-purpose').fill('Verify independent visitor data');
    await page.locator('button[type=submit]').click();
    await page.waitForURL(/\/visitor\/confirmation\//);
    const session = await page.evaluate(() => JSON.parse(sessionStorage.getItem('ashiato-visitor-session-v2')));
    assert.equal(session.user.name, name);
    sessions.push(session);
    await page.getByRole('link', { name: 'Digital Passport', exact: true }).first().click();
    await page.getByText(name, { exact: true }).last().waitFor();
    assert(!(await page.locator('body').innerText()).includes(name === 'Ananya Rao' ? 'Sunil' : 'Ananya Rao'));
    await page.reload();
    await page.getByText(name, { exact: true }).last().waitFor();
    await page.getByRole('link', { name: 'NextStep Journey', exact: true }).first().click();
    await page.getByText(`NextStep Journey · ${session.visitId}`, { exact: true }).waitFor();
    await page.getByRole('link', { name: 'Safety Checklist', exact: true }).first().click();
    await page.getByText(`Laboratory Safety Checklist · ${session.visitId}`, { exact: true }).waitFor();
    assert.equal(await page.locator('input[type=checkbox]:checked').count(), 0);
    if (name !== 'Ananya Rao') {
      for (const checkbox of await page.locator('input[type=checkbox]').all()) await checkbox.check();
      await page.getByRole('button', { name: 'Confirm & Record Acknowledgement' }).click();
      await page.getByRole('button', { name: 'Checklist Acknowledged' }).waitFor();
    }
    await page.goto(`${webOrigin}/visitor/nextstep`);
    await page.getByText('No active event registration found', { exact: false }).waitFor();
    await page.goto(`${webOrigin}/visitor/events`);
    await page.getByPlaceholder('Search events by title or venue...').fill(eventName);
    await page.getByRole('button', { name: 'Register to Attend', exact: true }).click();
    await page.getByPlaceholder('Your Full Name *', { exact: true }).fill(name);
    await page.getByPlaceholder('Organization / University', { exact: true }).fill('Browser Identity Tests');
    await page.getByRole('button', { name: 'Submit Registration', exact: true }).click();
    await page.getByText('Registration submitted (Pending)', { exact: false }).waitFor();
    const registered = await page.evaluate(() => JSON.parse(sessionStorage.getItem('ashiato-visitor-session-v2')));
    sessions[sessions.length - 1] = registered;
    await page.goto(`${webOrigin}/visitor/nextstep`);
    await page.getByText('Your event registration is awaiting approval.', { exact: false }).waitFor();
    const approval = await page.request.post(`${api}/registrations/${registered.registrationId}/approve`, { headers: hostHeaders, data: {} });
    assert.equal(approval.status(), 200);
    await page.getByText(eventName, { exact: true }).waitFor();
    await page.getByText(`Attendee: ${name}`, { exact: false }).waitFor();
    assert((await page.locator('body').innerText()).includes('Completed stages: 0 / 3'));
    await page.reload();
    await page.getByText(`Attendee: ${name}`, { exact: false }).waitFor();
  }
  for (const index of [0,2,0,1,2]) {
    const person = sessions[index];
    await page.goto(`${webOrigin}/visitor`);
    await page.getByRole('button', { name: 'Switch Portal', exact: true }).click();
    await page.waitForURL('**/login');
    assert.equal(await page.evaluate(() => sessionStorage.getItem('ashiato-visitor-session-v2')), null);
    await page.getByRole('button', { name: 'Visitor Visitor', exact: true }).click();
    await page.locator('input[type=password]').fill(person.resume_code);
    await page.locator('button[type=submit]').click();
    await page.waitForURL('**/visitor');
    await page.getByRole('link', { name: 'Digital Passport', exact: true }).first().click();
    await page.getByText(person.user.name, { exact: true }).last().waitFor();
    const current = await page.evaluate(() => JSON.parse(sessionStorage.getItem('ashiato-visitor-session-v2')));
    assert.equal(current.user.id, person.user.id);
    assert.equal(current.visitId, person.visitId);
    assert.equal(current.registrationId, person.registrationId);
    await page.goto(`${webOrigin}/visitor/checklist`);
    if (person.user.name !== 'Ananya Rao') await page.getByRole('button', { name: 'Checklist Acknowledged' }).waitFor();
    else await page.getByRole('button', { name: 'Confirm & Record Acknowledgement' }).waitFor();
    await page.goto(`${webOrigin}/visitor/nextstep`);
    await page.getByText(`Attendee: ${person.user.name}`, { exact: false }).waitFor();
  }
  assert.deepEqual(errors, []);
  console.log('PASS browser: three registrations; sidebar passport/journey/checklist; refresh; empty event journey; five logout/login switches; independent checklist writes; manual approval; correct event checkpoints and restored registrations.');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });

