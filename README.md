# Scripture Overview

This application is intended to be able to view where various words occur within scripture, like a heatmap. Currently only Book of Mormon and KJV shows. Also allows you to search multiple terms, including using regex which allows for more complex searches

## Local Running
Click Releases

![Github Releases](image.png)


Download the release you want

Unzip, and run index.html

### Options
Select Chart Options on the right hand side

![Chart options](image-1.png)
#### Pie Chart Color
Choose from one of the selected Color Palettes to change how the word representation displays. While currently themes are preset, every color can be manually edited by clicking on the color and then selecting the color you want.

#### Pie Chart Opacity/Tranparency
Opacity, toggles transparency based on the total word results. So if you search faith, and it shows up 500 times total, but only 5 in a specific chapter it will be a lot more transparent than normal.

#### Chart Size
If you want to see more of the results, make the charts smaller. If you want to see a better break down make them bigger.

#### Chart Spacing
The space between the charts

## Editing/Modifying Code 
### Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

### Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

### Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

### Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

### Project Setup

```sh
npm install
```

#### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

## TODO

- [x] dark/light/+ theme toggle (top)
- [ ] theme for pie chart colors
  - [x] display theme to results (menu?)
  - [x] have a few themes
  - [ ] option to edit/save themes
  - [ ] option to create themes
- [ ] view scriptures
  - [x] read
  - [x] view footnotes
  - [x] view tag
  - [ ] view notes
  - [x] TG link (if not add, link to official)
  - [ ] bible link (...maybe option for translation)
- [ ] edit scriptures
  - [x] add tag
  - [ ] add notes/highlights
  - [ ] add official footnotes to json
  - [x] save to file
- [x] search shows result word (for regex/partial-in parenthesis next to verse)
- [x] add option for opacity in pie charts, depends on total result count
- [x] build for just running locally
- [] option to hide
  - [x] individual books
  - [ ] parent option to hide entire scriptures (bom/kjv/etc)
- [x] tooltip saying chapter and None for no results
- [ ] fix opacity a bit (maybe per book)
- [x] option to toggle regex search
- [x] context option, +- # words
- [x] show total occurences
- [ ] add more
  - [x] bible
  - [ ] D&C
  - [ ] bom witness, intro, random sections
- BUGS
  - [x] adding footnotes on same word but different word (1 Nephi 1:17 'father')
  - [x] OT charts not showing/searching