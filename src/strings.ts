import stringsData from "./strings.json";

type StringKey = keyof typeof stringsData;
type Language = "fa" | "en";

export function strings(key: StringKey, language: Language): string {
  return stringsData[key][language];
}
