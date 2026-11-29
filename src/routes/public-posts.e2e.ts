import { expect, test } from '@playwright/test';

test('reads published posts from a shareable paginated list without JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({
    baseURL: 'http://localhost:4173',
    javaScriptEnabled: false,
    viewport: { width: 320, height: 720 },
  });
  try {
    const page = await context.newPage();
    await page.goto('/');
    const posts = page
      .getByRole('main')
      .getByRole('link', { name: /^발행 글 / });
    await expect(posts).toHaveCount(5);
    await expect(posts.first()).toHaveText('발행 글 21');
    await expect(page.getByRole('link', { name: '다음' })).toHaveCount(0);
    await page.getByRole('link', { name: '전체 글 보기' }).click();
    await expect(page).toHaveURL(/\/posts$/);
    await expect(posts).toHaveCount(20);
    await expect(posts.first()).toHaveText('발행 글 21');
    expect(
      await page
        .getByRole('listitem')
        .first()
        .evaluate(el => getComputedStyle(el).listStyleType),
    ).toBe('none');
    await page.getByLabel('카테고리').selectOption('1');
    await page
      .getByRole('checkbox', { name: '공통', exact: true })
      .press('Space');
    await page.getByRole('button', { name: '필터 적용' }).press('Enter');
    await expect(page).toHaveURL(/[?&]tag=/);
    expect(new URL(page.url()).searchParams.getAll('tag')).toEqual(['공통']);
    await expect(page.getByRole('link', { name: '이전' })).toHaveCount(0);
    await page.getByRole('link', { name: '다음' }).click();
    await expect(page).toHaveURL(/[?&]page=2$/);
    const nextQuery = new URL(page.url()).searchParams;
    expect(nextQuery.get('category')).toBe('1');
    expect(nextQuery.getAll('tag')).toEqual(['공통']);
    await expect(
      page.getByRole('checkbox', { name: '공통', exact: true }),
    ).toBeChecked();
    await expect(posts).toHaveCount(1);
    await page.getByRole('link', { name: '발행 글 01' }).click();
    await expect(
      page.getByRole('heading', { name: '발행 글 01' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: '본문 예제' }),
    ).toBeVisible();
    const article = page.locator('article');
    for (const region of [
      article.getByRole('region', { name: '코드 블록' }),
      article.getByRole('region', { name: '표' }),
    ]) {
      expect(
        await region.evaluate(node => node.scrollWidth > node.clientWidth),
      ).toBe(true);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
    await page.goBack();
    expect(new URL(page.url()).searchParams.get('page')).toBe('2');
    await expect(page.getByRole('link', { name: '다음' })).toHaveCount(0);
    await page.getByRole('link', { name: '이전' }).click();
    expect(new URL(page.url()).searchParams.has('page')).toBe(false);
    await page.getByRole('link', { name: '초기화' }).click();
    await expect(page).toHaveURL('http://localhost:4173/posts');
  } finally {
    await context.close();
  }
});

test('returns a public 404 without exposing unavailable posts', async ({
  page,
  request,
}) => {
  for (const id of [22, 23, 24]) {
    const response = await request.get(
      `/posts/01900000-0000-7000-8000-${String(id).padStart(12, '0')}`,
    );
    expect(response.status()).toBe(404);
    expect(await response.text()).not.toMatch(
      /초안 제목|보관 제목|휴지통 제목/,
    );
  }
  for (const path of [
    '/?page=0',
    '/posts?page=3',
    '/posts?page=invalid',
    '/posts?category=x',
    '/posts?tag=%23',
  ]) {
    expect((await request.get(path)).status()).toBe(404);
  }
  for (const path of ['/posts/missing', '/missing-public-route']) {
    expect((await page.goto(path))?.status()).toBe(404);
    await expect(page).toHaveURL('http://localhost:4173' + path);
    await page.getByRole('link', { name: '전체 글 보기' }).click();
    await expect(page).toHaveURL('http://localhost:4173/posts');
  }
});

test('restores shared filters and requires every selected tag', async ({
  page,
  request,
}) => {
  const shared = '/posts?category=1&tag=스벨트&tag=테스트';
  expect((await page.goto(shared))?.status()).toBe(200);
  await expect(
    page.getByRole('main').getByRole('link', { name: /^발행 글 / }),
  ).toHaveText(['발행 글 21']);
  await expect(page.getByLabel('카테고리')).toHaveValue('1');
  await expect(
    page.getByRole('checkbox', { name: '스벨트', exact: true }),
  ).toBeChecked();
  await expect(
    page.getByRole('checkbox', { name: '테스트', exact: true }),
  ).toBeChecked();
  expect((await page.goto('/posts?tag=스벨트&tag=별도'))?.status()).toBe(200);
  await expect(
    page.getByText('선택한 조건에 맞는 글이 없습니다.'),
  ).toBeVisible();

  const oldPage = await request.get('/?page=2', { maxRedirects: 0 });
  expect(oldPage.status()).toBe(308);
  expect(new URL(oldPage.headers().location, oldPage.url()).pathname).toBe(
    '/posts',
  );
  expect(new URL(oldPage.headers().location, oldPage.url()).search).toBe(
    '?page=2',
  );
});

test('follows category and Korean tag archives using public posts only', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const topics = page.getByRole('navigation', { name: '글 주제' });
  await expect(topics.getByRole('link', { name: '웹 개발' })).toBeVisible();
  await expect(topics.getByRole('link', { name: '#스벨트' })).toBeVisible();
  await expect(topics.getByText(/비공개 주제|숨은태그/)).toHaveCount(0);

  await topics.getByRole('link', { name: '웹 개발' }).press('Enter');
  await expect(page).toHaveURL(/\/categories\/1$/);
  await expect(
    page.getByRole('heading', { name: '웹 개발', level: 1 }),
  ).toBeVisible();
  await page.getByRole('link', { name: '다음' }).click();
  await expect(page).toHaveURL(/\/categories\/1\?page=2$/);
  await page.getByRole('link', { name: '발행 글 01' }).click();
  await page.getByRole('link', { name: '#스벨트' }).click();
  await expect(
    page.getByRole('heading', { name: '#스벨트', level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole('main').getByRole('link', { name: /^발행 글 / }),
  ).toHaveText(['발행 글 21', '발행 글 01']);
  for (const path of [
    '/categories/2',
    '/tags/숨은태그',
    '/tags/스벨트?page=2',
  ]) {
    expect((await request.get(path)).status()).toBe(404);
  }
});
