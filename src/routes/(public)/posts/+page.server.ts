import { error, redirect } from '@sveltejs/kit';

import { normalizeTag, validateTags } from '../../../lib/admin-input';
import { listPublishedTopics } from '../../../lib/server/db/public-posts';
import { env } from '../../../lib/server/runtime';
import { loadPostList } from '../post-list.server';
import type { PageServerLoad } from './$types';

export const load = (async ({ url }) => {
  const categoryValues = url.searchParams.getAll('category');
  const categoryValue = categoryValues[0] || undefined;
  const categoryId =
    categoryValue === undefined ? undefined : Number(categoryValue);
  const tags = [...new Set(url.searchParams.getAll('tag').map(normalizeTag))];

  if (
    categoryValues.length > 1 ||
    (categoryValue &&
      (!/^[1-9]\d*$/.test(categoryValue) ||
        !Number.isSafeInteger(categoryId))) ||
    tags.some(tag => validateTags([tag]))
  ) {
    error(404);
  }

  if (categoryValues[0] === '') {
    const params = new URLSearchParams(url.searchParams);
    params.delete('category');
    const query = params.toString();
    redirect(308, query ? `${url.pathname}?${query}` : url.pathname);
  }

  const [list, topics] = await Promise.all([
    loadPostList(url, { categoryId, tags }),
    listPublishedTopics(env.DB).catch(() => error(503)),
  ]);
  if (
    (categoryId !== undefined &&
      !topics.categories.some(category => category.id === categoryId)) ||
    tags.some(tag => !topics.tags.includes(tag))
  ) {
    error(404);
  }

  const query = new URLSearchParams();
  if (categoryId !== undefined) query.set('category', String(categoryId));
  for (const tag of tags) query.append('tag', tag);
  return { ...list, topics, categoryId, tags, filterQuery: query.toString() };
}) satisfies PageServerLoad;
