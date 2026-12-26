<template>
  <div ref="tabRoot" class="flex flex-col gap-3">
    <ClassicalArtistGrid
      :items="gridItems"
      :view-mode="viewMode"
      :grid-size="gridSize"
      :min-card-width="280"
      :loading="loading"
      :placeholder-icon="Feather"
      :filtered="filtered"
      :failed="failed"
      :has-more="hasMore"
      :loading-more="loadingMore"
      :show-actions="showActions"
      @more="loadMore"
      @retry="refresh()"
      @actions-fit="(fit) => (actionsFit = fit)"
    />
  </div>
</template>

<script setup lang="ts">
import {
  ListingType,
  type ClassicalComposer,
  type ClassicalComposerFilters,
} from "@/plugins/api/interfaces";
import { getComposerFilters, getComposers } from "@/services/classical";
import { useArtistGridItems } from "@/views/classical/artistGrid";
import ClassicalArtistGrid from "@/views/classical/components/ClassicalArtistGrid.vue";
import { periodLabel, workCountLabel } from "@/views/classical/labels";
import { useOwnFavorites } from "@/views/classical/favorites";
import { useClassicalListing } from "@/views/classical/listing";
import {
  useCountryFilter,
  usePeriodFilter,
} from "@/views/classical/listFilters";
import { Feather } from "@lucide/vue";
import { ref } from "vue";
import { useI18n } from "vue-i18n";

defineOptions({ name: "ComposersTab" });

const { t } = useI18n();

const tabRoot = ref<HTMLElement>();
const composers = ref<ClassicalComposer[]>([]);
const choices = ref<ClassicalComposerFilters>();

useOwnFavorites(() => composers.value.map((row) => row.artist));

const ITEMTYPE = "composers";

const periodFilter = usePeriodFilter(
  ITEMTYPE,
  () => choices.value?.periods ?? [],
);

const countryFilter = useCountryFilter(ITEMTYPE, () => choices.value);

const {
  viewMode,
  gridSize,
  showActions,
  actionsFit,
  loading,
  loadingMore,
  hasMore,
  loadMore,
  filtered,
  failed,
  refresh,
} = useClassicalListing({
  itemtype: ITEMTYPE,
  listing: ListingType.CLASSICAL_COMPOSERS,
  items: composers,
  content: tabRoot,
  load: getComposers,
  query: () => ({
    period: periodFilter.selected.value,
    ...countryFilter.query.value,
  }),
  loadFilterChoices: async () => {
    choices.value = await getComposerFilters();
  },
  views: true,
  search: {
    placeholder: () => t("classical_filter_composers_placeholder"),
  },
  filters: () => [periodFilter.filter.value, countryFilter.filter.value],
});

const gridItems = useArtistGridItems({
  rows: () => composers.value,
  section: "composers",
  details: (c) => ({
    lines: [
      [
        c.artist.metadata.period && periodLabel(c.artist.metadata.period),
        workCountLabel(c.work_count),
      ]
        .filter(Boolean)
        .join(" · "),
    ],
  }),
});
</script>
