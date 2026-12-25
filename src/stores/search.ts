import { defineStore } from "pinia";
import { computed, nextTick, ref, watch } from "vue";

import { bomBookNames, kjvBookNames } from "../constant.ts";
import type { BomBook, KjvBook } from "@/interfaces.ts";
// import rawBom from "../bom.json" with { type: "json" };
import { useScriptureStore } from "./scripture.ts";
import type { IResult, IVerseMatch } from "@/interfaces.ts";
import { useUtilsStore } from "./util.ts";

export const useSearchStore = defineStore(
  "search",
  () => {
    const utilStore = useUtilsStore();
    const scriptureStore = useScriptureStore();
    const searching = ref(false);
    // settings
    const graphSize = ref<number>(100);
    const graphSpacing = ref<number>(4);
    // state
    const input = ref<string[]>([]);

    const termItems = ref<string[]>([]);
    const tagItems = ref<string[]>([]);

    const termResults = ref<IResult[][]>([]);
    const tagResults = ref<IResult[][]>([]);

    const pretext = ref(0);
    const posttext = ref(0);
    const useRegex = ref(true);

    // const totalCounts =ref<number[]>([])

    const termSearch = (termToFind: string) => {
      const lastIndex = termResults.value.length - 1;
      let sanitizedTerm =
          termToFind.length === 1
            ? termToFind.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
            : termToFind; // Escape special characters for regex
      if (useRegex.value) {
        sanitizedTerm = `([^ ]+ ){0,${pretext.value}}([^ ]*${sanitizedTerm}[^ ]*)( [^ ]+){0,${posttext.value}}`; // for getting word it is a part of (test: testament, testified, etc)
      } else {
        sanitizedTerm = `([^ ]+ ){0,${pretext.value}}(\\b${sanitizedTerm}\\b)( [^ ]+){0,${posttext.value}}`;
      }

      for (let book of bomBookNames) {
        const verses: IVerseMatch[] = [];
        let totalCount = 0;

        scriptureStore.scripture[book]!.content.forEach(
          (chapter, chapterNum) => {
            chapter.forEach((verse, verseNum) => {
              const matches = verse.match(
                new RegExp(
                  sanitizedTerm,
                  `g${utilStore.caseSensitive ? "" : "i"}`,
                ),
              );
              const count = matches?.length ?? 0;

              if (count > 0) {
                totalCount += count;
                const verse: IVerseMatch = {
                  reference: `${book} ${chapterNum + 1}:${verseNum + 1} (${matches!.join(", ")})`,
                  occurrences: count,
                };

                verses.push(verse);
              }
            });
          },
        );
        if (totalCount > 0) {
          termResults.value[lastIndex]!.push({
            title: termToFind,
            value: totalCount,
            verses,
            book,
          });
        }
      }
      for (let book of kjvBookNames) {
        const verses: IVerseMatch[] = [];
        let totalCount = 0;

        scriptureStore.scripture[book]!.content.forEach(
          (chapter, chapterNum) => {
            chapter.forEach((verse, verseNum) => {
              const matches = verse.match(
                new RegExp(
                  sanitizedTerm,
                  `g${utilStore.caseSensitive ? "" : "i"}`,
                ),
              );
              const count = matches?.length ?? 0;

              if (count > 0) {
                totalCount += count;
                const verse: IVerseMatch = {
                  reference: `${book} ${chapterNum + 1}:${verseNum + 1} (${matches!.join(", ")})`,
                  occurrences: count,
                };

                verses.push(verse);
              }
            });
          },
        );
        if (totalCount > 0) {
          termResults.value[lastIndex]!.push({
            title: termToFind,
            value: totalCount,
            verses,
            book,
          });
        }
      }
    };
    const tagSearch = (tagToFind: string) => {
      const lastIndex = tagResults.value.length - 1;
      for (let book of bomBookNames) {
        scriptureStore.scripture[book]!.tags.forEach((chapter, chapterNum) => {
          chapter.forEach((verse, verseNum) => {
            // console.log(`${book} ${chapterNum + 1}:${verseNumber + 1}`);
            const count = verse.includes(tagToFind) ? 1 : 0;
            if (count > 0) {
              // console.log(
              //   "FOUND",
              //   `${book} ${chapterNum + 1}:${verseNumber + 1}`,
              // );
              tagResults.value[lastIndex]!.push({
                title: `[${tagToFind}]`,
                verses: [
                  {
                    reference: `${book} ${chapterNum + 1}:${verseNum + 1}`,
                    occurrences: 1,
                  },
                ],
                value: count,
                book,
              });
            }
          });
        });
      }
      for (let book of kjvBookNames) {
        scriptureStore.scripture[book]!.tags.forEach((chapter, chapterNum) => {
          chapter.forEach((verse, verseNum) => {
            // console.log(`${book} ${chapterNum + 1}:${verseNumber + 1}`);
            const count = verse.includes(tagToFind) ? 1 : 0;
            if (count > 0) {
              // console.log(
              //   "FOUND",
              //   `${book} ${chapterNum + 1}:${verseNumber + 1}`,
              // );
              tagResults.value[lastIndex]!.push({
                title: `[${tagToFind}]`,
                verses: [
                  {
                    reference: `${book} ${chapterNum + 1}:${verseNum + 1}`,
                    occurrences: 1,
                  },
                ],
                value: count,
                book,
              });
            }
          });
        });
      }
    };
    const reSearchSame = async () => {
      const temp = [...input.value];
      input.value = [];
      await nextTick();
      input.value = [...temp];
    };
    watch(useRegex, () => {
      reSearchSame();
    });
    watch(posttext, async () => {
      reSearchSame();
    });
    watch(pretext, async () => {
      reSearchSame();
    });
    watch(
      () => utilStore.caseSensitive,
      async () => {
        reSearchSame();
      },
    );
    const startSearching = async () => {
      searching.value = true;
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => setTimeout(resolve)),
      );
    };

    watch(input, async (newValue, oldValue) => {
      console.log("WATCH", newValue, oldValue);
      try {
        if (newValue.length === 0) {
          // CLEAR search
          termItems.value = [];
          tagItems.value = [];
          termResults.value = [];
          tagResults.value = [];
        } else if (newValue.length === oldValue.length + 1) {
          // ADD to search
          console.log(';;;;', newValue.length, oldValue.length)
          await startSearching();
          let lastItem = input.value[input.value.length - 1]!;
          if (!utilStore.caseSensitive) {
            lastItem = lastItem.toLowerCase();
          }
          if (lastItem.startsWith("[") && lastItem.endsWith("]")) {
            tagItems.value.push(lastItem);
            tagResults.value.push([]);
            tagSearch(lastItem.replaceAll(/^\[|\]$/g, ""));
          } else {
            termItems.value.push(lastItem);
            termResults.value.push([]);
            termSearch(lastItem);
          }
          console.log(tagResults.value);
        } else if (newValue.length > oldValue.length) {
          // PAGE RELOAD WITH MULTIPLE PERSISTED INPUT
          await startSearching();
          for (const item of input.value) {
            let normalized = item;
            if (!utilStore.caseSensitive) {
              normalized = normalized.toLowerCase();
            }

            if (normalized.startsWith("[") && normalized.endsWith("]")) {
              tagItems.value.push(normalized);
              tagResults.value.push([]);
              tagSearch(normalized.replaceAll(/^\[|\]$/g, ""));
            } else {
              termItems.value.push(normalized);
              termResults.value.push([]);
              termSearch(normalized);
            }
          }
        } else if (newValue.length < oldValue.length) {
          // REMOVE from search
          const setB = new Set(newValue);

          const difference = oldValue.filter((item) => !setB.has(item))[0]!; //Array.from(setA.difference(setB))
          console.log("####", difference);
          if (difference) {
            if (difference.startsWith("[") && difference.endsWith("]")) {
              const index = tagItems.value.indexOf(difference);
              tagItems.value.splice(index, 1);
              tagResults.value.splice(index, 1);
            } else {
              const index = termItems.value.indexOf(difference);
              termItems.value.splice(index, 1);
              termResults.value.splice(index, 1);
            }
          } else {
            termItems.value = [];
            termResults.value = [];
            tagItems.value = [];
            tagResults.value = [];
          }
        }
      } finally {
        searching.value = false;
      }
      console.log(termResults.value);
      console.log(tagResults.value);
    });

    const searchResults = computed(() => {
      let result = {} as Record<BomBook | KjvBook, Record<string, IResult>>;
      for (let book of bomBookNames) {
        result[book] = {};
        termResults.value.forEach((terms: IResult[], index) => {
          result[book]![termItems.value[index] as string] = //terms
            terms.reduce(
              (acc, item) => {
                if (item.book !== book) return acc;

                acc.value += item.value;
                acc.verses = acc.verses!.concat(item.verses!);

                return acc;
              },
              {
                title: termItems.value[index]!,
                value: 0,
                verses: [] as IVerseMatch[],
                book,
              } as IResult,
            );
        });
        tagResults.value.forEach((tags: IResult[], index) => {
          result[book]![tagItems.value[index] as string] = tags.reduce(
            (acc, item) => {
              if (item.book !== book) return acc;

              acc.value += item.value;
              acc.verses = acc.verses!.concat(item.verses!);

              return acc;
            },
            {
              title: tagItems.value[index]!,
              value: 0,
              verses: [] as IVerseMatch[],
              book,
            } as IResult,
          );
        });
      }
      for (let book of kjvBookNames) {
        result[book] = {};
        termResults.value.forEach((terms: IResult[], index) => {
          result[book]![termItems.value[index] as string] = //terms
            terms.reduce(
              (acc, item) => {
                if (item.book !== book) return acc;

                acc.value += item.value;
                acc.verses = acc.verses!.concat(item.verses!);

                return acc;
              },
              {
                title: termItems.value[index]!,
                value: 0,
                verses: [] as IVerseMatch[],
                book,
              } as IResult,
            );
        });
        tagResults.value.forEach((tags: IResult[], index) => {
          result[book]![tagItems.value[index] as string] = tags.reduce(
            (acc, item) => {
              if (item.book !== book) return acc;

              acc.value += item.value;
              acc.verses = acc.verses!.concat(item.verses!);

              return acc;
            },
            {
              title: tagItems.value[index]!,
              value: 0,
              verses: [] as IVerseMatch[],
              book,
            } as IResult,
          );
        });
      }
      console.log(result);
      console.log(termResults.value);
      return result;
    });
    const totalCounts = computed(() => {
      const totals = {} as Record<string, number>;
      for (const group of termResults.value) {
        if (!group[0]) continue; 
        totals[group[0]!.title] = group.reduce(
          (sum, book) => sum + book.value,
          0,
        );
      }
      for (const group of tagResults.value) {
        if (!group[0]) continue; 
        totals[group[0]!.title] = group.reduce(
          (sum, book) => sum + book.value,
          0,
        );
      }
      return totals;
    });

    return {
      input,
      searchResults,
      graphSize,
      graphSpacing,
      totalCounts,
      searching,
      pretext,
      posttext,
      useRegex,
    };
  },
  { persist: true },
);
