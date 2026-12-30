![가계부 쓰기 귀찮아서 앱을 만들었어요](docs/img/cover-ko.webp)

**한국어** / [日本語](README.ja.md) / [English](README.en.md)

# 김지섭

**가계부 쓰기 귀찮아서 앱을 만들었어요**

경제학을 전공했고, 지금은 일본에서 취업을 준비하고 있어요.

제가 만든 Life Hub는 결제 알림을 읽어서 가계부를 대신 써 주는 앱이에요. 지원한 회사 마감도 챙겨 줘요. 2026년 10월부터 매일 쓰면서 고치고 있습니다.

**[웹사이트에서 보기](https://wltjq007.github.io/Jiseop-Kim/)**. 테마마다 화면을 크게 볼 수 있어요.

> 소개용 저장소예요. 화면과 구조, 코드 일부만 있고 전체 코드는 비공개입니다. 화면 속 회사, 가게, 금액, 일정은 전부 지어낸 거예요.

## Life Hub로 하는 일

| 지출 | 취업 | 일정 | 면접과 공부 |
| --- | --- | --- | --- |
| <a href="https://wltjq007.github.io/Jiseop-Kim/life-hub/#money"><img src="docs/img/money.webp" width="200" alt="리제로 테마의 지출 화면. 벽에 건 종이에 쓴 돈 51,395엔과 남은 돈 38,605엔, 예산 선 그래프와 분류별 원그래프가 있다"></a> | <a href="https://wltjq007.github.io/Jiseop-Kim/life-hub/#job"><img src="docs/img/job.webp" width="200" alt="역내청 테마의 취업 화면. 만화 칸 안에 이틀 뒤 마감인 회사가 크게, 다른 회사 네 곳이 작게 나온다"></a> | <a href="https://wltjq007.github.io/Jiseop-Kim/life-hub/#plan"><img src="docs/img/plan.webp" width="200" alt="너의 이름은 테마의 일정 화면. 달력 아래에 12월 29일 일정이 중요한 순서로 적혀 있다"></a> | <a href="https://wltjq007.github.io/Jiseop-Kim/life-hub/#talk"><img src="docs/img/talk.webp" width="200" alt="네 번째 테마의 면접 화면. 그림 없이 대리석 벽에 오늘 연습할 질문과 준비한 답 목록이 있다"></a> |
| 결제 알림이 오면 가계부에 적혀요 | 가장 급한 회사가 맨 위로 와요 | 공고 마감과 내 면접을 한 달력에서 봐요 | 면접 답변과 단어를 조금씩 연습해요 |

## 숫자로 보면

|  |  |
| --- | --- |
| 알림이나 ChatGPT로 들어온 기록 | **347건 중 335건** (12주 동안) |
| 결제하고 가계부에 적힐 때까지 | **81초** (중앙값) |
| 걸러 낸 중복 알림 | **133건** |
| 마감을 모아 둔 공고 | **385건** (257개 회사) |
| 최신 버전에서 돌린 테스트 | **2,220개** (0.4.48 버전) |

## 만들다가 막혔던 것들

- **[자동 기록이 11일 동안 멈췄어요](https://wltjq007.github.io/Jiseop-Kim/life-hub/#gap)**<br>앱은 멈췄다고 알려 주지 않았어요. 그동안 쓴 돈은 ChatGPT에 말해서 적었어요.
- **[알림을 그대로 적으면 가계부가 틀려요](https://wltjq007.github.io/Jiseop-Kim/life-hub/#notes)**<br>한 번 결제했는데 알림이 두 개 오고, 충전 알림도 섞여 들어왔어요.
- **[무료로 5GB까지인데 15.65GB를 썼어요](https://wltjq007.github.io/Jiseop-Kim/life-hub/#egress)**<br>서버와 앱이 바뀌지도 않은 목록을 계속 다시 읽고 있었어요.
- **[백업이 하나도 없었어요](https://wltjq007.github.io/Jiseop-Kim/life-hub/#backup)**<br>지금은 매일 밤 복원까지 해 보고, 내용이 같을 때만 저장해요.
- **[알림이 끊겼는데 며칠 동안 몰랐어요](https://wltjq007.github.io/Jiseop-Kim/life-hub/#expire)**<br>휴대폰 알림 등록이 만료됐는데 앱에는 '정상'이라고 나왔어요.

## 이렇게 만든 이유와 감수한 것

|  | 좋은 점 | 감수한 것 |
| --- | --- | --- |
| **은행 대신 폰에 온 결제 알림을 읽어요** | 카드와 간편결제를 같은 방법으로 받을 수 있어요. | 알림이 안 오면 기록도 없어요. PayPay에서 그랬고, 그래서 사진 입력을 따로 만들었어요. |
| **늦게 온 중복 알림은 데이터베이스에서 걸러요** | 앱으로 적든 ChatGPT로 적든 검사는 한 곳에서 끝나요. 거른 기록도 지우지 않아서 되돌릴 수 있어요. | 같은 날짜끼리만 비교해서, 자정을 사이에 두면 못 잡아요. 테스트에 한계로 적어 뒀어요. [코드](samples/sql/ledger-twin.sql), [테스트](samples/sql/ledger-twin.test.sql) |
| **앱과 웹을 같은 코드로 만들어요** | 화면을 한 번 고치면 둘 다 바뀌어요. | 알림 읽기와 위젯은 Android용으로 따로 만들어야 했고, 웹 파일이 한도를 넘은 적도 있어요. |
| **공고 목록은 바뀔 때만 다시 받아요** | 켜 둔 화면이 1시간에 60번 받던 걸 0번으로 줄였어요. | 변경 신호를 놓치면 옛 목록이 보일 수 있어요. 그래서 6시간 넘게 지나 돌아오면 다시 받아요. [코드](samples/lib/availability-store.mjs), [테스트](samples/tests/availability-store.test.mjs) |

## 이렇게 이어져 있어요

![Supabase. Edge Function 12개가 금액과 가게를 읽고 중복을 걸러요. PostgreSQL에 저장하고, 내 기록은 나만 읽을 수 있게 막아 뒀어요(RLS).](docs/img/flow-ko.webp)

| 쓴 것들 |  |
| --- | --- |
| 화면 | Next.js 15, React 19, TypeScript |
| Android | Capacitor 8, Java |
| 서버 | Supabase (PostgreSQL, RLS, Edge Function 12개, Cron) |
| ChatGPT 연결 | Worker에서 도는 MCP 서버 |
| 테스트 | Node 내장 테스트, Playwright, PGlite |

## 코드는 AI랑 썼어요

화면과 서버 코드, 테스트는 AI가 썼어요. 뭘 만들지, 화면에 뭘 먼저 보여 줄지, 어디까지 자동으로 할지는 제가 정했습니다. 매일 쓰면서 틀린 걸 찾고 어떻게 고칠지 정하는 것도 제 일이에요.

0.4.48 버전을 만들 때는 테스트 2,220개를 돌리고, 단추를 눌러 360가지를 확인하고, 화면을 138번 열어 봤어요.

## 아직 못 한 것

- 결제 알림이 며칠 안 오면 앱이 먼저 알려 주기
- 새 서버에 백업을 통째로 복원해 보기
- 분류가 얼마나 맞는지, 시간을 얼마나 아꼈는지 재기

## 코드 돌려 보기

```sh
npm test
```

Node 22.18 이상이면 따로 설치할 게 없어요. `npm run build`를 돌리면 `site/`의 글과 숫자로 웹페이지와 README가 다시 만들어져요.

- [ledger-twin.sql](samples/sql/ledger-twin.sql): 늦게 온 중복 알림 거르기 ([테스트](samples/sql/ledger-twin.test.sql))
- [availability-store.mjs](samples/lib/availability-store.mjs): 공고 목록을 바뀔 때만 다시 받기 ([테스트](samples/tests/availability-store.test.mjs))
- [web-login-link.ts](samples/lib/web-login-link.ts): 메일로 온 링크를 붙여넣어 로그인하기 ([테스트](samples/tests/web-login-link.test.mjs))

## 숫자는 이렇게 셌어요

가계부와 공고 수치는 2026년 12월 30일에 앱 데이터베이스에서 셌고, 가계부는 12월 29일까지 적힌 기록이에요. 이체와 충전도 기록 건수에 들어 있어요. 결제 시각이 분 단위로 와서 81초는 실제보다 조금 길게 나온 값이에요. 테스트 수는 같은 날 버전(0.4.48)의 비공개 저장소에서 셌어요.

## 권리

테마에 나오는 캐릭터와 작품의 권리는 각 권리자에게 있어요. 개인용으로 만든 앱이고 권리자와는 관계가 없습니다. 코드나 화면을 쓰고 싶으면 먼저 물어봐 주세요.
