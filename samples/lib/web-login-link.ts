import { magicSessionTokens } from "./email-auth.ts";

// Web only. The site sits behind the ChatGPT Sites sign-in page, which drops the
// login fragment when the mail link opens in a browser that is not signed in there.
// Pasting the unopened link signs in the browser the person is already using.
export type PastedLogin =
  | { kind: "verify"; token_hash: string; type: "magiclink" | "signup" | "email" }
  | { kind: "tokens"; access_token: string; refresh_token: string };

const invalid = "로그인 메일의 링크 주소가 아닙니다. 메일에서 링크 주소를 복사해 그대로 붙여넣어 주세요.";

export function parseLoginLink(text: string, projectUrl: string, siteOrigin: string): PastedLogin {
  let url: URL;
  try {
    url = new URL(text.trim());
    // Gmail on the web can copy its own redirect wrapper around the real link.
    if (url.hostname === "www.google.com" && url.pathname === "/url")
      url = new URL(url.searchParams.get("q") || "");
  } catch {
    throw new Error(invalid);
  }
  if (url.origin === new URL(projectUrl).origin && url.pathname === "/auth/v1/verify") {
    const token_hash = url.searchParams.get("token_hash") || url.searchParams.get("token") || "",
      type = url.searchParams.get("type") || "";
    if (!/^[A-Za-z0-9_-]{6,256}$/.test(token_hash) || token_hash.startsWith("pkce_") ||
        (type !== "magiclink" && type !== "signup" && type !== "email"))
      throw new Error(invalid);
    return { kind: "verify", token_hash, type };
  }
  if (url.origin === siteOrigin && url.pathname.startsWith("/settings")) {
    const tokens = magicSessionTokens(url.hash, projectUrl);
    if (tokens) return { kind: "tokens", ...tokens };
  }
  throw new Error(invalid);
}
