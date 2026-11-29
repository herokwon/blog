import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';

import SessionHeader from './SessionHeader.svelte';

it('sends an authenticated administrator to Access logout with a same-origin home return', async () => {
  render(SessionHeader, {
    signedIn: true,
    onAdminPage: true,
    returnTo: 'https://blog.herokwon.dev/',
  });
  const form = (
    page
      .getByRole('button', { name: '로그아웃' })
      .element() as HTMLButtonElement
  ).form!;
  expect(form.getAttribute('action')).toBe('/cdn-cgi/access/logout');
  expect(new FormData(form).get('returnTo')).toBe('https://blog.herokwon.dev/');
  await expect
    .element(page.getByRole('link', { name: '로그인' }))
    .not.toBeInTheDocument();
  await expect
    .element(page.getByRole('link', { name: '관리자 페이지' }))
    .not.toBeInTheDocument();
});

it('offers the admin link and Access logout to a signed-in user on a public page', async () => {
  render(SessionHeader, {
    signedIn: true,
    onAdminPage: false,
    returnTo: 'https://blog.herokwon.dev/',
  });
  await expect
    .element(page.getByRole('link', { name: '관리자 페이지', exact: true }))
    .toHaveAttribute('href', '/admin');
  const logout = page.getByRole('button', { name: '로그아웃' });
  await expect.element(logout).toBeVisible();
  const form = (logout.element() as HTMLButtonElement).form!;
  expect(form.getAttribute('action')).toBe('/cdn-cgi/access/logout');
  expect(form.method).toBe('get');
  expect(form.hasAttribute('data-sveltekit-reload')).toBe(true);
  expect(new FormData(form).get('returnTo')).toBe('https://blog.herokwon.dev/');
});
