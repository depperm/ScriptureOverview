<script setup lang="ts">
import { onMounted, ref, computed, onUnmounted, watch, nextTick } from "vue";
import { useSearchStore } from "./stores/search";
import { useScriptureStore } from "./stores/scripture";
import { useUtilsStore } from "./stores/util";
import BookOverview from "./components/BookOverview.vue";
import ScriptureViewer from "./components/ScriptureViewer.vue";
import { bomBookNames, kjvBookNames } from "./constant.ts";
import { type BomBook, type KjvBook } from "./interfaces.ts";
import { emitter } from "./eventBus.ts";
import ScriptureRef from "./components/ScriptureRef.vue";
import TgLink from "./components/TgLink.vue";
import type { InputInstance } from "element-plus";

const searchStore = useSearchStore();
const scriptureStore = useScriptureStore();
const utilStore = useUtilsStore();

const menuRef = ref();

watch(
  () => utilStore.selection,
  async (selection) => {
    await nextTick();
    const bomIdx = bomBookNames.indexOf(selection.book as BomBook);

    const bookIndex =
      bomIdx >= 0
        ? String(bomIdx + 1)
        : String(
            bomBookNames.length +
              kjvBookNames.indexOf(selection.book as KjvBook) +
              1,
          );

    menuRef.value?.open(String(bookIndex));
  },
  { deep: true, immediate: true },
);

const chapterContent = ref<string[]>([]);
const scriptOrder = ref<keyof typeof bomOrderMap>("normal");
const primaryActiveTab = ref("search");
const inputValue = ref("");
const inputVisible = ref(false);
const InputRef = ref<InputInstance>();
const settings = ref();

const orderOptions = [
  {
    value: "normal",
    label: "Normal (Print)",
  },
  {
    value: "translated",
    label: "Translated",
  },
  {
    value: "chronological",
    label: "Chronological",
  },
];

const bomOrderMap = {
  normal: [...bomBookNames],
  translated: [...bomBookNames.slice(7), ...bomBookNames.slice(0, 7)],
  chronological: [
    bomBookNames[13]!, // Ether
    ...bomBookNames.slice(0, 13),
    bomBookNames[14]!, // Moroni
  ],
} satisfies Record<string, BomBook[]>;
const kjvOrderMap = {
  normal: [...kjvBookNames],
  translated: [...kjvBookNames],
  chronological: [
    kjvBookNames[0],
    kjvBookNames[17],
    kjvBookNames.slice(1, 10),
    kjvBookNames[12],
    kjvBookNames[18],
    kjvBookNames[21],
    kjvBookNames.slice(19, 21),
    kjvBookNames[10],
    kjvBookNames[13],
    kjvBookNames[30],
    kjvBookNames[28],
    kjvBookNames[31],
    kjvBookNames[29],
    kjvBookNames[27],
    kjvBookNames[22],
    kjvBookNames[32],
    kjvBookNames[11],
    kjvBookNames[33],
    kjvBookNames[35],
    kjvBookNames[34],
    kjvBookNames.slice(23, 25),
    kjvBookNames[26],
    kjvBookNames[25],
    kjvBookNames[16],
    kjvBookNames[14],
    kjvBookNames.slice(36, 38),
    kjvBookNames[15],
    kjvBookNames[38],
    // New Testament
    kjvBookNames[58],
    kjvBookNames.slice(51, 53),
    kjvBookNames[47],
    kjvBookNames.slice(45, 47),
    kjvBookNames[44],
    kjvBookNames.slice(49, 51),
    kjvBookNames[56],
    kjvBookNames[48],
    kjvBookNames[41],
    kjvBookNames[43],
    kjvBookNames[53],
    kjvBookNames[55],
    kjvBookNames[54],
    kjvBookNames[40],
    kjvBookNames[39],
    kjvBookNames[57],
    kjvBookNames.slice(59, 61),
    kjvBookNames.slice(64),
    kjvBookNames[42],
    kjvBookNames.slice(61, 64),
  ].flat(),
};

/**
 * D&C is a 'book', and the chapters are out of order, if I want to do chronology I'll have to modify the code to change chapter order
 * normal: [...dcSections],
 * chronological: [
 *   dcSections.slice(1,19),
 *   dcSections[73],
 *   dcSections.slice(19,66),
 *   dcSections[0],
 *   dcSections.slice(66,70),
 *   dcSections[132],
 *   dcSections.slice(70,73),
 *   dcSections.slice(74,77),
 *   dcSections.slice(78,81),
 *   dcSections[77],
 *   dcSections.slice(81,83),
 *   dcSections[98],
 *   dcSections.slice(83,93),
 *   dcSections.slice(94,96),
 *   dcSections[93],
 *   dcSections.slice(96,98),
 *   dcSections.slice(99,107),
 *   dcSections[133],
 *   dcSections[107],
 *   dcSections[136],
 *   dcSections.slice(108,132),
 *   dcSections.slice(108,132),
 *   dcSections.slice(134)
 * ]
 *
 */

