# 경복궁 산책

광화문 앞 월대에서 출발해 선비의 걸음으로 고종 연간의 경복궁을 둘러보는 3차원 웹 산책이다. 『북궐도형』에 남은 동궁과 궐내각사, 선원전·태원전 권역, 소주방, 북쪽의 건청궁과 집옥재까지 걸어서 갈 수 있다. 궁궐의 북쪽 경계는 신무문이다.

[복원·검증 보고서](REPORT.md) · [화면 기록 목록](artifacts/README.md) · [도면·현대 좌표 비교](data/scale.md)

## 실행

WebGL 2를 지원하는 브라우저와 Node.js, npm이 필요하다. 개발·검증에는 Node.js 26.8을 사용했다. 아래 명령은 이 폴더에서 실행한다.

```sh
npm install
npm run dev
```

터미널에 표시되는 로컬 주소를 연다. 기본값은 `http://localhost:5173/`이다. 처음 실행할 때 GitHub에서 글꼴 원본을 한 번 받아 검증하고, 현판과 지도에 필요한 글자만 추린다. 이후에는 로컬 캐시를 사용한다. 브라우저가 실행 중에 받아 오는 파일은 모두 이 사이트 안에 있다.

배포용 파일은 `dist/`에 생성된다. Mac과 같은 네트워크의 iPhone에서 보려면 다음과 같이 미리보기 서버를 연다.

```sh
npm run build
npm run preview -- --host
```

iPhone Safari에서 터미널의 **Network** 주소를 연다. 주소는 보통 `http://192.168.x.x:4173/` 형식이다. 세로와 가로에 맞춰 화면과 방향 패드가 바뀐다. 두 방향은 Chromium 터치 모사로 검사했으며 iPhone Safari 실기 확인은 남아 있다. 미리보기를 끝낼 때는 터미널에서 `Ctrl+C`를 누른다.

### iPhone에서 동작과 속도 확인

1. 세로로 연 뒤 위 화살표를 길게 누른다. 오른쪽 화살표를 함께 누르거나 두 화살표 사이로 밀어 대각선으로 걸어 본다. 손을 떼면 멈춘다.
2. 작은 지도를 열고 가로로 돌린다. 경회루를 골라 물에 비친 누각을 보면서 한 손가락으로 시점을 돌리고, 두 손가락으로 거리를 바꾼다. 다시 세로로 돌려 위치와 지명이 유지되는지 본다.
3. 별도 측정용 빌드는 `npm run preview:test -- --host`로 연다. 이 서버의 주소에만 `?test=bench`를 붙여 다섯 지점의 속도를 측정할 수 있다. 공개 빌드에서 이 주소는 일반 산책과 같다.

## 걷는 법

| 동작 | 키보드와 마우스 | 터치 |
|:--|:--|:--|
| 이동 | 방향키 또는 WASD | 왼쪽 아래 화살표 네 개 |
| 대각선 | 두 방향을 함께 누르기 | 두 화살표를 함께 누르거나 사이로 밀기 |
| 빠른 걸음 | Shift를 누른 채 이동 | 겹화살표 단추로 켜고 끄기 |
| 시선 돌리기 | 드래그, 좌우는 Q와 E | 빈 화면을 한 손가락으로 끌기 |
| 인물과의 거리 | 휠 또는 −와 = | 두 손가락을 오므리거나 벌리기 |
| 등 뒤로 돌아오기 | 스페이스 | 조준점 모양 단추 |
| 전체 지도 | M 또는 작은 지도 클릭 | 오른쪽 위 작은 지도 |
| 주변 소리 | B | 스피커 단추 |
| 안내 | H 또는 / | 펼친 책 모양 단추 |
| 닫기 | Esc | 닫기 단추 |

V를 누르면 화면 표시를 숨기거나 되돌릴 수 있다. 바람·새·발소리는 처음에는 꺼져 있다. 인물 가까이의 담이나 처마에 시점이 걸리면 카메라가 앞으로 당겨진다. 통로가 좁거나 한껏 올려다볼 때는 눈높이 시점으로 바뀐다.

