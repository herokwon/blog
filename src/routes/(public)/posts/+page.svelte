<script lang="ts">
  import { resolve } from '$app/paths';

  import PostList from '../PostList.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<svelte:head>
  <title>전체 글 | 블로그</title>
</svelte:head>

<main>
  <h1>전체 글</h1>
  {#if data.topics.categories.length}
    <search aria-label="글 필터">
      <form method="GET" action={resolve('/(public)/posts')}>
        <label for="post-category">카테고리</label>
        <select
          id="post-category"
          name="category"
          value={String(data.categoryId ?? '')}
        >
          <option value="">전체 카테고리</option>
          {#each data.topics.categories as category (category.id)}
            <option value={String(category.id)}>{category.name}</option>
          {/each}
        </select>
        {#if data.topics.tags.length}
          <fieldset>
            <legend>태그</legend>
            <div class="tags">
              {#each data.topics.tags as tag (tag)}
                <label>
                  <input
                    type="checkbox"
                    name="tag"
                    value={tag}
                    checked={data.tags.includes(tag)}
                  />
                  {tag}
                </label>
              {/each}
            </div>
          </fieldset>
        {/if}
        <div class="actions">
          <button type="submit">필터 적용</button>
          <a href={resolve('/(public)/posts')}>초기화</a>
        </div>
      </form>
    </search>
  {/if}
  <PostList
    posts={data.posts}
    collectionHref={resolve('/(public)/posts')}
    pageNumber={data.pageNumber}
    hasNext={data.hasNext}
    filterQuery={data.filterQuery}
    emptyMessage={data.filterQuery
      ? '선택한 조건에 맞는 글이 없습니다.'
      : undefined}
  />
</main>

<style>
  form {
    display: grid;
    gap: 0.75rem;
  }

  select,
  button {
    font: inherit;
    min-block-size: 3rem;
  }

  fieldset {
    min-inline-size: 0;
  }

  .tags,
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 0.75rem;
    align-items: center;
  }

  .tags label,
  .actions a {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    min-block-size: 3rem;
  }
</style>
