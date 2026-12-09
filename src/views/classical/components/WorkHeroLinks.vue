<template>
  <nav
    v-if="links.length"
    class="inline-flex min-h-[22px] max-w-full flex-wrap items-center justify-end gap-x-[5px] gap-y-0 rounded-[11px] bg-black/45 px-2 py-0.5 text-[12px] font-medium @max-3xl/detail-hero:justify-start"
    :aria-label="$t('classical_work_links')"
  >
    <!-- the look of the providers pill beneath it, which wraps between its
         entries when the column is narrow -->
    <span
      v-for="(link, index) in links"
      :key="link.type"
      class="inline-flex items-center gap-[5px] whitespace-nowrap"
    >
      <span v-if="index > 0" class="opacity-40">·</span>
      <a
        :href="link.url"
        target="_blank"
        rel="noopener"
        class="text-inherit no-underline hover:underline focus-visible:rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >{{ $t(link.label) }}</a
      >
    </span>
  </nav>
</template>

<script setup lang="ts">
import type { Work } from "@/plugins/api/interfaces";
import { workLinks } from "@/views/classical/workLinks";
import { computed } from "vue";

export interface Props {
  work: Work;
}
const props = defineProps<Props>();

const links = computed(() => workLinks(props.work.metadata.links));
</script>