**추천 동선**  
광화문 안으로 들어가 흥례문, 영제교와 근정문을 지난다. 품계석이 늘어선 마당 끝 계단으로 올라가 근정전 옆을 돌아 사정전·강녕전·교태전으로 이어간다. 교태전 뒤 아미산의 굴뚝을 본 다음 북쪽 향원지로 간다. 취향교는 **연못 북쪽**에 있다. 건청궁에서 집옥재를 지나 서쪽으로 가면 신무문에 닿는다. 전각은 바깥에서 보도록 만들었다.

왼쪽 위에는 가까이 있거나 바라보는 건물 이름과 확인된 한자가 표시된다. 지도는 북쪽이 위다. 작은 지도의 화살표가 몸 방향을, 부채꼴이 시선을 가리킨다. 큰 지도는 끌어서 옮기거나 확대할 수 있다.

**지도에서 장소 찾기**

- 지도를 열면 주요 지점 25곳이 보인다. 입력란에 ‘함화당’, ‘緝敬堂’, ‘동궁’처럼 한글·한자나 권역 이름을 쓰면 지도와 목록이 함께 바뀐다. 지명을 아는 곳과 행각·담 구간에 붙인 설명을 합해 572개 지점을 찾을 수 있다. ‘옥호루’와 ‘사시향루’는 같은 누각의 남쪽과 동쪽으로 안내한다. 같은 이름이 여럿이면 권역과 지도 번호를 확인한다.
- **바로 이동**을 켜고 번호나 목록을 고르면 그곳을 바라보는 자리에서 시작한다. **길 찾기**를 켜고 장소를 고르면 현재 위치부터 그 자리까지의 길과 남은 거리가 나온다. **걸어가기**를 누르면 길의 첫 구간을 향한다. 직접 방향키로 걸으며 작은 지도의 청록색 선을 따른다. 다른 길로 가면 경로가 바뀐다. 큰 지도의 거리 옆 ×를 누르면 안내가 끝난다.
- 이 길은 복원 장면에서 통행할 수 있는 곳을 계산한 것이다. 현재 관람로와 당시 신분별 출입 규정을 반영하지 않는다.

## 주요 파일

| 위치 | 내용 |
|:--|:--|
| `data/buildings.json` (자동 생성) | 전각·부속채·문·행각·담·다리·굴뚝 등의 위치, 주칸, 형식, 등급, 존속 여부와 근거 |
| [data/grounds.json](data/grounds.json) | 궁장 중심선, 어도와 마당, 월대, 물길, 연못, 섬, 화계 등 |
| [scripts/plan/](scripts/plan/) · [scripts/coordinates.mjs](scripts/coordinates.mjs) | 도면 판독 원본, 척수표와 측량 도면 치수, 화소·미터 변환 |
| [src/render/](src/render/) | 기와와 목구조, 단청과 편액, 석조물, 나무, 산, 물, 빛과 그림자 |
| [src/actor/](src/actor/) | 선비의 체형과 복식, 관절과 옷자락 움직임 |
| [src/sections.ts](src/sections.ts) · [src/navigation.ts](src/navigation.ts) | 보행과 렌더링이 공유하는 계단·기단·교량 단면, 충돌 판정 |
| [src/walk.ts](src/walk.ts) · [src/input.ts](src/input.ts) | 키보드·터치 입력과 추적 시점 |
| [src/map.ts](src/map.ts) · [src/ui.ts](src/ui.ts) | 지명과 지도, 방문 지점, 소리 |
| [src/destinations.ts](src/destinations.ts) · [src/directions.ts](src/directions.ts) | 궁내 지명 검색과 길 찾기. 보행 격자와 접근 방향은 [scripts/waypoints.mjs](scripts/waypoints.mjs)에서 생성 |
| [artifacts/](artifacts/) | 화면 기록, 영상과 검증 수치. 이미지와 영상은 작업 폴더에만 보관한다. |

