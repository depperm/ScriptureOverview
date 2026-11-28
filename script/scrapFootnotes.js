/**
 * Footnotes are copyrighted
 * 
 * If you want to add them, run this script in the console for each chapter, copy the object, and paste in the correct spot in the bom.json
 *
 */

// TODO this probably needs flushing out
const scriptMap = {
  "Prov.": "Proverbs",
  "Morm.": "Mormon",
  "1 Ne.": "1 Nephi",
  "2 Ne.": "2 Nephi",
  "3 Ne.": "3 Nephi",
  "4 Ne.": "4 Nephi",
  "1 Kgs.": "1 Kings",
  "2 Kgs.": "2 Kings",
  "Jer.": "Jeremiah",
  "1 Chr.": "1 Chronicles",
  "2 Chr.": "2 Chronicles",
  "Hel.": "Helaman",
  "Ex.": "Exodus",
  "Isa.": "Isaiah",
  "Dan.": "Daniel",
  "Ezek.": "Ezekiel",
  "1 Sam.": "1 Samuel",
  "2 Sam.": "2 Samuel",
  "Rev.": "Revelation",
  "Gen.": "Genesis",
  "": "",
};

let verses = Array.from(
  document.querySelectorAll(".body-block span.verse-number"),
);
let numberOfVerses = parseInt(verses.at(-1).innerText.replace(" ", ""));
const alphabet = "abcdefghijklmnopqrstuvwxyz";

let footnotes = [];
for (let i = 1; i <= numberOfVerses; i++) {
  footnotes.push([]);
  let onlyTG = false;
  for (let l = 0; l < 26; l++) {
    onlyTG = false;
    let word = document.querySelector(
      `[data-scroll-id="note${i}_${alphabet[l]}"]`,
    );
    if (!word) break;
    word = word.innerText;
    let notes = Array.from(
      document.querySelectorAll(`li#note${i}_${alphabet[l]} a.scripture-ref`),
    );
    let tg = [];
    let script = [];
    notes.forEach((footnote) => {
      if (onlyTG || footnote.innerText.startsWith("TG")) {
        if (!onlyTG) {
          tg.push(footnote.innerText.slice(3));
        } else {
          tg.push(footnote.innerText);
        }
        onlyTG = true;
      } else {
        const book = footnote.innerText.split(" ");
        script.push(
          footnote.innerText.replace(book[0], scriptMap[book[0]] ?? book[0]),
        );
      }
    });
    let footnote = {
      words: word,
      tg,
      scriptures: script,
    };
    footnotes[footnotes.length - 1].push(footnote);
  }
}
console.log(footnotes);
