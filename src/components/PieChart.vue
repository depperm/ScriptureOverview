<script setup lang="ts">
import type { IResult } from "@/interfaces";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import ScriptureRef from "./ScriptureRef.vue";
import { useUtilsStore } from "@/stores/util.ts";
import { useSearchStore } from "@/stores/search.ts";

const utilStore = useUtilsStore();
const searchStore = useSearchStore();
type TooltipSlice = { title: string; verses: string[] };
interface Props {
  items?: IResult[];
  size?: number;
  chapter: number;
}

const pinned = ref(false);
const pinnedContent = ref<TooltipSlice>();
const pinnedRef = ref<HTMLElement | null>(null);

const hovered = ref(false);
const hoverContent = ref<TooltipSlice>();
const hoverRef = ref<HTMLElement | null>(null);

const { items = [], size = 100, chapter } = defineProps<Props>();

const svgRef = ref<SVGSVGElement | null>(null);
// Math.floor(Math.random() * 100) + 1
watch(pinned, (isPinned) => {
  if (isPinned) {
    document.addEventListener("pointerdown", onOutsidePointerDown, true);
    document.addEventListener("keydown", onKeydown);
  } else {
    removeListeners();
  }
});
const onKeydown = (event: KeyboardEvent) => {
  if (event.key === "Escape") closeTooltip();
};
const onOutsidePointerDown = (event: PointerEvent) => {
  const target = event.target as Element;
  // slice clicks are handled by togglePin, and the tooltip must stay clickable
  if (svgRef.value?.contains(target) || target.closest(".pie-tooltip")) return;
  closeTooltip();
};
const closeTooltip = () => {
  pinned.value = false;
};
watch(
  () => items,
  () => {
    closeTooltip();
    hideTooltip();
  },
);
const removeListeners = () => {
  document.removeEventListener("pointerdown", onOutsidePointerDown, true);
  document.removeEventListener("keydown", onKeydown);
};
onBeforeUnmount(removeListeners);

const polarToCartesian = (cx: number, cy: number, angleInDegrees: number) => {
  const radians = ((angleInDegrees - 90) * Math.PI) / 180;

  return {
    x: cx + radius.value * Math.cos(radians),
    y: cy + radius.value * Math.sin(radians),
  };
};
const togglePin = (event: MouseEvent, slice: TooltipSlice) => {
  const el = event.currentTarget as HTMLElement;
  if (pinned.value && pinnedRef.value === el) {
    closeTooltip();
    return;
  }
  pinnedRef.value = el;
  pinnedContent.value = slice;
  pinned.value = true;
  hideTooltip();
};

const showTooltip = (event: MouseEvent, slice: TooltipSlice) => {
  const el = event.currentTarget as HTMLElement;
  if (pinned.value && el === pinnedRef.value) return;
  hoverRef.value = el;
  hoverContent.value = slice;
  hovered.value = true;
};
const hideTooltip = () => {
  hovered.value = false;
};

const radius = computed(() => size / 2);
const total = computed(() =>
  items.reduce(
    (total, item) =>
      total +
      item.verses!.reduce((occTotal, verse) => occTotal + verse.occurrences, 0),
    0,
  ),
);
// const total = computed(() => items.reduce((a, b) => a + b.value, 0));

type PieSlice = {
  fullCircle: boolean;
  title: string;
  value: number;
  color: string;
  verses: string[];
  path?: string;
};

const slices = computed<PieSlice[]>(() => {
  if (items.length === 1) {
    return [
      {
        title: items[0]!.title,
        value: items[0]!.value,
        verses: items[0]!.verses?.map((verse) => verse.reference) || [],
        fullCircle: true,
        color: utilStore.colorThemes[utilStore.chosenTheme][0] ?? "#000000",
      },
    ];
  }
  let startAngle = 0;

  return items.map((item, index) => {
    const angle =
      (item.verses!.reduce(
        (occTotal, verse) => occTotal + verse.occurrences,
        0,
      ) /
        total.value) *
      360;
    const endAngle = startAngle + Math.min(angle, 359.999);

    const start = polarToCartesian(radius.value, radius.value, startAngle);

    const end = polarToCartesian(radius.value, radius.value, endAngle);

    const largeArcFlag = angle > 180 ? 1 : 0;

    const path = [
      `M ${radius.value} ${radius.value}`,
      `L ${start.x} ${start.y}`,
      `A ${radius.value} ${radius.value} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`,
      "Z",
    ].join(" ");

    // console.log("###", startAngle, endAngle);
    startAngle = endAngle;

    return {
      title: item.title,
      value: item.value,
      verses: item.verses?.map((verse) => verse.reference) || [],
      path,
      color:
        utilStore.colorThemes[utilStore.chosenTheme][
          index % utilStore.colorThemes[utilStore.chosenTheme].length
        ]!,
      fullCircle: false,
    };
  });
});
const isEmpty = computed(() => items.every((item) => !item.verses?.length));
const getOpacity = (idx: number) => {
  if (utilStore.opacity) {
    return (
      (items[idx]!.verses?.reduce((total, v) => total + v.occurrences, 0)! /
        searchStore.totalCounts[items[idx]!.title]!) *
      10
    );
  } else {
    return 1;
  }
};
</script>

