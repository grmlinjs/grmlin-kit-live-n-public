import { AwsClient } from "aws4fetch"
import { afterEach, describe, expect, it, vi } from "vitest"

import {
  isSafeKey,
  keyFromPublicUrl,
  presignUpload,
} from "~grmcore/server/storage/storage.server"

afterEach(() => vi.unstubAllEnvs())

function stubStorage() {
  vi.stubEnv("DATABASE_URL", "postgres://unused")
  vi.stubEnv("BETTER_AUTH_SECRET", "x".repeat(32))
  vi.stubEnv("STORAGE_ENDPOINT", "https://s3.example.com/")
  vi.stubEnv("STORAGE_BUCKET", "files")
  vi.stubEnv("STORAGE_ACCESS_KEY_ID", "AKID")
  vi.stubEnv("STORAGE_SECRET_ACCESS_KEY", "SECRET")
  vi.stubEnv("STORAGE_REGION", "us-east-1")
  vi.stubEnv("STORAGE_PUBLIC_URL", "https://files.example.com/")
}

describe("storage", () => {
  it("signs with AWS's own SigV4 test vector", async () => {
    // docs.aws.amazon.com → "Authenticating Requests: Using Query Parameters"
    const c = new AwsClient({
      accessKeyId: "AKIAIOSFODNN7EXAMPLE",
      secretAccessKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
      service: "s3",
      region: "us-east-1",
    })
    const u = new URL("https://examplebucket.s3.amazonaws.com/test.txt")
    u.searchParams.set("X-Amz-Expires", "86400")
    const s = await c.sign(u.toString(), {
      method: "GET",
      aws: { signQuery: true, datetime: "20130524T000000Z" },
    })
    expect(new URL(s.url).searchParams.get("X-Amz-Signature")).toBe(
      "aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404"
    )
  })

  it("presigns a 5-minute PUT that locks type and size", async () => {
    stubStorage()
    const up = await presignUpload({
      key: "workspaces/w1/image/a.png",
      contentType: "image/png",
      size: 1234,
    })
    const url = new URL(up.uploadUrl)
    expect(url.origin + url.pathname).toBe(
      "https://s3.example.com/files/workspaces/w1/image/a.png"
    )
    expect(url.searchParams.get("X-Amz-Expires")).toBe("300")
    expect(url.searchParams.get("X-Amz-SignedHeaders")).toBe(
      "content-length;content-type;host"
    )
    expect(up.headers).toEqual({ "Content-Type": "image/png" })
    expect(up.url).toBe("https://files.example.com/workspaces/w1/image/a.png")
    expect(keyFromPublicUrl(up.url)).toBe("workspaces/w1/image/a.png")
    expect(keyFromPublicUrl("https://elsewhere.com/a.png")).toBeNull()
  })

  it("refuses keys that could step out of their folder", () => {
    expect(isSafeKey("spaces/s1/image/2026-11/a.png")).toBe(true)
    for (const bad of [
      "spaces/s1/../s2/x.png",
      "spaces/s1/./x.png",
      "spaces/s1//x.png",
      "spaces/s1/%2e%2e/s2/x.png",
      "spaces/s1\\..\\s2",
      "spaces/s1/x.png?y",
      "",
    ])
      expect(isSafeKey(bad), bad).toBe(false)
    stubStorage()
    expect(
      keyFromPublicUrl("https://files.example.com/spaces/s1/../s2/x.png")
    ).toBeNull()
  })
})
