// Excerpt: only the two functions web-login-link.ts needs.
type MagicReturn = { pending: boolean; error: string };

export function magicReturnFromUrl(hash: string, search = ""): MagicReturn {
  const p = new URLSearchParams(hash.replace(/^#/, "")),
    q = new URLSearchParams(search.replace(/^\?/, ""));
  if (p.has("error") || p.has("error_code") || q.has("error"))
    return {
      pending: false,
      error:
        "로그인 링크가 만료되었거나 이미 사용됐습니다. 새 로그인 메일을 요청해 주세요.",
    };
  if (q.has("code"))
    return {
      pending: false,
      error:
        "이 앱은 이메일 링크 인증을 사용합니다. 현재 앱에서 새 로그인 메일을 요청해 주세요.",
    };
  const access = p.has("access_token"),
    refresh = p.has("refresh_token");
  if (!access && !refresh) return { pending: false, error: "" };
  if (
    !access ||
    !refresh ||
    !p.get("access_token") ||
    !p.get("refresh_token") ||
    (p.has("type") &&
      !["magiclink", "signup", "email"].includes(p.get("type")!))
  )
    return {
      pending: false,
      error:
        "로그인 링크를 확인할 수 없습니다. 새 로그인 메일을 요청해 주세요.",
    };
  return { pending: true, error: "" }; // Tokens are verified by the SDK.
}
// A second Magic Link can arrive in the already-open settings document.
// The SDK's URL detection runs at initialization, not on every hash change.
export function magicSessionTokens(hash: string, projectUrl: string) {
  const result = magicReturnFromUrl(hash);
  if (result.error) throw new Error(result.error);
  if (!result.pending) return null;
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  const access_token = p.get("access_token")!,
    refresh_token = p.get("refresh_token")!;
  if (
    !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(access_token) ||
    !/^[A-Za-z0-9_-]{6,2048}$/.test(refresh_token)
  )
    throw new Error("로그인 링크를 확인할 수 없습니다.");
  let issuer: string;
  try {
    issuer = JSON.parse(
      atob(access_token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    ).iss;
  } catch {
    throw new Error("로그인 링크를 읽지 못했습니다.");
  }
  if (issuer !== new URL(projectUrl).origin + "/auth/v1")
    throw new Error("다른 프로젝트의 로그인 링크입니다.");
  // Signature, expiry and account are still verified by Supabase setSession.
  return { access_token, refresh_token };
}
