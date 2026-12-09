import assert from "node:assert/strict";
import { test } from "node:test";

import {
  hasPermission,
  PERMISSIONS,
} from "./workspace.permissions";

test("Owner can manage billing", () => {
  assert.equal(
    hasPermission(
      "owner",
      PERMISSIONS.BILLING_MANAGE
    ),
    true
  );
});

test("Admin cannot delete workspace", () => {
  assert.equal(
    hasPermission(
      "admin",
      PERMISSIONS.WORKSPACE_DELETE
    ),
    false
  );
});

test("Member can create monitors", () => {
  assert.equal(
    hasPermission(
      "member",
      PERMISSIONS.MONITOR_CREATE
    ),
    true
  );
});

test("Member cannot delete monitors", () => {
  assert.equal(
    hasPermission(
      "member",
      PERMISSIONS.MONITOR_DELETE
    ),
    false
  );
});

test("Viewer cannot create monitors", () => {
  assert.equal(
    hasPermission(
      "viewer",
      PERMISSIONS.MONITOR_CREATE
    ),
    false
  );
});

test("Viewer can read analytics", () => {
  assert.equal(
    hasPermission(
      "viewer",
      PERMISSIONS.ANALYTICS_VIEW
    ),
    true
  );
});