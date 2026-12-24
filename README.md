# 디지털콘텐츠 구성(안) 웹 버전

한국어, 몽골어, 영어로 보는 디지털콘텐츠 구성(안)입니다. `index.html`을 열면 바로 볼 수 있습니다.

- `js/data-floors.js`, `js/data-pages.js`: 문구. `'ko|mn|en'` 순서로 적습니다.
- `js/app.js`: 메뉴와 페이지. 3~9층은 층마다 한 페이지입니다(`#floor-3` ~ `#floor-9`).
- 애니메이션 35종: `js/sc-3.js`(3층), `js/sc-4.js`(4~5층), `js/sc-6.js`(6~7층), `js/sc-temple.js`(7층 불타고 남은 조각), `js/sc-8.js`(8~9층), `js/sc-x.js`(1층과 공통 디지털 기술)
- `js/scenes.js`: 공통 그리기 도구. `js/gx.js`: 입체 표현 도구. `js/player.js`: 재생, 정지, 켜기, 끄기
- `js/tx/`: 애니메이션에 쓰는 유물 사진과 3D 그림 묶음
- `tools/`: 사진 정리와 글꼴 축소(`build.py`), 파일 하나로 된 오프라인 버전 만들기(`offline.py`), 화면 점검(`act.js`, `allsc.js`). 스크립트의 경로는 작업 환경 기준이라 옮겨 쓸 때 고쳐야 합니다.
