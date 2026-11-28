import { bomBookNames, kjvBookNames } from "./constant.ts";

// state
type Note = {
  start: number;
  end: number;
  content: string[];
  style?: string;
};
type Footnote = {
  // 1 nephi 1:13 has 2 word phrase
  start?: number;
  end?: number;
  words: string;
  tg: string[];
  scriptures: string[];
};
type Link = {
  start: number;
  end: number;
  scriptures: string[];
};
export type ScriptureData<T extends string> = {
  title: T;
  content: string[][];
  tags: string[][][];
  notes: Note[][][];
  footnotes: Footnote[][][];
  link: Link[][][];
};

export type KjvBook = (typeof kjvBookNames)[number];
export type BomBook = (typeof bomBookNames)[number];
export interface IVerseMatch {
  reference: string;
  occurrences: number;
}
export interface IResult {
  title: string; // search term
  value: number; // times result occurs in verse
  total?: number; // total results in scripture
  verses?: IVerseMatch[];
  book: string;
}
