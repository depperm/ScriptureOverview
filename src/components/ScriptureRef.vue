<script setup lang="ts">
import { useUtilsStore } from "@/stores/util";
import { emitter } from "@/eventBus";
import type { BomBook, KjvBook } from "@/interfaces";
import { bomBookNames, kjvBookNames } from "@/constant";

interface Props {
  verse: string;
  breaker: boolean;
  showPreview?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  showPreview: false,
});

const utilsStore = useUtilsStore();
const clickVerse = () => {
  //   console.log("Clicked verse:", verse);
  const info = props.verse.match(/([\w\s]+) (\d+):(\d+(-\d+)?)/);
  //   console.log(info, bomBookNames);
  if (info && (bomBookNames.includes(info[1]! as BomBook) || kjvBookNames.includes(info[1]! as KjvBook))) {
    const verses = info[3]
      ?.split("-")
      .map(Number)
      .map((v) => v - 1);
    // console.log(verses)
    utilsStore.selection = {
      book: info[1] as BomBook,
      chapter: parseInt(info[2] || "1") - 1,
      verses: verses || [-1],
    };
    emitter.emit("readVerse");
  }  else if (info && !bomBookNames.includes(info[1]! as BomBook) && !kjvBookNames.includes(info[1]! as KjvBook)) {
    console.log("scripture ref not in bom");
  }
};
</script>
<template>
  <span
    @click="clickVerse()"
    class="fake-link"
    >{{ verse }}</span
  >
  <br v-if="breaker" /><template v-else>; </template>
</template>
<style lang="scss" scoped>
.fake-link {
  color: teal;
  text-decoration: underline;
  cursor: pointer;
}
</style>
