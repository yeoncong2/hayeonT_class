# 짱하연T의 국어 탐구소 🔎

미래엔(신유식) 국어 교과서로 1~3학년이 함께 탐구하는 수업 아카이브입니다.

**쓰는 기술**
- React 18 + Vite: 화면 전체
- Tailwind CSS: 파스텔 레트로 스타일 (`tailwind.config.js` 에 색과 그림자)
- framer-motion: 카드 등장, 탭 전환, 하트 애니메이션
- Vue 3: 푸터의 "오늘의 질문" 위젯 (`src/vue/TodayQuestion.vue`, `src/components/VueIsland.jsx` 로 React 안에 띄움)
- Node.js(Express): 콘텐츠 서버 (`server/index.js`), 좋아요 수를 파일에 저장
- 글꼴: Jua(제목, 강조 글씨), Noto Sans KR(본문)

## 실행하기
```bash
npm install
npm run dev      # 개발 화면 (http://localhost:5173)
npm run build    # dist/ 에 배포용 파일 생성 (서버 없이 정적 호스팅 가능)
npm start        # 빌드 후 Node 서버로 실행 (http://localhost:3001)
```
서버 없이 `dist/` 만 올려도 모든 화면이 동작합니다. 이때는 좋아요가 화면 안에서만 올라가요.
Node 서버로 실행하면 `content.json` 을 고친 뒤 새로고침만 해도 반영되고, 좋아요가 `server/likes.json` 에 남습니다.

## 내용 바꾸기: `src/data/content.json` 한 파일
- `grades[].semesters["1"|"2"]` : 학기별 1~4단원과 소단원
- 소단원의 `textbook`, `worksheet`, `video` 에 주소(구글 드라이브, 패들렛, public/videos 의 영상 페이지 등)를 넣으면 [교과서 자료] [활동지] [동기 유발 영상 자료] 버튼이 새 탭으로 열립니다. 비워 두면 "준비 중" 안내가 떠요.
- **3학년 교과서가 나오면**: 3학년의 `"ready": false` 를 `true` 로 바꾸고, 각 단원의 `title`, `emoji`, `lessons` 를 1·2학년처럼 채우면 됩니다.
- `tasks` : 학년도·학기·학년별 수행평가. `"year": 2026` 으로 학년도를 정해요(지금은 모두 2026학년도). 학년도 탭은 `years.list`(지금 2026·2027)와 tasks 의 year 로 만들어지고, 처음에는 `years.current`(지금 2026) 탭이 열려요. 새 학년이 시작되면 `years.current` 를 바꾸고 `years.list` 에 다음 학년도를 더하면 돼요. `"semester": 1` 또는 `2` 로 학기를 정해요(지금은 모두 2학기, 1학기는 비어 있어 "곧 채워져요"가 보여요). 1학기 수행평가를 더하려면 기존 항목을 복사해 `id` 를 새로 정하고 `"semester": 1` 로 바꾸면 돼요. `units` 는 관련 단원으로, `{ "semester": 2, "no": 4, "lesson": "추론하며 읽기" }` 처럼 적으면 카드에서 눌러 그 단원 창이 바로 열려요. 단원이 아직 없으면 `{ "label": "노새 두 마리" }` 처럼 이름만 적어요.
- 수행평가마다 **결과물 칸이 1개** 있어요. 각 수행평가의 `"url": ""` 따옴표 안에 퀴즈앤이나 패들릿 주소를 넣으면 [결과물] 버튼이 새 탭으로 열립니다. 비워 두면 "링크 준비 중이에요"가 보여요.
- 선생님 화면(`#admin`, Supabase 업로드)은 코드에 남아 있지만, 전시관에서는 더 이상 보여 주지 않아요.
- `grades[].games["1"|"2"]` : 학년·학기별 [문법 게임] 칸. 지금 1학년 2학기 「사라진 문법 열쇠」, 2학년 2학기 「음운 탐정 사무소」가 있어요.
- 「음운 탐정 사무소」(`public/games/eumun-tamjeong/`): 사건 내용은 `data/cases.js`, 음운 분류는 `data/phonemes.js` 한 곳에서 고쳐요. 학생 기록은 `supabase/schema.sql` 7번 `game_progress` 표에 `game = 'eumun-tamjeong'` 으로 저장되고, `#admin` 의 게임 기록에서 볼 수 있어요.
- `assessments` : Supabase 연결이 안 될 때 대신 보여 줄 작품 예시(지금은 비어 있음).
- `questions` : 오늘의 질문 목록. 날짜에 따라 하루에 하나씩 차례로 보여 줘요.

## 화면 구성
1. 학년 고르기: 1·2·3학년 카드. 누르면 그 학년의 단원 섹션으로 이동 (주소가 `#grade-2` 처럼 바뀌어 바로 공유 가능)
2. 단원 탐험: 학년·학기 탭, 1~4단원 카드. 단원을 누르면 소단원별 교과서 자료·활동지 버튼
3. 수행평가 전시관: 1학기·2학기 탭, 학년별 수행평가, 관련 단원 바로 가기, 수행평가별 결과물 칸(퀴즈앤·패들릿 링크), 학년 필터
4. 내 성적 맞춰봐: 헤더의 [내 성적 맞춰봐] 칸으로 이동. 성적 예측 로또 규칙(참여 방법·점수 계산·당첨 방법·계산 예시·자주 묻는 질문). 글은 `content.json` 의 `lotto` 에서 바꿔요.