<template>
  <el-col class="col-shrink">
    <!-- {{ total }}
    <br />
    {{ slices }}
    <br /> -->
    <!-- {{ items[0]!.verses?.reduce((total,v)=>total+v.occurrences,0) }}
    {{ items[0]!.verses?.reduce((total,v)=>total+v.occurrences,0)!/searchStore.totalCounts[items[0]!.title]! }} -->
    <!-- <span v-if="items.length">{{ total/searchStore.totalCounts[items[0]!.title]! }}</span> -->

    <svg
      :viewBox="`0 0 ${size} ${size}`"
      :height="size"
      :width="size"
      ref="svgRef">
      <!-- Empty state -->
      <defs>
        <filter
          id="inner-glow"
          x="-20%"
          y="-20%"
          width="140%"
          height="140%">
          <!-- 1. Blur the original shape's alpha -->
          <feGaussianBlur
            in="SourceAlpha"
            stdDeviation="8"
            result="blur" />

          <!-- 2. Subtract the blur FROM the original alpha (k2="1" k3="-1") -->
          <feComposite
            in="SourceAlpha"
            in2="blur"
            operator="arithmetic"
            k2="1"
            k3="-1"
            result="innerMask" />

          <!-- 3. Color the inner mask -->
          <feFlood
            flood-color="black"
            flood-opacity="1"
            result="glowColor" />
          <feComposite
            in="glowColor"
            in2="innerMask"
            operator="in"
            result="innerGlow" />

          <!-- 4. Layer the inner glow on top of the circle -->
          <feComposite
            in="innerGlow"
            in2="SourceGraphic"
            operator="over" />
        </filter>
      </defs>
      <circle
        v-if="isEmpty"
        :cx="radius"
        :cy="radius"
        :r="radius"
        fill="#f3f4f6"
        filter="url(#inner-glow)" />
      <template
        v-else
        v-for="(slice, index) in slices"
        :key="index">
        <circle
          v-if="slice.fullCircle"
          :cx="radius"
          :cy="radius"
          :r="radius"
          :fill="slice.color"
          :fill-opacity="getOpacity(index)"
          @pointerenter="showTooltip($event, slice)"
          @pointerleave="hideTooltip" />
        <path
          v-else
          class="slice"
          :d="slice.path"
          :fill="slice.color"
          :fill-opacity="getOpacity(index)"
          @pointerenter="showTooltip($event, slice)"
          @pointerleave="hideTooltip"
          @click="togglePin($event, slice)" />
      </template>
    </svg>
    <!-- pinned: clickable -->
    <el-tooltip
      :visible="pinned"
      :trigger="[]"
      :virtual-ref="pinnedRef"
      popper-class="pie-tooltip"
      persistent
      virtual-triggering
      placement="bottom">
      <template #content>
        <b>{{ pinnedContent?.title }}</b>
        <br />
        <scripture-ref
          v-for="verse in pinnedContent?.verses"
          :key="verse"
          :verse="verse"
          :breaker="true" />
      </template>
    </el-tooltip>

    <!-- hover: preview only -->
    <el-tooltip
      :visible="hovered"
      :trigger="[]"
      :virtual-ref="hoverRef"
      popper-class="pie-preview"
      virtual-triggering
      placement="top">
      <template #content>
        <b>{{ hoverContent?.title }}</b>
        <br />
        <scripture-ref
          v-for="verse in hoverContent?.verses"
          :key="verse"
          :verse="verse"
          :breaker="true" />
      </template>
    </el-tooltip>
  </el-col>
</template>
<style lang="scss" scoped>
.col-shrink {
  flex: 0 0 auto;
  width: auto;
  max-width: none;
}

.col-grow {
  flex: 1 1 0%;
  width: auto;
  max-width: none;
}
.slice {
  cursor: pointer;
}
</style>
