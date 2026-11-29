import { describe, expect, it, vi } from "vitest"

const deleted: string[] = []
vi.mock("~grmcore/server/storage/storage.server", () => ({
  keyFromPublicUrl: (url: string) =>
    url.startsWith("https://files.acme.com/")
      ? url.slice("https://files.acme.com/".length)
      : null,
  deleteObject: vi.fn(async (key: string) => {
    if (key.includes("broken")) throw new Error("bucket says no")
    deleted.push(key)
  }),
}))

const { deleteSpaceFiles } =
  await import("~/modules/uploads/server/index.server")

describe("deleteSpaceFiles", () => {
  it("deletes only this space's own uploads, and never throws", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    await deleteSpaceFiles("s1", [
      "https://files.acme.com/spaces/s1/image/2026-11/a.png",
      "https://files.acme.com/spaces/s2/image/2026-11/theirs.png",
      "https://elsewhere.com/spaces/s1/image/x.png",
      "https://files.acme.com/spaces/s1/image/broken.png",
      "",
    ])
    expect(deleted).toEqual(["spaces/s1/image/2026-11/a.png"])
  })

  it("never reaches another space's file through dot segments", async () => {
    deleted.length = 0
    await deleteSpaceFiles("s1", [
      "https://files.acme.com/spaces/s1/../s2/image/2026-11/theirs.png",
      "https://files.acme.com/spaces/s1/./../s2/x.png",
      "https://files.acme.com/spaces/s1/%2e%2e/s2/x.png",
      "https://files.acme.com/spaces/s1/..\\s2/x.png",
      "https://files.acme.com/spaces/s1//image/x.png",
    ])
    expect(deleted).toEqual([])
  })
})
