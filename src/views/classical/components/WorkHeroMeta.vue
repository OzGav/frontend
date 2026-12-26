<template>
  <DetailHeroFacts :icon="Music" :facts="workDetails">
    <template v-if="composerMapping" #lead>
      <DetailHeroLink
        @click="router.push(`/classical/composers/${composerMapping.item_id}`)"
      >
        <span class="font-semibold" :class="CLASSICAL_SERIF_CLASS">
          {{ composerMapping.name }}
        </span>
      </DetailHeroLink>
    </template>
  </DetailHeroFacts>
  <DetailHeroMetaLine v-if="work.parent_work" :icon="Layers">
    {{ $t("classical_part_of") }}
    <DetailHeroLink
      @click="router.push(`/classical/works/${work.parent_work.item_id}`)"
    >
      <span class="font-semibold">{{ work.parent_work.name }}</span>
      <span v-if="work.parent_work.version" class="text-white/70">
        ({{ work.parent_work.version }})</span
      >
    </DetailHeroLink>
  </DetailHeroMetaLine>
</template>

<script setup lang="ts">
import DetailHeroFacts from "@/components/details/DetailHeroFacts.vue";
import DetailHeroLink from "@/components/details/DetailHeroLink.vue";
import DetailHeroMetaLine from "@/components/details/DetailHeroMetaLine.vue";
import { WorkType, type Artist, type Work } from "@/plugins/api/interfaces";
import { $t } from "@/plugins/i18n";
import { periodLabel, workTypeKey } from "@/views/classical/labels";
import { CLASSICAL_SERIF_CLASS } from "@/views/classical/styles";
import { Layers, Music } from "@lucide/vue";
import { computed } from "vue";
import { useRouter } from "vue-router";

defineOptions({ name: "WorkHeroMeta" });

const props = defineProps<{
  work: Work;
  composer?: Artist;
}>();

const router = useRouter();

const composerMapping = computed(() => props.work.composers[0]);

// e.g. Romantic · Op. 18 · Concerto · 1901; a type of Other says nothing
const workDetails = computed(() => {
  const w = props.work;
  return [
    props.composer?.metadata.period &&
      periodLabel(props.composer.metadata.period),
    w.catalog_numbers[0],
    w.work_type &&
      w.work_type !== WorkType.OTHER &&
      $t(workTypeKey(w.work_type)),
    w.composition_year && String(w.composition_year),
  ].filter((d): d is string => !!d);
});
</script>
