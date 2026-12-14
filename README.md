# FES쇼츠학습_화물자격시험편

FES 미래교육연구회의 세로형 이미지 100장을 활용하는 공개 학습 사이트입니다.

- 한 장씩 / 이어 보기 / 주제별, 검색, 저장한 장 보기
- 상단 학습 메뉴 접기·펼치기 및 상태 저장
- 이미지의 보기 ①~④ 선택, 정답 가림 해제, 효과음, 다시 풀기
- 100장 완주 시 축하 메시지
- 익명 브라우저 ID를 이용한 누적 방문자·방문·학습자·완주 통계

`public/learn.html`이 학습 화면이며 `public/assets/`에 100장 이미지와 미리보기가 있습니다.
`public/quiz-data.js`는 이미지의 정답·보기 위치, `worker/learning-api.ts`는 통계 API입니다.
통계 데이터는 D1에 저장되며 이름·이메일·연락처는 수집하지 않습니다. 브라우저 데이터 삭제나 기기 변경으로 중복 집계될 수 있으므로 실명 인원 통계가 아닙니다. 방문은 탭 세션 단위로 집계합니다.

## 실행과 검증

정적 화면은 `docs/`를 웹 서버로 열어 확인할 수 있습니다.

```sh
python -m http.server 8000 --directory docs
node --experimental-strip-types tests/learning.test.mjs
```

데이터베이스 스키마는 `drizzle/0000_learning.sql`입니다. 로컬·호스팅 DB는 서로 별개입니다.
`public/site-config.js`에서 통계 API 주소를 지정합니다. GitHub Pages는 정적 화면을 제공하며 누적 통계는 별도의 API를 사용합니다. 서버에서 허용된 출처만 학습 이벤트를 저장할 수 있습니다.

이미지 정답 가림은 학습 편의 기능이며 파일 접근을 막는 보안 기능은 아닙니다.
학습용 응용문제이며 공식 기출문제 원본 또는 합격 보장을 의미하지 않습니다.

## GitHub Pages

저장소: `SimonBedro/fes-truck-study`
정적 학습 페이지는 `docs/`에 있습니다. Settings → Pages에서 `Deploy from a branch`, `main`, `/docs`를 선택하면 공개할 수 있습니다.
학습 화면을 수정한 뒤 `node scripts/prepare-github-pages.mjs`로 정적 파일을 갱신합니다.
통계는 `https://fes-truck-study-100.ff4156.chatgpt.site`의 API를 사용합니다. GitHub Pages 자체에는 데이터베이스가 없으며, API 서버가 동작해야 누적 통계가 표시됩니다.

GitHub Pages 화면은 기존 공개 서버의 100장 이미지와 미리보기를 불러옵니다. 이미지와 통계 API를 제공하는 서버가 유지되어야 합니다.
