
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import ipaddr from "ipaddr.js";

export class UnsafeUrlError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnsafeUrlError";
  }
}

export interface ValidatedTarget {
  url: URL;
  address: string;
  family: 4 | 6;
}

export function isPublicIp(address: string): boolean {
  try {
    const ip = ipaddr.process(address);

    // Conservatively allow only public IPv4
    // unicast addresses in this first version.
    return (
      ip.kind() === "ipv4" &&
      ip.range() === "unicast"
    );
  } catch {
    return false;
  }
}

export function validateUrl(rawUrl: string): URL {
  if (
    typeof rawUrl !== "string" ||
    rawUrl.length > 2048
  ) {
    throw new UnsafeUrlError("Invalid URL");
  }

  let url: URL;

  try {
    url = new URL(rawUrl);
  } catch {
    throw new UnsafeUrlError("Invalid URL format");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new UnsafeUrlError(
      "Only HTTP and HTTPS are supported"
    );
  }

  if (url.username || url.password) {
    throw new UnsafeUrlError(
      "URL credentials are not allowed"
    );
  }

  if (url.port) {
    throw new UnsafeUrlError(
      "Only standard HTTP and HTTPS ports are allowed"
    );
  }

  const hostname = url.hostname
    .toLowerCase()
    .replace(/\.$/, "");

  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal")
  ) {
    throw new UnsafeUrlError(
      "Internal hostnames are not allowed"
    );
  }

  // Require a domain name rather than a raw IP.
  if (
    isIP(hostname) ||
    hostname.startsWith("[") ||
    !hostname.includes(".")
  ) {
    throw new UnsafeUrlError(
      "A public domain name is required"
    );
  }

  // Fragments are not transmitted in HTTP requests.
  url.hash = "";

  return url;
}

export async function resolveSafeTarget(
  rawUrl: string
): Promise<ValidatedTarget> {
  const url = validateUrl(rawUrl);

  const addresses = await lookup(url.hostname, {
    all: true,
  });

  if (!addresses.length) {
    throw new UnsafeUrlError(
      "Unable to resolve hostname"
    );
  }

  // Reject any unsafe IPv4 DNS result.
  // IPv6 connections are disabled for this phase.
  const ipv4Addresses = addresses.filter(
    (item) => item.family === 4
  );

  if (!ipv4Addresses.length) {
    throw new UnsafeUrlError(
      "No supported IPv4 address found"
    );
  }

  for (const item of ipv4Addresses) {
    if (!isPublicIp(item.address)) {
      throw new UnsafeUrlError(
        "Hostname resolves to a restricted IP address"
      );
    }
  }

  const selected = ipv4Addresses[0]!;

  return {
    url,
    address: selected.address,
    family: 4,
  };
}
