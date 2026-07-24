import { test, expect } from '@playwright/test';

test.describe('Knowledge Base Q&A End-to-End User Journeys', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('E2E-01: Quick Question Exploration Flow', async ({ page }) => {
    // 1. Verify workspace loads with topbar heading and intro banner
    await expect(page.getByRole('heading', { name: 'Knowledge Base Q&A' })).toBeVisible();
    await expect(page.getByText(/Interactive RAG Demo/i)).toBeVisible();

    // 2. Click Quick Question button
    const qqButton = page.getByRole('button', { name: /How many days of annual leave do I get\?/i });
    await expect(qqButton).toBeVisible();
    await qqButton.click();

    const isMobile = page.viewportSize() && page.viewportSize()!.width < 768;

    if (isMobile) {
      // On mobile, citation auto-scroll switches view to Document tab
      await expect(page.getByRole('button', { name: /Back to Chat/i })).toBeVisible();
      await expect(page.locator('[id="section-3.1"]')).toBeVisible();
    } else {
      // On desktop, both panes remain visible in split-pane
      await expect(page.getByRole('button', { name: 'Section 3.1' })).toBeVisible();
      await expect(page.locator('[id="section-3.1"]')).toBeVisible();
    }
  });

  test('E2E-02: Free-Form Query & Out-of-Scope Handling Flow', async ({ page }) => {
    const isMobile = page.viewportSize() && page.viewportSize()!.width < 768;
    const input = page.getByPlaceholder(/Ask a policy question/i);
    await expect(input).toBeVisible();

    // Submit valid policy query
    await input.fill('What is the home office equipment allowance?');
    await input.press('Enter');

    if (isMobile) {
      // Auto-switched to Document tab upon citation match
      await expect(page.getByRole('button', { name: /Back to Chat/i })).toBeVisible();
      await expect(page.locator('[id="section-6.2"]')).toBeVisible();

      // Return to Ask tab for off-topic query
      await page.getByRole('button', { name: /Back to Chat/i }).click();
    } else {
      await expect(page.getByRole('button', { name: 'Section 6.2' })).toBeVisible();
      await expect(page.locator('[id="section-6.2"]')).toBeVisible();
    }

    // Submit off-topic question
    const chatInput = page.getByPlaceholder(/Ask a policy question/i);
    await chatInput.fill('What is the stock price of Apple today?');
    await chatInput.press('Enter');

    // Verify polite refusal without citations
    await expect(
      page.getByText(/I couldn't find information about that in the company documentation/i).first()
    ).toBeVisible();
  });

  test('E2E-03: Mobile Citation Navigation & Tab Switching Flow', async ({ page }) => {
    const isMobile = page.viewportSize() && page.viewportSize()!.width < 768;

    // Submit quick question on Ask tab
    const qqButton = page.getByRole('button', { name: /How many days of annual leave do I get\?/i });
    await qqButton.click();

    if (isMobile) {
      // Verify active tab switched to Document tab and floating 'Back to Chat' button is visible
      const backBtn = page.getByRole('button', { name: /Back to Chat/i });
      await expect(backBtn).toBeVisible();

      // Tap 'Back to Chat' to return to conversation feed
      await backBtn.click();
      await expect(page.getByPlaceholder(/Ask a policy question/i)).toBeVisible();
    } else {
      // On desktop, document section 3.1 is highlighted in right pane
      const sectionElement = page.locator('[id="section-3.1"]');
      await expect(sectionElement).toBeVisible();
    }
  });

  test('E2E-04: Multi-Document Selector Scope Switching Flow', async ({ page }) => {
    const isMobile = page.viewportSize() && page.viewportSize()!.width < 768;

    if (isMobile) {
      const docTab = page.getByRole('button', { name: /Document Viewer/i });
      await docTab.click();
    }

    // Locate document selector dropdown
    const select = page.getByRole('combobox', { name: /Select Document Scope/i });
    await expect(select).toBeVisible();

    // Switch to IT Security Policy
    await select.selectOption('it-security');

    // Verify Document Viewer updates title to IT Security Policy
    await expect(page.getByRole('heading', { name: 'IT Security & Data Handling Policy' })).toBeVisible();

    if (isMobile) {
      const askTab = page.getByRole('button', { name: /Ask Assistant/i });
      await askTab.click();
    }

    // Verify Quick Questions update to IT Security topics
    const secQq = page.getByRole('button', { name: /What is the password length requirement\?/i });
    await expect(secQq).toBeVisible();
    await secQq.click();

    if (isMobile) {
      await expect(page.getByRole('button', { name: /Back to Chat/i })).toBeVisible();
      await expect(page.locator('[id="section-2.1"]')).toBeVisible();
    } else {
      await expect(page.getByRole('button', { name: 'Section 2.1' })).toBeVisible();
      await expect(page.locator('[id="section-2.1"]')).toBeVisible();
    }
  });

  test('E2E-05: RAG Transparency Telemetry Inspection Flow', async ({ page }) => {
    const isMobile = page.viewportSize() && page.viewportSize()!.width < 768;

    // Submit quick question
    const qqButton = page.getByRole('button', { name: /How many days of annual leave do I get\?/i });
    await qqButton.click();

    if (isMobile) {
      // Switch back to Ask tab if auto-switched to Document
      const askTab = page.getByRole('button', { name: /Ask Assistant/i });
      if (await askTab.isVisible()) {
        await askTab.click();
      }
    }

    // Expand RAG Telemetry drawer
    const toggleBtn = page.getByRole('button', { name: /Inspect RAG Retrieval & Transparency/i });
    await toggleBtn.click();

    // Verify telemetry drawer content
    await expect(page.getByText(/Retrieved Chunks Telemetry/i)).toBeVisible();

    // Click Copy Raw Text button
    const copyBtn = page.getByRole('button', { name: /Copy/i }).first();
    await expect(copyBtn).toBeVisible();
    await copyBtn.click();
    await expect(page.getByText('Copied!')).toBeVisible();
  });

  test('E2E-06: Service Conversion Link Verification Flow', async ({ page }) => {
    const ctaLink = page.getByRole('link', { name: /Book a Free Consultation/i }).first();
    await expect(ctaLink).toBeVisible();
    await expect(ctaLink).toHaveAttribute('href', 'https://availlogic.com/book');
    await expect(ctaLink).toHaveAttribute('target', '_blank');
  });

  test('E2E-07: Hybrid RAG Search Telemetry Inspection Flow', async ({ page }) => {
    const isMobile = page.viewportSize() && page.viewportSize()!.width < 768;

    // Ask a question
    const input = page.getByPlaceholder(/Ask a policy question/i);
    await input.fill('What is the annual leave allowance?');
    await input.press('Enter');

    if (isMobile) {
      const askTab = page.getByRole('button', { name: /Ask Assistant/i });
      if (await askTab.isVisible()) {
        await askTab.click();
      }
    }

    // Open RAG Telemetry drawer
    const toggleBtn = page.getByRole('button', { name: /Inspect RAG Retrieval & Transparency/i });
    await toggleBtn.click();

    // Verify Telemetry drawer is open and retrieved chunks telemetry is displayed
    await expect(page.getByText(/Retrieved Chunks Telemetry/i)).toBeVisible();
  });
});
