<script lang="ts">
  import { resolve } from '$app/paths';

  let {
    signedIn,
    onAdminPage,
    returnTo,
  }: { signedIn: boolean; onAdminPage: boolean; returnTo: string } = $props();
</script>

<header>
  {#if !signedIn || !onAdminPage}
    <a
      href={resolve('/admin')}
      data-sveltekit-reload
      data-sveltekit-preload-data="false"
      >{signedIn ? '관리자 페이지' : '로그인'}</a
    >
  {/if}
  {#if signedIn}
    <form method="GET" action="/cdn-cgi/access/logout" data-sveltekit-reload>
      <input type="hidden" name="returnTo" value={returnTo} />
      <button type="submit">로그아웃</button>
    </form>
  {/if}
</header>

<style>
  header {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 0.5rem;
    padding-block: 0.5rem;
  }

  button,
  a {
    min-block-size: 2.75rem;
  }

  a {
    display: inline-flex;
    align-items: center;
    padding-inline: 0.5rem;
  }
</style>