onMounted(() => {
  loadTheme();
  loadChapter(bomBookNames[0]!, 0);
  // console.log(scriptureStore.scripture);

  emitter.on("readVerse", () => {
    primaryActiveTab.value = "read";
    scrollToTop();
  });
});
const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: "smooth",
  });
};
const loadTheme = () => {
  // Adds the class to the <html> tag
  if (utilStore.darkTheme) {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
};
onUnmounted(() => {
  emitter.off("readVerse", () => {});
});

const showInput = () => {
  inputVisible.value = true;
  nextTick(() => {
    InputRef.value!.input!.focus();
  });
};
const loadChapter = (
  book: BomBook | KjvBook,
  chapterIndex: number,
  verses = [-1],
) => {
  // console.log(book, chapterIndex);
  utilStore.selection = { book, chapter: chapterIndex, verses };
  chapterContent.value =
    scriptureStore.scripture[book].content[chapterIndex] ?? ([] as string[]);
};
const removeTag = (tag: string) => {
  const { book, chapter, verses } = utilStore.selection;
  const verseIndex = verses[0]!;
  const tags =
    scriptureStore.scripture[book].tags[chapter]![verseIndex] ??
    ([] as string[]);
  const tagIndex = tags.indexOf(tag);
  if (tagIndex > -1) {
    tags.splice(tagIndex, 1);
  }
  scriptureStore.scripture[book].tags[chapter]![verseIndex] = tags;
  scriptureStore.saveJSON();
};
const addTag = () => {
  const { book, chapter, verses } = utilStore.selection;
  const verseIndex = verses[0]!;
  const tags =
    scriptureStore.scripture[book].tags[chapter]![verseIndex] ??
    ([] as string[]);
  if (!tags.includes(inputValue.value)) {
    tags.push(inputValue.value);
  }
  scriptureStore.scripture[book].tags[chapter]![verseIndex] = tags;

  inputValue.value = "";
  inputVisible.value = false;

  scriptureStore.saveJSON();
};

const bomBooks = computed(() => {
  return bomOrderMap[scriptOrder.value] as BomBook[];
});
const kjvBooks = computed(() => {
  return kjvOrderMap[scriptOrder.value] as KjvBook[];
});
const scriptureBooks = computed(() => {
  return [...bomBooks.value, ...kjvBooks.value];
});
const activeChapter = computed(
  () => `${utilStore.selection.book}-${utilStore.selection.chapter}`,
);
</script>

<template>
  <el-page-header
    icon=""
    class="no-back-header">
    <template #content>
      <h1 class="ml-2">Scripture Overview</h1>
    </template>
    <template #extra>
      Theme
      <el-switch
        v-model="utilStore.darkTheme"
        class="mr-4"
        @change="loadTheme"
        active-action-icon="Moon"
        inactive-action-icon="Sunny" />
    </template>
  </el-page-header>
  <el-container>
    <el-tabs
      tab-position="right"
      class="w-100"
      v-model="primaryActiveTab">
      <el-tab-pane
        label="Search"
        name="search"
        class="ml-2">
        <el-row :gutter="20">
          <el-col :span="5">
            <el-form-item
              label="Book Order (per Scripture)"
              label-position="top">
              <el-select
                v-model="scriptOrder"
                placeholder="Select"
                style="width: 240px">
                <el-option
                  v-for="item in orderOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value" />
              </el-select>
              <el-tooltip placement="bottom">
                <template #content>
                  The
                  <span
                    style="cursor: pointer; text-decoration: underline"
                    @click="primaryActiveTab = 'info'">
                    Info
                  </span>
                  tab shows sources referenced
                </template>
                <el-icon><InfoFilled /></el-icon>
              </el-tooltip>
            </el-form-item>
          </el-col>
          <el-col :span="14">
            <el-form-item
              label="Search Terms"
              label-position="top">
              <el-input-tag
                v-model="searchStore.input"
                clearable
                @clear="searchStore.input = []"
                tag-effect="dark">
                <template #prefix>
                  <el-tooltip
                    content="Enter a word, phrase, or [tag] and press 'Enter' to add to the search<ul><li>partial words search is supported, ie test will find testimony, testament, etc.</li><li>regex is also supported (single characters will act as normal characters, don't recommend . instead [^ ] is preferred)</li><li>searches are scoped to verses</li></ul>"
                    placement="bottom"
                    raw-content>
                    <el-icon><InfoFilled /></el-icon>
                  </el-tooltip>
                </template>
              </el-input-tag>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col
            :span="19"
            v-if="searchStore.searching">
            <el-progress
              :percentage="100"
              status="warning"
              :indeterminate="true"
              :duration="1" />
          </el-col>
          <el-col
            :span="19"
            v-else>
            <el-scrollbar height="80vh">
              <book-overview
                v-for="book in bomBooks"
                scriptureBook="bookOfMormon"
                :key="book"
                :book="scriptureStore.scripture[book]!"></book-overview>
              <book-overview
                v-for="book in kjvBooks"
                scripture-book="kingJamesVersion"
                :key="book"
                :book="scriptureStore.scripture[book]!"></book-overview>
            </el-scrollbar>
          </el-col>
          <el-col :span="4">
            <br />
            <div
              class="sticky-box"
              style="height: 80vh; overflow-y: auto">
              <el-collapse v-model="settings">
                <el-collapse-item
                  title="Chart Options"
                  name="1">
                  <el-form-item
                    label="Color Palette"
                    label-position="top">
                    <el-select
                      v-model="utilStore.chosenTheme"
                      placeholder="Theme"
                      style="width: 240px">
                      <el-option
                        v-for="item in Object.keys(utilStore.colorThemes)"
                        :key="item"
                        :label="item"
                        :value="item" />
                    </el-select>
                  </el-form-item>

                  <div
                    v-for="(_, coloridx) in utilStore.colorThemes[
                      utilStore.chosenTheme
                    ]">
                    <el-color-picker
                      v-model="
                        utilStore.colorThemes[utilStore.chosenTheme][coloridx]
                      " />{{
                      searchStore.input[coloridx]
                        ? `${searchStore.input[coloridx]} (${searchStore.totalCounts[searchStore.input[coloridx]?.toLowerCase()]})`
                        : "-"
                    }}
                  </div>
                  <el-switch v-model="utilStore.opacity" /> Opacity (based on
                  total occurences)

                  <el-form-item
                    label="Graph Size"
                    label-position="top">
                    <el-input-number
                      name="graph size"
                      controls-position="right"
                      v-model="searchStore.graphSize"
                      :min="10"
                      :max="100" />
                  </el-form-item>
                  <el-form-item
                    label="Graph Spacing"
                    label-position="top">
                    <el-input-number
                      name="graph spacing"
                      controls-position="right"
                      v-model="searchStore.graphSpacing"
                      :min="0"
                      :max="100" />
                  </el-form-item>
                </el-collapse-item>
                <el-collapse-item
                  title="Search Options"
                  name="2">
                  <br />
                  <el-switch v-model="utilStore.caseSensitive" /> Case Sensitive
                  <br />
                  <el-switch v-model="searchStore.useRegex" /> Use Regex &
                  partial word search
                  <br />
                  Surrounding Word Context:
                  <el-row>
                    <el-col :span="10">Pre-text</el-col>
                    <el-col :span="14">
                      <el-input-number
                        v-model="searchStore.pretext"
                        :min="0"
                        :max="10"
                        controls-position="right" />
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-col :span="10">Post-text</el-col>
                    <el-col :span="14">
                      <el-input-number
                        v-model="searchStore.posttext"
                        :min="0"
                        :max="10"
                        controls-position="right" />
                    </el-col>
                  </el-row>
                </el-collapse-item>
              </el-collapse>
            </div>
          </el-col>
        </el-row>
      </el-tab-pane>
      <el-tab-pane
        label="Read"
        name="read">
        <!-- {{ selection }} -->
        <el-row :gutter="8">
          <el-col :span="3">
            <el-scrollbar height="100vh">
              <el-menu
                :default-active="activeChapter"
                ref="menuRef">
                <el-sub-menu
                  v-for="(book, index) in scriptureBooks"
                  :key="book"
                  :index="String(index + 1)">
                  <template #title>{{ book }}</template>
                  <el-menu-item
                    v-for="(_, cidx) in scriptureStore.scripture[book].content"
                    :key="cidx"
                    :index="`${book}-${cidx}`"
                    @click="loadChapter(book, cidx)">
                    Chapter {{ cidx + 1 }}
                  </el-menu-item>
                </el-sub-menu>
              </el-menu>
            </el-scrollbar>
          </el-col>
          <el-col
            :span="15"
            v-if="utilStore.selection.chapter >= 0">
            <!-- {{ chapterContent }} -->
            <el-scrollbar height="100vh">
              <scripture-viewer
                v-for="(_, verse) in scriptureStore.scripture[
                  utilStore.selection.book as BomBook
                ].content[utilStore.selection.chapter]"
                :key="verse"
                :book="utilStore.selection.book"
                :chapter="utilStore.selection.chapter"
                :active="utilStore.selection.verses.includes(verse)"
                :verse="verse"
                :detailed="true"></scripture-viewer>
            </el-scrollbar>
          </el-col>
          <el-col
            :span="5"
            v-if="
              utilStore.selection.verses.length &&
              utilStore.selection.verses[0]! >= 0
            ">
            <div class="sticky-box">
              {{ utilStore.selection.book }}
              {{ utilStore.selection.chapter + 1 }}:{{
                utilStore.selection.verses[0]! + 1
              }}
              <h4>Footnotes:</h4>
              <ol>
                <li
                  type="a"
                  v-for="foot in scriptureStore.scripture[
                    utilStore.selection.book
                  ]!.footnotes[utilStore.selection.chapter]![
                    utilStore.selection.verses[0]!
                  ]">
                  <scripture-ref
                    v-for="script in foot.scriptures"
                    :key="script"
                    :verse="script"
                    :breaker="false" />
                  <br v-if="foot.scriptures.length" />
                  <template v-if="foot.tg.length">
                    TG <tg-link :tg-links="foot.tg"></tg-link>
                  </template>
                </li>
              </ol>
              <h4>Tags:</h4>
              <el-tag
                v-for="tag in scriptureStore.scripture[
                  utilStore.selection.book
                ]!.tags[utilStore.selection.chapter]![
                  utilStore.selection.verses[0]!
                ]"
                :key="tag"
                type="primary"
                class="mr-1"
                @close="removeTag(tag)"
                closable>
                {{ tag }}
              </el-tag>
              <el-input
                v-if="inputVisible"
                ref="InputRef"
                v-model="inputValue"
                class="w-20"
                size="small"
                @keyup.enter="addTag"
                @blur="addTag" />
              <el-button
                v-else
                class="button-new-tag"
                size="small"
                @click="showInput">
                + New Tag
              </el-button>
              <h4>Notes:</h4>
            </div>
          </el-col>
        </el-row>
      </el-tab-pane>
      <el-tab-pane
        label="Info"
        name="info">
        <el-container>
          <el-header><h2>Sources</h2></el-header>
          <el-main>
            <ul>
              <li
                ><a
                  href="https://www.gutenberg.org/ebooks/17"
                  target="_"
                  >Book of Mormon</a
                >
                <ul>
                  <li
                    >Referenced:
                    <a
                      href="https://www.churchofjesuschrist.org/bc/content/shared/content/english/pdf/scriptures/approved-adjustments_eng.pdf"
                      target="_"
                      >Summary of Approved Adjustments for the 2013 Edition of
                      the Scriptures</a
                    >
                    (probably missed some)</li
                  >
                  <li
                    ><a
                      href="https://scripturecentral.org/knowhy/how-does-the-mosiah-first-translation-sequence-strengthen-faith"
                      target="_"
                      >How Does the Mosiah First Translation Sequence Strengthen
                      Faith</a
                    ></li
                  >
                </ul>
              </li>
              <li
                ><a
                  href="https://archive.org/details/TheHolyBiblekjv1611Wapocrypha/page/n17/mode/2up"
                  target="_"
                  >Bible (KJV)</a
                >
                <ul>
                  <li
                    >Reference 1:
                    <a
                      href="https://www.biblegateway.com/learn/bible-101/about-the-bible/when-was-the-bible-written/"
                      target="_"
                      >When Was Each Book of the Bible Written?</a
                    >
                  </li>
                  <li
                    >Reference 2:
                    <a
                      href="https://wednesdayintheword.com/oldtestamentchronology/"
                      target="_"
                      >Old Testament Books in Chronological Order</a
                    ></li
                  >
                  <li
                    >Reference 3:
                    <a
                      href="https://biblestudy.org.nz/chronological-order-of-new-testament/"
                      target="_"
                      >Chronological Order of New Testament</a
                    ></li
                  >
                </ul>
              </li>
              <li
                ><a
                  href=""
                  target="_"
                  >Doctrine and Covenants</a
                ></li
              >
              <li
                ><a
                  href=""
                  target="_"
                  >Pearl of Great Price</a
                ></li
              >
            </ul>
          </el-main>
        </el-container>
      </el-tab-pane>
    </el-tabs>
  </el-container>
</template>

<style scoped>
.sticky-box {
  position: fixed;
  top: 5rem;
  padding: 1rem;
  width: 16%;
}
.extra-top {
  top: 10rem !important;
}
.no-back-header :deep(.el-page-header__back),
.no-back-header :deep(.el-divider--vertical) {
  display: none;
}
.w-100 {
  width: 100%;
}
.scripture-book:nth-child(even) {
  background: rgba(128, 128, 128, 0.2);
}
/* header {
  line-height: 1.5;
}

.logo {
  display: block;
  margin: 0 auto 2rem;
}

@media (min-width: 1024px) {
  header {
    display: flex;
    place-items: center;
    padding-right: calc(var(--section-gap) / 2);
  }

  .logo {
    margin: 0 2rem 0 0;
  }

  header .wrapper {
    display: flex;
    place-items: flex-start;
    flex-wrap: wrap;
  }
} */
</style>
