import { test, expect } from '@playwright/test';

test.describe('Listing patients', () => {
  test('should show column headers Name, Gender and Occupation', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('columnheader', { name: 'Name' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Gender' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Occupation' })).toBeVisible();
  });

  test('should list seed patients', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'John McClane' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Martin Riggs' })).toBeVisible();
  });
});

test.describe('Adding a patient', () => {
  test('should open modal and add a new patient that appears in the list', async ({ page }) => {
    const patientName = `E2E Patient ${Date.now()}`;
    await page.goto('/');

    await page.getByRole('button', { name: 'Add New Patient' }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Add a new patient')).toBeVisible();

    await dialog.getByLabel('Name').fill(patientName);
    await dialog.getByLabel('Social security number').fill('010190-9999');
    await dialog.getByLabel('Date of birth').fill('1990-01-01');
    await dialog.getByLabel('Occupation').fill('Test Engineer');

    await dialog.getByRole('button', { name: 'Add' }).click();

    await expect(page.getByRole('link', { name: patientName })).toBeVisible();
  });
});

test.describe('Showing patient info', () => {
  test('should navigate to patient detail page and show patient information', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'John McClane' }).click();

    await expect(page).toHaveURL(/\/patients\/.+/);
    await expect(page.getByRole('heading', { name: /John McClane/ })).toBeVisible();
    await expect(page.getByText('090786-122X')).toBeVisible();
    await expect(page.getByText('New york city cop')).toBeVisible();
  });

  test('should show existing entries for the patient', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'John McClane' }).click();

    // John McClane has a Hospital entry in the seed data
    await expect(page.getByText(/Thumb has healed/)).toBeVisible();
  });
});

