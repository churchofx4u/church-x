const { test, expect } = require("@playwright/test");
const path = require("path");
const { fixtureState, seedAndGoto, readState, uid } = require("./helpers");

const FIX = path.join(__dirname, "..", "test", "fixtures");

test.describe("Song library", () => {
  test("add a licensed song and put it on Sunday", async ({ page }) => {
    const serviceId = uid();
    await seedAndGoto(
      page,
      fixtureState({
        songs: [],
        services: [
          {
            id: serviceId,
            name: "Test Sunday",
            date: "2026-11-09",
            items: []
          }
        ],
        activeId: serviceId
      })
    );

    await page.locator("nav button[data-view='songs']").click();
    await expect(page.getByRole('heading', { name: 'Songs', exact: true })).toBeVisible();

    await page.locator("#lic-title").fill("How Great Is Our God");
    await page.locator("#lic-author").fill("Chris Tomlin");
    await page.locator("#lic-ccli").fill("4348399");
    await page.locator("#lic-copy").fill("© 2004 sixsteps Music");
    await page.locator("#lic-lyrics").fill(
      "The splendor of the King,\nclothed in majesty.\n\nAnd age to age He stands,\nand time is in His hands."
    );
    await page.locator("#save-licensed").click();

    await expect(page.locator(".songs")).toContainText("How Great Is Our God");
    await expect(page.locator(".songs")).toContainText("4348399");

    let state = await readState(page);
    expect(state.songs.some((s) => s.title === "How Great Is Our God" && s.ccli === "4348399")).toBeTruthy();
    expect(state.songs.find((s) => s.title === "How Great Is Our God").verses.length).toBe(2);

    await page.locator("[data-use-song]").first().click();
    await expect(page.getByRole('heading', { name: 'Sunday', exact: true })).toBeVisible();
    await expect(page.locator(".item")).toContainText("How Great Is Our God");

    state = await readState(page);
    expect(state.services[0].items.some((i) => i.title === "How Great Is Our God")).toBeTruthy();
  });

  test("paste lyrics with section labels, preview, then save", async ({ page }) => {
    const serviceId = uid();
    await seedAndGoto(
      page,
      fixtureState({
        songs: [],
        services: [{ id: serviceId, name: "Test Sunday", date: "2026-11-09", items: [] }],
        activeId: serviceId
      })
    );

    await page.locator("nav button[data-view='songs']").click();
    const paste = require("fs").readFileSync(path.join(FIX, "paste-sample.txt"), "utf8");
    await page.locator("#lic-title").fill("Paste Sample Song");
    await page.locator("#lic-ccli").fill("5550001");
    await page.locator("#lic-lyrics").fill(paste);

    await page.locator("#preview-licensed").click();
    await expect(page.locator("#song-preview")).toContainText("Paste Sample Song");
    await expect(page.locator("#song-preview")).toContainText("Verse 1");
    await expect(page.locator("#song-preview")).toContainText("Chorus");
    await expect(page.locator("#song-preview")).toContainText("Line one of the first verse");

    await page.locator("#save-licensed").click();
    await expect(page.locator(".songs")).toContainText("Paste Sample Song");

    const state = await readState(page);
    const song = state.songs.find((s) => s.title === "Paste Sample Song");
    expect(song).toBeTruthy();
    expect(song.ccli).toBe("5550001");
    expect(song.verses.length).toBeGreaterThanOrEqual(3);
  });

  test("import SongSelect .txt file", async ({ page }) => {
    const serviceId = uid();
    await seedAndGoto(
      page,
      fixtureState({
        songs: [],
        services: [{ id: serviceId, name: "Test Sunday", date: "2026-11-09", items: [] }],
        activeId: serviceId
      })
    );

    await page.locator("nav button[data-view='songs']").click();
    await page.locator("#import-songs").setInputFiles(path.join(FIX, "songselect-sample.txt"));

    await expect(page.locator(".songs")).toContainText("River of Mercy", { timeout: 5000 });
    await expect(page.locator("#song-import-note")).toContainText(/Import finished: 1 added/);

    const state = await readState(page);
    const song = state.songs.find((s) => s.title === "River of Mercy");
    expect(song).toBeTruthy();
    expect(song.ccli).toBe("900001");
    expect(song.author).toMatch(/Ada Example/);
    expect(song.verses.length).toBeGreaterThanOrEqual(2);
  });

  test("import ChordPro .cho file", async ({ page }) => {
    const serviceId = uid();
    await seedAndGoto(
      page,
      fixtureState({
        songs: [],
        services: [{ id: serviceId, name: "Test Sunday", date: "2026-11-09", items: [] }],
        activeId: serviceId
      })
    );

    await page.locator("nav button[data-view='songs']").click();
    await page.locator("#import-songs").setInputFiles(path.join(FIX, "chordpro-sample.cho"));

    await expect(page.locator(".songs")).toContainText("Morning Light", { timeout: 5000 });

    const state = await readState(page);
    const song = state.songs.find((s) => s.title === "Morning Light");
    expect(song).toBeTruthy();
    expect(song.ccli).toBe("900002");
    expect(song.author).toMatch(/Sam Example/);
    const joined = song.verses
      .map((v) => (typeof v === "string" ? v : v.body || ""))
      .join("\n");
    expect(joined).toMatch(/Wake to the morning/);
    expect(joined).not.toMatch(/\[[A-G]/);
  });

  test("shows Paste from SongSelect in 30 seconds guide and CCLI compliance note", async ({ page }) => {
    await seedAndGoto(page, fixtureState());
    await page.locator("nav button[data-view='songs']").click();
    const guide = page.locator("#songselect-guide");
    await expect(guide).toBeVisible();
    await expect(guide).toContainText("Paste from SongSelect in 30 seconds");
    await expect(guide).toContainText(/CCLI compliance note/i);
  });

  test("edit a saved song", async ({ page }) => {
    const serviceId = uid();
    await seedAndGoto(
      page,
      fixtureState({
        songs: [
          {
            id: "song-edit-1",
            title: "Original Grace",
            author: "Old Author",
            ccli: "111222",
            copyright: "© 2020 Old Pub",
            pd: false,
            verses: [
              { label: "Verse 1", body: "First line here" },
              { label: "Chorus", body: "Chorus line here" }
            ]
          }
        ],
        services: [{ id: serviceId, name: "Test Sunday", date: "2026-11-09", items: [] }],
        activeId: serviceId
      })
    );

    await page.locator("nav button[data-view='songs']").click();
    await page.locator('[data-edit-song="song-edit-1"]').click();

    await expect(page.locator("#lic-title")).toHaveValue("Original Grace");
    await expect(page.locator("#lic-ccli")).toHaveValue("111222");
    await expect(page.locator("#save-licensed")).toHaveText("Save changes");

    await page.locator("#lic-title").fill("Updated Grace");
    await page.locator("#lic-ccli").fill("999888");
    await page.locator("#lic-lyrics").fill("Verse 1\nRevised verse line\n\nChorus\nRevised chorus line");
    await page.locator("#save-licensed").click();

    await expect(page.locator("#saved-songs-list")).toContainText("Updated Grace");
    await expect(page.locator("#saved-songs-list")).toContainText("999888");
    await expect(page.locator("#saved-songs-list")).not.toContainText("Original Grace");

    const state = await readState(page);
    expect(state.songs.length).toBe(1);
    expect(state.songs[0].id).toBe("song-edit-1");
    expect(state.songs[0].title).toBe("Updated Grace");
    expect(state.songs[0].ccli).toBe("999888");
  });

  test("search saved songs", async ({ page }) => {
    const serviceId = uid();
    await seedAndGoto(
      page,
      fixtureState({
        songs: [
          { id: "s1", title: "Cornerstone", author: "Edward Mote", ccli: "6158927", pd: false, verses: [{ label: "Verse 1", body: "My hope is built on nothing less" }] },
          { id: "s2", title: "Way Maker", author: "Sinach", ccli: "7115744", pd: false, verses: [{ label: "Chorus", body: "Miracle worker promise keeper" }] }
        ],
        services: [{ id: serviceId, name: "Test Sunday", date: "2026-11-09", items: [] }],
        activeId: serviceId
      })
    );

    await page.locator("nav button[data-view='songs']").click();
    const search = page.locator("#song-search");
    await expect(search).toBeVisible();

    // Filter by title
    await search.fill("Way");
    await expect(page.locator("#saved-songs-list")).toContainText("Way Maker");
    await expect(page.locator("#saved-songs-list")).not.toContainText("Cornerstone");

    // Filter by CCLI number
    await search.fill("6158927");
    await expect(page.locator("#saved-songs-list")).toContainText("Cornerstone");
    await expect(page.locator("#saved-songs-list")).not.toContainText("Way Maker");

    // Filter by lyrics
    await search.fill("Miracle worker");
    await expect(page.locator("#saved-songs-list")).toContainText("Way Maker");

    // No match
    await search.fill("zzzz-no-match");
    await expect(page.locator("#saved-songs-list")).toContainText("No saved songs match your search.");

    // Clear restores all
    await search.fill("");
    await expect(page.locator("#saved-songs-list")).toContainText("Cornerstone");
    await expect(page.locator("#saved-songs-list")).toContainText("Way Maker");
  });

  test("delete a saved song with styled in-app confirmation", async ({ page }) => {
    const serviceId = uid();
    let nativeConfirmCalled = false;
    page.on("dialog", () => { nativeConfirmCalled = true; });
    await seedAndGoto(
      page,
      fixtureState({
        songs: [
          { id: "s-del", title: "Song To Delete", author: "Tester", ccli: "123456", pd: false, verses: [{ label: "", body: "Line one" }] },
          { id: "s-keep", title: "Song To Keep", author: "Tester", ccli: "654321", pd: false, verses: [{ label: "", body: "Line two" }] }
        ],
        services: [{ id: serviceId, name: "Test Sunday", date: "2026-11-09", items: [] }],
        activeId: serviceId
      })
    );

    await page.locator("nav button[data-view='songs']").click();
    await page.locator('[data-delete-song="s-del"]').click();

    // Styled in-app dialog appears (no native confirm)
    await expect(page.locator("#ask-dialog")).toBeVisible();
    await expect(page.locator("#ask-dialog")).toContainText("Delete this song?");
    await expect(page.locator("#ask-dialog")).toContainText("Song To Delete");

    // Cancel keeps the song
    await page.locator("#ask-no").click();
    await expect(page.locator("#ask-dialog")).toHaveCount(0);
    await expect(page.locator("#saved-songs-list")).toContainText("Song To Delete");

    // Confirm deletes the song
    await page.locator('[data-delete-song="s-del"]').click();
    await page.locator("#ask-yes").click();
    await expect(page.locator("#ask-dialog")).toHaveCount(0);
    await expect(page.locator("#saved-songs-list")).not.toContainText("Song To Delete");
    await expect(page.locator("#saved-songs-list")).toContainText("Song To Keep");

    expect(nativeConfirmCalled).toBe(false);
    const state = await readState(page);
    expect(state.songs.map((s) => s.id)).toEqual(["s-keep"]);
  });
});