장면에서 **1단위는 1m**다. 광화문 중심이 원점이며 +X가 동쪽, +Z가 남쪽, +Y가 위다. 건물 정면은 남향 0°, 동향 90°다. 도면을 수정할 때는 `scripts/plan/`을 고친 뒤 `npm run data`를 실행한다. `buildings.json`과 `grounds.json`을 직접 편집하면 이 명령을 실행할 때 덮어쓴다. `data/buildings.json`(약 1.7MB)은 git에 넣지 않는다. `npm run dev`, `npm run build`, `npm test`는 시작할 때 건물 목록, 부분 글꼴과 허가문 페이지를 자동으로 준비한다. 원자료 검사를 먼저 할 때는 `npm run assets`를 실행한다.

## 검증과 기록

자동 시험에는 Playwright의 Chromium·WebKit이 필요하다. Mac에서는 기본 브라우저 캐시 `~/Library/Caches/ms-playwright`를 찾으며, `PLAYWRIGHT_BROWSERS_PATH`로 위치를 지정할 수 있다. 이 작업에서 헤드리스 Chromium은 SwiftShader로 렌더링했다. 자세한 측정 환경과 실행되지 않은 시험은 [보고서](REPORT.md)에 구분했다.

### 빌드와 입력 시험

```sh
npm run typecheck
npm run build
npm run check:font
npm test
npm run test:live -- --built
npm run check:touch
npm run check:resources -- --built
npm run check:streaming
npm run check:appearance
npm run check:dist
npm run check:repro -- --lifecycle
```

- `npm test`는 `.work/dist-test/`에 시험용 페이지를 만든다. `--dev`는 개발 서버를 사용한다. 키보드 종주·충돌·건물 목록·글리프·지도와 검색·두 방향 터치를 검사한다. WebKit이 실행되지 않으면 [브라우저별 결과](artifacts/test.json)에 이유를 남기며 `npm test -- --require-webkit`에서는 실패로 처리한다. Chromium의 두 손가락 입력은 CDP로 보내고 WebKit용 합성 PointerEvent도 따로 검증한다.
- `test:live -- --built`는 [배포본 실시간 보행과 화면 회전](artifacts/live.json)을, `check:touch`는 [가상 안전 영역 8가지](artifacts/safe-area.json)에서 단추·대화상자·출처의 배치를 확인한다. `check:touch -- --built`로 배포본에서도 확인할 수 있다.
- `check:resources -- --built`는 시험용 페이지에서 지도 25곳을 두 바퀴 돌며 [대기 중인 형상과 픽셀 배열](artifacts/resources.json)을 집계하고 WebGL 복구 후 두 장면을 비교한다. `check:streaming`은 [구역 준비 시간과 지연](artifacts/streaming.json)을 렌더링과 분리해 측정한다. `npm run check:streaming -- --stress`는 한 번에 준비할 시간을 시험에서만 3ms에서 0.35ms로 줄여 [도착 전 준비 상태](artifacts/streaming-stress.json)를 확인한다.
- `npm run check:streaming -- --places`는 [검색 가능한 572곳](artifacts/streaming-places.json)을 남북으로 번갈아 방문한다. 일부 이동은 준비 도중 취소하고 모든 지점에서 도착 즉시 방향을 바꿔 걷는다. 준비가 늦은 구역과 8ms보다 길었던 작업을 구분해 기록한다.
- `check:appearance`는 [아홉 화면의 RGB 해시와 형상 수](artifacts/appearance.json)를 비교한다. 같은 글꼴과 획을 적용한 수정 전 동기 생성 화면이 기준이다. Mac arm64와 이 프로젝트의 Playwright Chromium·SwiftShader 조합에서 기록했다. 다른 렌더러나 운영체제에서는 글자와 화소가 달라질 수 있다.
- `check:dist`는 `dist/`만 로컬 서버의 `/joseon-palaces/gyeongbokgung/`에 연결해 [자산·보행·공유 정보](artifacts/subpath.json)를 검사한다. `?test=bench`에서도 검사 도구 없이 산책이 이어져야 한다. `check:repro`는 Git 추적 경로만 두 번 복사해 각각 `npm ci`와 빌드를 실행하고 [파일별 SHA-256](artifacts/reproducible.json)을 비교한다. `--lifecycle`은 도면·부분 글꼴·허가문 페이지를 지운 복사본에서 개발 서버와 시험도 확인한다.

