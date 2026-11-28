<script setup lang="ts">
import { alphabet } from "@/constant";
import type { BomBook, KjvBook } from "@/interfaces";
import { useScriptureStore } from "@/stores/scripture";
import { useUtilsStore } from "@/stores/util";
import { computed } from "vue";

const scriptureStore = useScriptureStore();
const utilStore = useUtilsStore();

interface Props {
  book: BomBook | KjvBook;
  chapter: number;
  verse: number;
  active: boolean;
  detailed: boolean;
}
const props = withDefaults(defineProps<Props>(), {
  detailed: false,
});

const loadNotes = () => {
  utilStore.selection.verses = [props.verse];
};

const hydrateVerse = computed(() => {
  let verseText =
    scriptureStore.scripture[props.book]!.content[props.chapter]![props.verse]!;
  if (props.detailed) {
    let index = 0;
    for (
      let i = 0;
      i <
      (scriptureStore.scripture[props.book]!.footnotes[props.chapter]![
        props.verse
      ]?.length ?? 0);
      i++
    ) {
      const words =
        scriptureStore.scripture[props.book]!.footnotes[props.chapter]![
          props.verse
        ]![i]!.words;
        if(utilStore.selection.verses[0] ===  18){
          console.log(verseText.slice(0, index))
        }
        console.log()
      verseText=verseText.slice(0, index) +
        verseText
          .slice(index)
          .replace(
            words,
            `<a class="footnote"><sup>${alphabet[i]}</sup>${words}</a>`,
          );
      index = verseText.indexOf(words) + words.length + 30;
    }
  }

  return `<span class="verse-number">${props.verse + 1} </span> ${verseText}`;
});
</script>
<template>
  <p
    @click="loadNotes()"
    v-html="hydrateVerse"
    :class="{ 'active-verse': props.active }"></p>
</template>
<style lang="scss">
.footnote {
  text-decoration: underline;
}
.verse-number {
  font-weight: bold;
}
.active-verse {
  border-left: 2px solid aqua;
  padding-left: 4px;
}
</style>
