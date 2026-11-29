import { error, redirect } from '@sveltejs/kit';

import {
  listPublishedPosts,
  listPublishedTopics,
} from '../../lib/server/db/public-posts';
import { env } from '../../lib/server/runtime';
import type { PageServerLoad } from './$types';
import { readPostPage } from './post-list.server';

export const load = (async ({ url }) => {
  if (url.searchParams.has('page')) {
    const pageNumber = readPostPage(url);
    redirect(308, pageNumber === 1 ? '/posts' : `/posts?page=${pageNumber}`);
  }

  const [recent, topics] = await Promise.all([
    listPublishedPosts(env.DB, 1, {}, 5),
    listPublishedTopics(env.DB),
  ]).catch(() => error(503));
  return { posts: recent.posts, topics };
}) satisfies PageServerLoad;