### 도면·형상·길 찾기

- `npm run data`는 도면 판독값과 저장한 OSM 자료에서 JSON을 만든다. `check:inventory`, [칸수 비교](data/kan.md)와 `npm run guide`도 실행한다. 장애물·나무·높이를 바꿨다면 보행 격자와 목적지를 다시 만든다.
- `npm run check:scale`은 [축척·외곽](data/scale.md), [36곳 630쌍 거리](artifacts/distances.json)와 [발굴 주간](data/excavation.md)을 비교한다. [네 지점의 재판독](data/position-review.md)에 도면과 현대 위치가 어긋나는 이유를 정리했다. `npm run check:water`는 별도로 제공되는 원도 사진에서 [우물·방지](data/water.md)를 검사한다. `npm run overlay`는 별도로 제공되는 CAD를 평면에 겹친다.
- `npm run check:geometry`와 `npm run check:sightlines`는 [거리별 형상](artifacts/geometry.json), [시야와 통로](artifacts/sightlines.json)를 검사한다. `npm run check:access`, `npm run check:directions`, `npm run check:actor`는 차례로 [문·다리·계단](artifacts/reach.json), [검색과 길 찾기](artifacts/directions.json), [선비의 발과 옷](artifacts/actor.json)을 확인한다.

### 성능과 화면 기록

```sh
npm run startup
npm run startup -- --engine=chrome
npm run perf
npm run startup -- --engine=webkit
npm run perf -- --engine=webkit
npm run report:perf
```

- `startup`은 배포본의 [시동·첫 이동·메모리](artifacts/startup.json)를 기록한다. 기본은 헤드리스 Chromium이다. 지도 이동은 작업 시간과 프레임 간격, 지명이 바뀔 때와 GPU 완료 신호를 확인할 때까지의 시간을 구분해 저장한다. 수정 전 배포본이 이 프로젝트 안에 있다면 `--compare --baseline=.work/fix/original-dist`를 붙여 전후를 비교한다. `--before`는 수정 전만 측정한다. 이 로컬 보관본은 저장소에 포함하지 않는다.
- `perf`는 시험용 빌드를 만들고 Chrome을 창 모드로 열고 두 크기로 광화문·근정전 보행, 경회루·내소주방 회전, 향원정 정지 상태를 측정한다. [DPR 2](artifacts/perf-chrome-retina.json)와 [DPR 3](artifacts/perf-chrome-phone.json) 원자료에는 실제 버퍼와 프레임별 수치가 들어 있다. Mac WebKit과 작은 화면은 기기 모사다.
- Chrome이 이미 열려 있다면 `npm run startup -- --window`, `npm run perf -- --window`도 쓸 수 있다. 터미널에 나온 일회용 로컬 주소를 Chrome에서 열고 표시된 DPR이 되도록 사이트 확대율을 조정한다. 측정 탭을 앞에 둔다. 완료 문구가 뜨면 배율을 원래대로 되돌린다.
- `npm run perf -- --walk`는 광화문 안에서 신무문까지 모든 화면을 그리며 구역 전환을 반복하는 가속 시험이다. 경로 계산을 마친 뒤 Shift와 위쪽 화살표로 걷는다. `--window`와 함께 쓸 수 있다.
- `npm run report:perf`는 측정 당시의 HTML과 진입 JS를 현재 배포용·시험용 빌드와 대조하고, 원자료에서 프레임 통계를 다시 계산해 표를 갱신한다. HTML 해시를 기록하기 전의 Chrome 결과는 [저장한 원자료의 SHA-256](artifacts/chrome-captures.json)과 진입 JS를 확인한다. 당시 기록하지 않은 지도 이동 후 GPU 완료 시점은 ‘미측정’으로 표시한다.
- `npm run verify:mac`은 빌드·두 브라우저 필수 시험·Mac WebKit 시동 및 두 화면의 측정·보고서 갱신을 차례로 수행한다. 동일한 Mac에서 이미 실행 중인 Playwright WebKit 서버를 쓸 때는 `PALACE_WEBKIT_WS`로 로컬 연결 주소를 지정할 수 있다.
- `npm run capture -- --built`는 시험용 빌드에서 [화면 목록](artifacts/README.md)과 원본·화면 모음·로컬 갤러리를 만든다. 참고 조감도가 있으면 좌우 비교도 만든다. `npm run gallery`로 목록과 모음만 갱신할 수 있다. `npm run video -- --built`는 FFmpeg의 libvpx-vp9와 ffprobe로 무음 산책 영상을 만든다. `--proof`를 더하면 구간별 시안을 만든다.

