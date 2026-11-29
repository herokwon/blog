<script lang="ts">
  import { resolve } from '$app/paths';

  import PostList from '../PostList.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();

  function toggleTag(tag: string) {
    return data.tags.includes(tag)
      ? data.tags.filter(selected => selected !== tag)
      : [...data.tags, tag];
  }
</script>

<svelte:head>
  <title>전체 글 | 블로그</title>
</svelte:head>

{#snippet filterButton(
  label: string,
  pressed: boolean,
  categoryId: number | undefined,
  tags: string[],
)}
  <form
    method="GET"
    action={resolve('/(public)/posts')}
    data-sveltekit-reset="false"
  >
    {#if categoryId !== undefined}
      <input type="hidden" name="category" value={categoryId} />
    {/if}
    {#each tags as tag (tag)}
      <input type="hidden" name="tag" value={tag} />
    {/each}
    <button type="submit" aria-pressed={pressed}>
      {label}
      {#if pressed}<span aria-hidden="true">✓</span>{/if}
    </button>
  </form>
{/snippet}

<main>
  <h1>전체 글</h1>
  {#if data.topics.categories.length}
    <search aria-label="글 필터">
      <fieldset>
        <legend>카테고리</legend>
        <div class="filters">
          {#each data.topics.categories as category (category.id)}
            {@const selected = data.categoryId === category.id}
            {@render filterButton(
              category.name,
              selected,
              selected ? undefined : category.id,
              data.tags,
            )}
          {/each}
        </div>
      </fieldset>
      {#if data.topics.tags.length}
        <fieldset>
          <legend>태그</legend>
          <div class="filters">
            {#each data.topics.tags as tag (tag)}
              {@render filterButton(
                tag,
                data.tags.includes(tag),
                data.categoryId,
                toggleTag(tag),
              )}
            {/each}
          </div>
        </fieldset>
      {/if}
      {#if data.filterQuery}
        <a href={resolve('/(public)/posts')}>초기화</a>
      {/if}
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
  search {
    display: grid;
    gap: 0.75rem;
    justify-items: start;
  }

  fieldset {
    min-inline-size: 0;
    max-inline-size: 100%;
    box-sizing: border-box;
    margin: 0;
  }

  .filters {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  form {
    min-inline-size: 0;
    margin: 0;
  }

  button {
    font: inherit;
    min-block-size: 3rem;
    max-inline-size: 100%;
    border: 1px solid ButtonText;
    border-radius: 0.5rem;
    padding-inline: 0.75rem;
    overflow-wrap: anywhere;
  }

  button[aria-pressed='true'] {
    background: ButtonText;
    color: ButtonFace;
  }

  button:hover {
    text-decoration: underline;
  }

  button:focus-visible {
    outline: 2px solid CanvasText;
    outline-offset: 2px;
  }
</style>
