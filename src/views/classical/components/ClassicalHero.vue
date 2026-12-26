<template>
  <DetailHero
    :item="item"
    :backdrop="backdrop"
    :editable-rows="editableRows"
    :leading-menu-items="leadingMenuItems"
    @edit-rows="emit('edit-rows')"
  >
    <template #toolbar-append>
      <ClassicalSectionLinks :current="section" />
      <DetailHeroFavorite v-if="favoriteItem" :item="favoriteItem" />
    </template>

    <template v-if="item" #title>
      <DetailHeroTitle :item="titleItem ?? item" :logo="logo" />
      <!-- tells a work apart from another of the same title, so it sits
           right under the title -->
      <div
        v-if="version"
        class="-mt-0.5 truncate pb-1.5 text-[15px] text-white/70 [text-shadow:0_1px_6px_rgba(0,0,0,0.5)] @max-3xl/detail-hero:mt-0 @max-3xl/detail-hero:text-[13px]"
      >
        ({{ version }})
      </div>
    </template>

    <template v-if="item && $slots.meta" #meta>
      <slot name="meta"></slot>
    </template>

    <template v-if="item" #aside>
      <slot name="aside"></slot>
      <DetailHeroProviders :item="item" />
    </template>
  </DetailHero>
</template>

<script setup lang="ts">
import DetailHero from "@/components/details/DetailHero.vue";
import DetailHeroFavorite from "@/components/details/DetailHeroFavorite.vue";
import DetailHeroProviders from "@/components/details/DetailHeroProviders.vue";
import DetailHeroTitle from "@/components/details/DetailHeroTitle.vue";
import { canHoldFavorite } from "@/helpers/favorites";
import type { ContextMenuItem } from "@/helpers/context_menu_item";
import { heroBackdrop } from "@/helpers/hero_backdrop";
import { getImageThumbForItem } from "@/helpers/utils";
import {
  ImageType,
  MediaType,
  type Artist,
  type Work,
} from "@/plugins/api/interfaces";
import ClassicalSectionLinks from "@/views/classical/components/ClassicalSectionLinks.vue";
import { artistShowInfoEntry } from "@/views/classical/menu";
import type { ClassicalTab } from "@/views/classical/tabs";
import { computed } from "vue";
import { useRouter } from "vue-router";

export interface Props {
  item?: Artist | Work;
  // the banner heart, as on the artist page
  showFavorite?: boolean;
  // the Classical section the page belongs to, highlighted in the section links
  section?: ClassicalTab;
  // offers Edit rows in the menu, for a page whose rows can be arranged
  editableRows?: boolean;
}
const props = defineProps<Props>();

const emit = defineEmits<{
  (e: "edit-rows"): void;
}>();

const router = useRouter();

// A composer or performer gets the artist page menu, led by Show info.
const artist = computed(() =>
  props.item?.media_type === MediaType.ARTIST
    ? (props.item as Artist)
    : undefined,
);

const leadingMenuItems = computed<ContextMenuItem[]>(() =>
  artist.value ? [artistShowInfoEntry(artist.value, router)] : [],
);

const favoriteItem = computed(() =>
  props.showFavorite && props.item && canHoldFavorite(props.item)
    ? props.item
    : undefined,
);

// with no cover beside the name, the picture stays sharp even when it is the
// square thumb
const backdrop = computed(() =>
  props.item ? heroBackdrop(props.item).url : undefined,
);

const version = computed(() =>
  props.item && "version" in props.item ? props.item.version : undefined,
);

// a work's version has a line of its own under the title
const titleItem = computed(() =>
  props.item && "version" in props.item
    ? { ...props.item, version: "" }
    : props.item,
);

const logo = computed(() =>
  props.item ? getImageThumbForItem(props.item, ImageType.LOGO) : undefined,
);
</script>