test.describe('Adding an entry to a patient', () => {
  test('should add a HealthCheck entry, preserve it after failure, and reload', async ({ page }) => {
    const description = `Annual checkup, all clear ${Date.now()}`;
    await page.goto('/');
    await page.getByRole('link', { name: 'John McClane' }).click();
    await expect(page).toHaveURL(/\/patients\/.+/);

    await page.getByRole('button', { name: 'Add New Entry' }).click();

    await page.route('**/api/patients/*/entries', async (route) => {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Rejected for test' }),
      });
    });
    await page.getByLabel('Date', { exact: true }).fill('2024-03-15');
    await expect(page.getByLabel('Date', { exact: true })).toHaveAttribute('type', 'date');
    await page.getByLabel('Description').fill(description);
    await page.getByLabel('Specialist').fill('Dr. Test Specialist');

    const ratingSelect = page.getByRole('combobox', { name: 'Healthcheck rating' });
    await ratingSelect.click();
    await expect(page.getByRole('option')).toHaveCount(4);
    await page.getByRole('option', { name: '3 - Critical risk' }).click();

    const diagnosisSelect = page.getByRole('combobox', { name: 'Diagnosis codes' });
    await diagnosisSelect.click();
    await page.getByRole('option', { name: /S62\.5/ }).click();
    await page.getByRole('option', { name: /Z57\.1/ }).click();
    await page.keyboard.press('Escape');
    const clearDiagnosisCodes = page.getByRole('button', { name: 'Clear diagnosis codes' });
    await clearDiagnosisCodes.click();
    await expect(clearDiagnosisCodes).toBeDisabled();
    await diagnosisSelect.click();
    await page.getByRole('option', { name: /S62\.5/ }).click();
    await page.getByRole('option', { name: /Z57\.1/ }).click();
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: 'Add' }).click();
    await expect(page.getByRole('alert')).toContainText('Rejected for test');
    await expect(page.getByLabel('Description')).toHaveValue(description);
    await expect(page.getByLabel('Date', { exact: true })).toHaveValue('2024-03-15');
    await expect(ratingSelect).toContainText('3 - Critical risk');
    await expect(diagnosisSelect).toContainText('S62.5, Z57.1');

    await page.unroute('**/api/patients/*/entries');
    await page.getByRole('button', { name: 'Add' }).click();

    await expect(page.getByText(description, { exact: true })).toBeVisible();
    const healthCheckEntry = page.getByText(description, { exact: true }).locator('xpath=../..');
    await expect(healthCheckEntry.getByText(/Health check rating: 3 \(Critical risk\)/)).toBeVisible();
    await expect(healthCheckEntry.getByText('S62.5')).toBeVisible();
    await expect(healthCheckEntry.getByText('Z57.1')).toBeVisible();
    await page.reload();
    await expect(page.getByText(description, { exact: true })).toBeVisible();
    await expect(healthCheckEntry.getByText('S62.5')).toBeVisible();
    await expect(healthCheckEntry.getByText('Z57.1')).toBeVisible();
  });

  test('should validate required fields without losing values', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'John McClane' }).click();
    await page.getByRole('button', { name: 'Add New Entry' }).click();

    await page.getByLabel('Description').fill('Validation checkup');
    await page.getByRole('button', { name: 'Add' }).click();
    await expect(page.getByRole('alert')).toContainText('Description, date, and specialist are required.');
    await expect(page.getByLabel('Description')).toHaveValue('Validation checkup');
  });

  test('should add a Hospital entry and retain it after refresh', async ({ page }) => {
    const description = `Hospital follow-up ${Date.now()}`;
    await page.goto('/');
    await page.getByRole('link', { name: 'John McClane' }).click();
    await page.getByRole('button', { name: 'Add New Entry' }).click();
    await page.getByRole('combobox', { name: 'Entry type' }).click();
    await page.getByRole('option', { name: 'Hospital' }).click();

    await page.getByLabel('Date', { exact: true }).fill('2024-04-01');
    await expect(page.getByLabel('Date', { exact: true })).toHaveAttribute('type', 'date');
    await page.getByLabel('Description').fill(description);
    await page.getByLabel('Specialist').fill('Dr. Hospital');
    await page.getByRole('button', { name: 'Add' }).click();
    await expect(page.getByRole('alert')).toContainText('Discharge date and criteria are required.');
    await expect(page.getByLabel('Description')).toHaveValue(description);

    await page.getByLabel('Discharge date').fill('2024-04-05');
    await expect(page.getByLabel('Discharge date')).toHaveAttribute('type', 'date');
    await page.getByLabel('Discharge criteria').fill('Stable and recovered');
    await page.getByRole('button', { name: 'Add' }).click();

    const hospitalEntry = page.getByText(description, { exact: true }).locator('xpath=../..');
    await expect(page.getByText(description, { exact: true })).toBeVisible();
    await expect(hospitalEntry.getByText(/Discharge: 2024-04-05 — Stable and recovered/)).toBeVisible();
    await page.reload();
    await expect(page.getByText(description, { exact: true })).toBeVisible();
    await expect(hospitalEntry.getByText(/Discharge: 2024-04-05 — Stable and recovered/)).toBeVisible();
  });

  test('should require both sick leave dates and add an OccupationalHealthcare entry', async ({ page }) => {
    const description = `Workplace assessment ${Date.now()}`;
    await page.goto('/');
    await page.getByRole('link', { name: 'John McClane' }).click();
    await page.getByRole('button', { name: 'Add New Entry' }).click();
    await page.getByRole('combobox', { name: 'Entry type' }).click();
    await page.getByRole('option', { name: 'OccupationalHealthcare' }).click();

    await page.getByLabel('Date', { exact: true }).fill('2024-05-01');
    await expect(page.getByLabel('Date', { exact: true })).toHaveAttribute('type', 'date');
    await page.getByLabel('Description').fill(description);
    await page.getByLabel('Specialist').fill('Dr. Occupational');
    await page.getByRole('button', { name: 'Add' }).click();
    await expect(page.getByRole('alert')).toContainText('Employer name is required.');
    await expect(page.getByLabel('Description')).toHaveValue(description);

    await page.getByLabel('Employer name').fill('Acme Corporation');
    await page.getByLabel('Sick leave start date').fill('2024-05-02');
    await expect(page.getByLabel('Sick leave start date')).toHaveAttribute('type', 'date');
    await page.getByRole('button', { name: 'Add' }).click();
    await expect(page.getByRole('alert')).toContainText('Provide both sick leave dates or neither.');
    await expect(page.getByLabel('Sick leave start date')).toHaveValue('2024-05-02');

    await page.getByLabel('Sick leave end date').fill('2024-05-10');
    await expect(page.getByLabel('Sick leave end date')).toHaveAttribute('type', 'date');
    await page.getByRole('button', { name: 'Add' }).click();
    const occupationalEntry = page.getByText(description, { exact: true }).locator('xpath=../..');
    await expect(page.getByText(description, { exact: true })).toBeVisible();
    await expect(occupationalEntry.getByText('Employer: Acme Corporation')).toBeVisible();
    await expect(occupationalEntry.getByText('Sick leave: 2024-05-02 – 2024-05-10')).toBeVisible();
    await page.reload();
    await expect(page.getByText(description, { exact: true })).toBeVisible();
    await expect(occupationalEntry.getByText('Sick leave: 2024-05-02 – 2024-05-10')).toBeVisible();
  });

  test('should allow an OccupationalHealthcare entry without sick leave', async ({ page }) => {
    const description = `Workplace check ${Date.now()}`;
    await page.goto('/');
    await page.getByRole('link', { name: 'John McClane' }).click();
    await page.getByRole('button', { name: 'Add New Entry' }).click();
    await page.getByRole('combobox', { name: 'Entry type' }).click();
    await page.getByRole('option', { name: 'OccupationalHealthcare' }).click();

    await page.getByLabel('Date', { exact: true }).fill('2024-06-01');
    await expect(page.getByLabel('Date', { exact: true })).toHaveAttribute('type', 'date');
    await page.getByLabel('Description').fill(description);
    await page.getByLabel('Specialist').fill('Dr. Occupational');
    await page.getByLabel('Employer name').fill('Acme Corporation');
    await page.getByRole('button', { name: 'Add' }).click();

    const occupationalEntry = page.getByText(description, { exact: true }).locator('xpath=../..');
    await expect(occupationalEntry.getByText('Employer: Acme Corporation')).toBeVisible();
    await expect(occupationalEntry.getByText(/Sick leave:/)).toHaveCount(0);
    await page.reload();
    await expect(page.getByText(description, { exact: true })).toBeVisible();
  });
});