## 출처와 이용 조건

산책 안내(H)의 **출처**에서도 확인할 수 있다. 글꼴 허가문은 사이트 안에서 읽을 수 있고 원본 텍스트도 내려받을 수 있다.

- **북궐도형 원본**은 서울대 규장각한국학연구원 소장 [奎貴9978](https://upload.wikimedia.org/wikipedia/commons/3/34/%EB%B6%81%EA%B6%90%EB%8F%84%ED%98%95.jpg)로 퍼블릭 도메인이다.
- **북궐도형 CAD 도면**: 이 저작물은 문화재청(현 국가유산청)이 2002년 작성하여 공공누리 제1유형으로 개방한 「사적 제117호 경복궁 광화문 및 기타권역 복원정비계획 기술용역 (도면) 북궐도형」을 이용했다. 원 출처는 문화재원형기록정보시스템이며 [위키미디어 공용](https://commons.wikimedia.org/wiki/File:%EB%8F%84%EB%A9%B4_%EC%82%AC%EC%A0%81_%EC%A0%9C117%ED%98%B8_%EA%B2%BD%EB%B3%B5%EA%B6%81_%EA%B4%91%ED%99%94%EB%AC%B8_%EB%B0%8F_%EA%B8%B0%ED%83%80%EA%B6%8C%EC%97%AD_%EB%B3%B5%EC%9B%90%EC%A0%95%EB%B9%84%EA%B3%84%ED%9A%8D_%EA%B8%B0%EC%88%A0%EC%9A%A9%EC%97%AD_(%EB%8F%84%EB%A9%B4)_%EB%B6%81%EA%B6%90%EB%8F%84%ED%98%95.jpg)에서 내려받을 수 있다. 평면을 판독해 좌표·치수로 변환했다.
- 건축 치수는 국립고궁박물관 국역 [『궁궐지』](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&start=212), [국가유산 디지털서비스](https://digital.khs.go.kr/) 궁궐건축 실측도, 국립문화재연구소 경복궁 [침전지역·흥복전지·함화당 및 집경당 행각지](data/excavation.md)와 [소주방지](https://portal.nrich.go.kr/kor/originalUsrView.do?info_idx=309&menuIdx=1046) 발굴조사보고서를 대조했다. [치수 판독 메모](data/measurements.md)에서 실측과 추정을 구분했다. 궁능유적본부 사진과 제공된 조감도는 외관 검토에만 썼다.
- 봉우리 위치·높이와 현대 건물 대조 자료는 [© OpenStreetMap contributors, ODbL 1.0](https://www.openstreetmap.org/copyright)이다. [원자료](data/)와 질의문을 함께 보관한다.
- 현판·주련·품계석과 지명에는 [LXGW WenKai KR Medium v0.902](https://github.com/lxgw/LxgwWenkaiKR/releases/tag/v0.902)에서 추린 WOFF2를 쓴다. © 2025–2026 The LXGW WenKai Project Authors, The Klee Project Authors. [SIL Open Font License 1.1 전문](public/fonts/OFL.txt)과 [출처·원본 해시·문자 목록](artifacts/font.json)을 포함했다.
- 오픈소스 라이브러리(three.js, polygon-clipping 등, MIT)의 라이선스 전문은 [public/THIRD_PARTY_LICENSES.txt](public/THIRD_PARTY_LICENSES.txt)에 있고 배포본에도 들어간다.
- 형상·무늬·소리는 코드로 만들었다. 내려받은 CC0 텍스처나 3D 모델, HDRI는 없다. 참고 이미지와 검토용 비교 화면·영상은 공개 빌드에 포함하지 않는다.
