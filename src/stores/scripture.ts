import { defineStore } from "pinia";

import type { BomBook, KjvBook, ScriptureData } from "@/interfaces";
import rawBom from "../bom.json" with { type: "json" };
import rawKjv from "../kjv.json" with { type: "json" };

export const useScriptureStore = defineStore("scripture", () => {
  type Scripture<TBooks extends string> = {
    [K in TBooks]: ScriptureData<K>;
  };
  type Bom = Scripture<BomBook>;
  type Kjv = Scripture<KjvBook>;

  const bom = rawBom as Bom;
  const kjv = rawKjv as Kjv;

  // TODO save KJV
  const saveJSON = async () => {
    if ("showSaveFilePicker" in window) {
      const handle = await (window as any).showSaveFilePicker({
        suggestedName: "bom.json",
        types: [
          {
            description: "JSON Files",
            accept: {
              "application/json": [".json"],
            },
          },
        ],
      });

      const writable = await handle.createWritable();

      await writable.write(JSON.stringify(bom, null, 2));

      await writable.close();
    } else {
      const blob = new Blob([JSON.stringify(bom, null, 2)], {
        type: "application/json",
      });

      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "bom.json";
      a.click();

      URL.revokeObjectURL(url);
    }
  };

  return {
    scripture: {...bom, ...kjv},
    saveJSON,
  };
});
