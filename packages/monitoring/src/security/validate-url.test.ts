
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  validateUrl,
  isPublicIp,
} from "./validate-url";

test("Allow HTTPS public domain", () => {
  const url = validateUrl("https://example.com");

  assert.equal(url.hostname, "example.com");
});

test("Allow HTTP public domain", () => {
  assert.doesNotThrow(() =>
    validateUrl("http://example.com")
  );
});

test("Reject localhost", () => {
  assert.throws(() =>
    validateUrl("http://localhost")
  );
});

test("Reject direct IP addresses", () => {
  assert.throws(() =>
    validateUrl("http://127.0.0.1")
  );
});

test("Reject unsupported protocols", () => {
  assert.throws(() =>
    validateUrl("ftp://example.com")
  );
});

test("Reject nonstandard ports", () => {
  assert.throws(() =>
    validateUrl("https://example.com:8080")
  );
});

test("Reject embedded credentials", () => {
  assert.throws(() =>
    validateUrl("https://user:pass@example.com")
  );
});

test("Reject private IPv4 addresses", () => {
  assert.equal(isPublicIp("192.168.1.1"), false);
  assert.equal(isPublicIp("10.0.0.1"), false);
  assert.equal(isPublicIp("172.16.0.1"), false);
});

test("Reject loopback addresses", () => {
  assert.equal(isPublicIp("127.0.0.1"), false);
});

test("Reject link-local addresses", () => {
  assert.equal(isPublicIp("169.254.1.1"), false);
});

test("Reject IPv6 for current implementation", () => {
  assert.equal(isPublicIp("::1"), false);
});

test("Allow public IPv4 addresses", () => {
  assert.equal(isPublicIp("8.8.8.8"), true);
});
