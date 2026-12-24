import { onlineMeaning } from "@/dictionary/lookup";

const entry = (partOfSpeech: string, ...definitions: string[]) =>
  Response.json([
    { meanings: [{ partOfSpeech, definitions: definitions.map((definition) => ({ definition })) }] },
  ]);
const notFound = () => new Response("{}", { status: 404 });

describe("onlineMeaning", () => {
  it("picks the shortest definition", async () => {
    const meaning = await onlineMeaning("quokka", async () =>
      entry("noun", "A small marsupial from Australia", "A small animal"),
    );
    expect(meaning).toMatchObject({
      word: "QUOKKA",
      definition: "A small animal",
      partOfSpeech: "noun",
      source: "online",
    });
  });

  it("tries the plain form of a word that isn't listed", async () => {
    const asked: string[] = [];
    const meaning = await onlineMeaning("quokkas", async (url) => {
      asked.push(String(url).split("/").pop() ?? "");
      return asked.length === 1 ? notFound() : entry("noun", "A small animal");
    });
    expect(asked).toEqual(["quokkas", "quokka"]);
    expect(meaning?.definition).toBe("A small animal");
  });

  it("answers null when no form is listed", async () => {
    expect(await onlineMeaning("zzxy", async () => notFound())).toBeNull();
  });

  it("rejects when the dictionary can't be reached or is having trouble", async () => {
    const offline = () => Promise.reject(new TypeError("Failed to fetch"));
    await expect(onlineMeaning("quokka", offline)).rejects.toThrow("Failed to fetch");
    await expect(onlineMeaning("quokka", async () => new Response("", { status: 503 }))).rejects.toThrow(
      "503",
    );
  });
});
