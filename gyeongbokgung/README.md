# 서울 다섯 궁궐 산책

선비의 걸음으로 담장을 따라가고, 금천을 건너고, 정전의 월대에 오른다. 3차원 공간의 1단위는 1m다. 궁마다 남아 있는 자료가 다른 만큼 걸어 볼 수 있는 시대도 다르다. 건물 바깥과 마당을 중심으로 재구성했고 사료가 부족한 곳의 위치·형태·색과 지형은 추정했다.

[실행](#실행) · [걷는 법](#걷는-법) · [배포 파일](#배포-파일) · [자료와 이용 조건](#출처와-이용-조건) · [검증](#검증과-기록) · [복원과 검증 보고서](REPORT.md)

| 궁궐 | 주소 끝부분 | 시점과 추천 동선 | 로컬 촬영 목록 |
|:--|:--|:--|:--|
| 경복궁 | `gyeongbokgung/` | 고종 연간 · 광화문에서 근정전, 경회루, 향원지와 집옥재로 | [경복궁](artifacts/gyeongbokgung/stills.json) |
| 창덕궁 | `changdeokgung/` | 1826~1830년 무렵 · 돈화문에서 금천교를 건너 인정전, 청기와 선정전, 후원 부용지로 | [창덕궁](artifacts/changdeokgung/stills.json) |
| 창경궁 | `changgyeonggung/` | 같은 때 · 동쪽 홍화문에서 옥천교와 명정문을 지나 명정전, 내전과 춘당대로 | [창경궁](artifacts/changgyeonggung/stills.json) |
| 덕수궁 | `deoksugung/` | 1910년 무렵 경운궁 · 대한문에서 중화전, 석어당, 석조전과 정관헌을 거쳐 정동 중명전으로 | [덕수궁](artifacts/deoksugung/stills.json) |
| 경희궁 | `gyeonghuigung/` | 1829년 화재 전 · 옛 흥화문에서 건명문과 굽은 어도를 지나 숭정전, 자정전과 태령전으로 | [경희궁](artifacts/gyeonghuigung/stills.json) |

**H** 또는 책 모양 단추로 산책 안내를 열면 **다른 궁궐**에서 나머지 네 정문으로 갈 수 있다. 새 페이지는 그 궁의 출발점에서 시작한다.

**창덕궁과 창경궁은 한 장면인 동궐이다.** 돈화문에서 출발해 숙장문과 영안문, 주작문을 거쳐 창경궁 명정전까지 화면 전환 없이 갈 수 있다. 후원으로 가려면 큰 지도에서 부용정을 찾아 길 안내를 켜 보자. 부용지를 지나 애련지·존덕정·옥류천으로 이어진다. 종묘 쪽은 궁장까지 그렸다. 당시 그림에 없는 낙선재는 세우지 않았고, 통명전 자리에는 터를 남겼다.

로컬 검토본은 `artifacts/<궁별 주소 끝부분>/local-gallery.md`에서 연다. `highlights.jpg`는 대표 장면 모음이고 `comparison.png`는 근거 자료와 상공 화면을 나란히 놓은 비교판이다. 경복궁은 기존 `artifacts/`에도 촬영 원본과 안내 문서 `artifacts/README.md`가 있다. 사진·비교판·영상은 배포본과 공개 저장소에서 제외한다.

## 다섯 궁궐의 성능

덕수궁과 경희궁의 휴대폰 크기 시동 시간은 편차가 컸다. 첫 장면이 나오기까지 세 번의 중앙값이 **덕수궁 40.25초, 경희궁 42.48초**였다. 새 탭에서 같은 빌드를 다시 재니 각각 1.36초와 1.49초가 걸렸다. 아래 표는 두 궁의 휴대폰 크기 시동에 재시험 값을 썼다. 원인은 확인되지 않았다. [두 차례의 전체 기록](REPORT.md#휴대폰-크기에서-시동이-길어진-두-궁)을 함께 남겼다.

<!-- PERF:START -->

macOS · Apple M4 · Chrome 159.0.0.0 창 모드에서 보행 두 곳, 시선을 돌린 두 곳, 정지한 한 곳을 각각 7초 이상 측정한 평균이다. 첫 장면은 배포본을 세 번 연 시간의 중앙값이다.

| 궁궐 | 첫 접속 압축 (B) | 큰 화면 fps | 휴대폰 크기 fps | 첫 장면 (ms) 큰 화면 / 휴대폰 크기 |
|:--|--:|--:|--:|--:|
| [경복궁 수정 전](artifacts/size.json) | 787,429 | 59.91 | 59.91 | 1,808.0 / 1,887.6 |
| [경복궁](artifacts/size.json) | 822,755 | 59.90 | 59.91 | 1,825.4 / 1,838.3 |
| [창덕궁](artifacts/changdeokgung/size.json) | 1,016,752 | 59.91 | 59.89 | 1,933.4 / 1,929.6 |
| [창경궁](artifacts/changgyeonggung/size.json) | 1,016,748 | 59.89 | 59.91 | 1,946.7 / 2,047.4 |
| [덕수궁](artifacts/deoksugung/size.json) | 804,486 | 59.89 | 59.91 | 1,359.1 / 1,357.4 |
| [경희궁](artifacts/gyeonghuigung/size.json) | 813,862 | 59.90 | 59.91 | 1,480.0 / 1,488.5 |

두 화면의 3D 버퍼는 2125×1392와 786×1704다. 둘 다 같은 Mac에서 쟀다. iPhone 실기와 WebKit 성능은 미측정이다. [궁별 호출·삼각형 수, 시동과 측정 조건](REPORT.md#성능)에서 원자료를 볼 수 있다.

<!-- PERF:END -->

## 실행

WebGL 2를 지원하는 브라우저와 Node.js, npm이 필요하다. 개발·검증에는 Node.js 26.8을 사용했다. 아래 명령은 이 폴더에서 실행한다.

```sh
npm ci
npm run dev
```

터미널에 표시되는 로컬 주소 뒤에 원하는 궁궐의 경로를 붙인다. 기본값은 `http://localhost:5173/`이다. 저장소에 현판과 지도용 부분 글꼴과 검증값이 있다. 글자 구성이나 의존성 목록이 달라지거나 글꼴이 없을 때 원본을 받아 해시를 검증한 뒤 다시 추린다. 브라우저가 실행 중에 받아 오는 파일은 모두 이 사이트 안에 있다.

배포용 파일은 `dist/`에 생성된다. Mac과 같은 네트워크의 iPhone에서 보려면 다음과 같이 미리보기 서버를 연다.

```sh
npm run build
npm run preview -- --host
```

iPhone Safari에서 터미널의 **Network** 주소를 연다. 주소는 보통 `http://192.168.x.x:4173/` 형식이다. 세로와 가로에 맞춰 화면과 방향 패드가 바뀐다. 두 방향은 Chromium 터치 모사로 검사했으며 iPhone Safari 실기 확인은 남아 있다. 미리보기를 끝낼 때는 터미널에서 `Ctrl+C`를 누른다.

### iPhone에서 동작과 속도 확인

1. 세로로 연 뒤 위 화살표를 길게 누른다. 오른쪽 화살표를 함께 누르거나 두 화살표 사이로 밀어 대각선으로 걸어 본다. 손을 떼면 멈춘다.
2. 작은 지도를 열고 가로로 돌린다. 경복궁에서는 경회루를 골라 물에 비친 누각을 보면서 한 손가락으로 시점을 돌리고, 두 손가락으로 거리를 바꾼다. 다시 세로로 돌려 위치와 지명이 유지되는지 본다.
3. 별도 측정용 빌드는 `npm run preview:test -- --host`로 연다. 이 서버의 경복궁 주소에만 `?test=bench`를 붙여 다섯 지점의 속도를 측정할 수 있다. 측정 지점이 경복궁 기준이라 다른 네 궁에서는 '방문 지점 없음'으로 멈춘다. 네 궁은 `npm run perf -- --palace=<궁>`으로 잰다. 공개 빌드에서 이 주소는 일반 산책과 같다.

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

### 경복궁 추천 동선

광화문 안으로 들어가 흥례문, 영제교와 근정문을 지난다. 품계석이 늘어선 마당 끝 계단으로 올라가 근정전 옆을 돌아 사정전·강녕전·교태전으로 이어간다. 교태전 뒤 아미산의 굴뚝을 본 다음 북쪽 향원지로 간다. 취향교는 **연못 북쪽**에 있다. 건청궁에서 집옥재를 지나 서쪽으로 가면 신무문에 닿는다. 전각은 바깥에서 보도록 만들었다.

왼쪽 위에는 가까이 있거나 바라보는 건물 이름과 확인된 한자가 표시된다. 지도는 북쪽이 위다. 작은 지도의 화살표가 몸 방향을, 부채꼴이 시선을 가리킨다. 큰 지도는 끌어서 옮기거나 확대할 수 있다.

### 지도에서 장소 찾기

- 지도를 열면 경복궁은 주요 지점 25곳, 동궐은 36곳, 덕수궁은 20곳, 경희궁은 21곳이 보인다. 입력란에 ‘함화당’, ‘緝敬堂’, ‘동궁’처럼 한글·한자나 권역 이름을 쓰면 지도와 목록이 함께 바뀐다. 경복궁은 지명을 아는 곳과 행각·담 구간에 붙인 설명을 합해 576개 지점을 찾을 수 있다. ‘옥호루’와 ‘사시향루’는 같은 누각의 남쪽과 동쪽으로 안내한다. 같은 이름이 여럿이면 권역과 지도 번호를 확인한다.
- **바로 이동**을 켜고 번호나 목록을 고르면 그곳을 바라보는 자리에서 시작한다. **길 찾기**를 켜고 장소를 고르면 현재 위치부터 그 자리까지의 길과 남은 거리가 나온다. **걸어가기**를 누르면 길의 첫 구간을 향한다. 직접 방향키로 걸으며 작은 지도의 청록색 선을 따른다. 다른 길로 가면 경로가 바뀐다. 큰 지도의 거리 옆 ×를 누르면 안내가 끝난다.
- 이 길은 복원 장면에서 통행할 수 있는 곳을 계산한 것이다. 현재 관람로와 당시 신분별 출입 규정을 반영하지 않는다.

## 배포 파일

개발 서버와 미리보기에서는 주소 맨 뒤에 위 표의 경로를 붙인다. 예를 들어 `http://localhost:5173/changdeokgung/`에서 돈화문 앞에 선다. 개발 서버의 루트도 경복궁을 연다.

`npm run build` 한 번으로 [Vite 설정](vite.config.ts)과 [페이지 생성기](scripts/pages.mjs)가 다음 구조를 만든다.

```text
dist/
├── index.html                 경복궁으로 들어가는 기존 루트
├── gyeongbokgung/index.html
├── changdeokgung/index.html
├── changgyeonggung/index.html
├── deoksugung/index.html
├── gyeonghuigung/index.html
├── assets/                    렌더러, 선택한 장면의 자료와 워커, 글꼴, CSS
├── fonts/                     글꼴 허가문과 열람 페이지
└── THIRD_PARTY_LICENSES.txt
```

하위 페이지는 `../assets/`와 `../fonts/`를 참조한다. **`dist/`의 내용 전체**를 `/joseon-palaces/`에 대응시키면 기존 `/joseon-palaces/gyeongbokgung/`과 쿼리 문자열을 유지할 수 있다. 루트에서 다섯 궁을 고르게 하려면 배포 조립 단계에서만 첫 `index.html`을 바꾼다. [공개 저장소와 워크플로 변경안](REPORT.md#공개-저장소와-배포-절차)을 참고한다.

[장면 선택](src/selection.ts)은 주소에 맞는 데이터와 특수 건축 모듈을 불러온다. 동궐의 두 주소는 시작 위치와 목록 순서가 다르고 건물과 지형을 공유한다. 카메라·선비·터치·충돌·지도와 거리별 상세도 규칙은 다섯 궁에서 같다. 길 찾기는 필요할 때 불러온다. 자료 사진, 촬영용 코드, 테스트 페이지는 배포본에 넣지 않는다.

## 궁별 자료

| 범위 | 배치와 치수의 주요 근거 | 원자료와 판독 |
|:--|:--|:--|
| 경복궁 | 규장각 『북궐도형』과 문화재청 CAD, 국역 『궁궐지』, 발굴·실측 보고서 | [배치 전사](scripts/plan/) · [치수](data/measurements.md) · [비교](data/scale.md) |
| 창덕궁·후원 | 고려대·동아대 소장 『동궐도』와 규장각 『동궐도형』, 인정전·선정전·주합루·부용정 실측 | [동궐 전사](scripts/estates/donggwol/) · [창덕궁 OSM](data/changdeokgung/) · [대조 수치](artifacts/changdeokgung/scale.json) |
| 창경궁 | 같은 두 그림과 도형, 홍화문·명정문 실측, 명정전·숭문당 수리 및 복원정비 자료 | [동궐의 개별 자료와 이용 조건](data/donggwol/references.json) · [창경궁 OSM](data/changgyeonggung/) · [대조 수치](artifacts/changgyeonggung/scale.json) |
| 덕수궁 | 1906년 『경운궁중건도감의궤』, 대한제국 사진, 1910년 추정 평면, 『덕수궁원안』, 선원전 권역 발굴도 | [경운궁 전사](scripts/estates/deoksugung/) · [자료와 이용 조건](data/deoksugung/references.json) · [대조 수치](artifacts/deoksugung/scale.json) |
| 경희궁 | 고려대 소장 『서궐도안』, 『궁궐지』, 서울역사박물관과 서울시 조사·보수공사 도면 | [서궐 전사](scripts/estates/gyeonghuigung/) · [자료와 이용 조건](data/gyeonghuigung/references.json) · [대조 수치](artifacts/gyeonghuigung/scale.json) |

`npm run assets`가 경복궁은 `data/`, 새 장면은 [동궐](data/donggwol/)·[덕수궁](data/deoksugung/)·[경희궁](data/gyeonghuigung/) 아래에 `buildings.json`을 만든다. 이 큰 파일은 Git에 넣지 않는다. 새 장면의 각 행에 권역과 궁, 주칸, 단위 m의 평면, 방향과 등급, 존속 여부 및 `source` 근거를 적었다. 문헌으로 이름을 확인하지 못한 곳은 ‘미상’과 위치별 식별자를 썼다. `grounds.json`은 지형과 물길, `entries.json`은 방문점, `walks.json`은 검사 동선과 촬영 위치, `checks.json`은 축척 대조 기준이다. 조각·무늬의 판독 기록은 [조각 대장](data/carvings.md)에 모았다.

## 주요 파일

| 위치 | 내용 |
|:--|:--|
| 경복궁 `data/buildings.json` (자동 생성) | 전각·부속채·문·행각·담·다리·굴뚝 등의 위치, 주칸, 형식, 등급, 존속 여부와 근거 |
| 경복궁 [data/grounds.json](data/grounds.json) | 궁장 중심선, 어도와 마당, 월대, 물길, 연못, 섬, 화계 등 |
| [scripts/plan/](scripts/plan/) · [scripts/coordinates.mjs](scripts/coordinates.mjs) | 도면 판독 원본, 척수표와 측량 도면 치수, 화소·미터 변환 |
| [scripts/estates/](scripts/estates/) · [src/editions/](src/editions/) | 동궐·경운궁·서궐의 전사와 장면별 데이터 연결 |
| [src/render/](src/render/) | 기와와 목구조, 단청과 편액, 석조물, 나무, 산, 물, 빛과 그림자 |
| [src/render/carvings/](src/render/carvings/) | 공유하는 석수와 답도·부조·목각·와당·철물의 형상과 무늬, 워커 초기화 |
| [src/records.ts](src/records.ts) | 배포 시 배치표를 열 단위로 묶고 도면의 밀리미터 좌표를 복원하는 코드 |
| [src/actor/](src/actor/) | 선비의 체형과 복식, 관절과 옷자락 움직임 |
| [src/sections.ts](src/sections.ts) · [src/navigation.ts](src/navigation.ts) | 보행과 렌더링이 공유하는 계단·기단·교량 단면, 충돌 판정 |
| [src/walk.ts](src/walk.ts) · [src/input.ts](src/input.ts) | 키보드·터치 입력과 추적 시점 |
| [src/map.ts](src/map.ts) · [src/ui.ts](src/ui.ts) | 지명과 지도, 방문 지점, 소리 |
| [src/destinations.ts](src/destinations.ts) · [src/directions.ts](src/directions.ts) | 궁내 지명 검색과 길 찾기. 보행 격자와 접근 방향은 [scripts/waypoints.mjs](scripts/waypoints.mjs)에서 생성 |
| [artifacts/](artifacts/) | 화면 기록, 영상과 검증 수치. 이미지와 영상은 작업 폴더에만 보관한다. |

장면에서 **1단위는 1m**다. 광화문 중심이 원점이며 +X가 동쪽, +Z가 남쪽, +Y가 위다. 건물 정면은 남향 0°, 동향 90°다. 도면을 수정할 때는 `scripts/plan/`을 고친 뒤 `npm run data`를 실행한다. `buildings.json`과 `grounds.json`을 직접 편집하면 이 명령을 실행할 때 덮어쓴다. `data/buildings.json`(약 1.7MB)은 git에 넣지 않는다. `npm run dev`, `npm run build`, `npm test`는 시작할 때 건물 목록, 부분 글꼴과 허가문 페이지를 자동으로 준비한다. 원자료 검사를 먼저 할 때는 `npm run assets`를 실행한다.

## 검증과 기록

자동 시험에는 Playwright의 Chromium·WebKit이 필요하다. Mac에서는 기본 브라우저 캐시 `~/Library/Caches/ms-playwright`를 찾으며, `PLAYWRIGHT_BROWSERS_PATH`로 위치를 지정할 수 있다. 이 작업에서 헤드리스 Chromium은 SwiftShader로 렌더링했다. 자세한 측정 환경과 실행되지 않은 시험은 [보고서](REPORT.md)에 구분했다.

### 다섯 궁 공통 검사

`--palace`를 생략하면 경복궁이다. 먼저 배포본을 만들고, `check:dist`에서 얻은 요청 목록으로 `check:size`를 실행한다. 기존 경복궁 결과는 `artifacts/`에, 새 네 궁의 결과는 각 `artifacts/<palace>/`에 기록한다.

```sh
npm run typecheck
npm run build
npm run check:font
for p in gyeongbokgung changdeokgung changgyeonggung deoksugung gyeonghuigung
do
  for check in scale access geometry actor touch carvings directions dist size
  do
    npm run "check:$check" -- --palace="$p" || exit 1
  done
  npm test -- --palace="$p" || exit 1
done
```

- `npm test`는 실제 화살표 입력으로 중심 길을 걷고, 장면의 식별자 전부를 배치표와 맞춘다. 동궐은 숙장문·영안문·주작문을 지나는 양방향과 부용지로 들어가는 길도 걷는다. `npm test -- --palace=changdeokgung --require-webkit`처럼 실행하면 WebKit까지 필수로 검사한다. Mac WebKit과 iPhone Safari 실기 결과는 구별한다.
- `npm run check:touch -- --palace=deoksugung --layout`은 입력과 안전 영역 보정을 그대로 두고 3D 화면의 연속 갱신을 멈춘다. `--layout` 없이 실행하면 일반 산책과 같이 계속 그린다.
- 새 궁에서 길·계단·장애물을 바꾼 경우 `npm run check:access -- --palace=gyeonghuigung --guide`처럼 보행 격자와 접근점을 갱신한 뒤 다시 빌드한다. 동궐의 두 입구는 지형 정보를 공유한다.
- `npm run check:dist`는 배포본을 `/joseon-palaces/`에 연결해 하위 주소·화살표 보행·다른 궁 링크·현판 글꼴·출처를 확인한다. `?test=bench`에서도 일반 산책이 열리고 외부 요청과 다른 장면의 전용 자료가 없어야 한다.

### 궁별 촬영과 측정

아래는 창덕궁의 예다. 나머지 네 주소에도 같은 인수를 쓴다.

```sh
npm run capture -- --palace=changdeokgung
npm run video -- --palace=changdeokgung --window
npm run perf -- --palace=changdeokgung --window --retina
npm run perf -- --palace=changdeokgung --window --phone
npm run startup -- --palace=changdeokgung --window
npm run startup -- --palace=changdeokgung --window --phone
```

`--window`는 한 번에 한 명령씩 실행한다. 터미널에 출력된 일회용 로컬 주소를 Mac Chrome에서 열고 그 탭을 앞에 둔다. 측정할 때는 표시된 DPR에 맞춰 사이트 확대율을 조절한다. 영상은 FFmpeg가 필요하다. `--phone`은 같은 Mac의 휴대폰 크기 모사다.

- `npm run capture -- --palace=changdeokgung --carvings --resume`은 같은 빌드에서 남은 세부 대조 화면을 찍는다. `npm run check:carvings -- --palace=changdeokgung --images`로 대조 자료와 이미지를 검사한다. 원자료는 `reference/donggwol/`과 `reference/deoksugung/`, `reference/gyeonghuigung/`에 따로 보관한다. 검토자용 사진과 비교 화면은 공개 저장소에 넣지 않는다.
- 경복궁은 `artifacts/gyeongbokgung/`에 엔진 분리 전후의 [기준값](artifacts/gyeongbokgung/before.json)과 [비교 결과](artifacts/gyeongbokgung/after.json)가 있다. 같은 컴퓨터에서 수정 전 시험 빌드와 배포본을 보관했다면 `perf`와 `startup`에 각각 `--before --baseline=경로`를 붙여 비교할 수 있다.
- 다섯 궁의 양쪽 크기에서 프레임과 시동 결과가 준비되면 `npm run report:perf`로 두 문서의 측정 표를 갱신한다. `npm run check:repro -- --candidate --reports`로 추가 예정 파일까지 포함한 독립 설치와 빌드, 공개 사본의 링크, 측정 표 재생성을 확인한다.

### 경복궁 기존 검사

```sh
npm run typecheck
npm run build
npm run check:font
npm run check:carvings
npm test
npm run test:live -- --built
npm run check:touch
npm run check:resources -- --built
npm run check:streaming
npm run check:appearance
npm run check:dist
npm run check:size
npm run check:repro -- --lifecycle
```

- `check:size`는 [파일별 원본과 gzip 크기](artifacts/size.json)를 집계한다. `check:carvings`는 [조각의 위치·방향·개수와 형상 공유](artifacts/carving-check.json)를 검사한다. 쌍룡의 두 머리와 여의주, 석단 세 문양의 높이와 기울기를 실제 생성 결과에서 읽는다. 기와는 두 정점 셰이더의 법선과 부조 변위를 검산한다. 외형은 참고 자료와 나란히 대조했다.
- `npm test`는 `.work/dist-test/`에 시험용 페이지를 만든다. `--dev`는 개발 서버를 사용한다. 키보드 종주·충돌·건물 목록·글리프·지도와 검색·두 방향 터치를 검사한다. WebKit이 실행되지 않으면 [브라우저별 결과](artifacts/test.json)에 이유를 남기며 `npm test -- --require-webkit`에서는 실패로 처리한다. Chromium의 두 손가락 입력은 CDP로 보내고 WebKit용 합성 PointerEvent도 따로 검증한다.
- `test:live -- --built`는 [배포본 실시간 보행과 화면 회전](artifacts/live.json)을, `check:touch`는 [가상 안전 영역 8가지](artifacts/safe-area.json)에서 단추·대화상자·출처의 배치를 확인한다. `check:touch -- --built`로 배포본에서도 확인할 수 있다.
- `check:resources -- --built`는 시험용 페이지에서 지도 25곳을 두 바퀴 돌며 [대기 중인 형상과 픽셀 배열](artifacts/resources.json)을 집계하고 경회루·근정전과 3차 수정 지점 세 곳에서 WebGL 복구 전후의 화소를 비교한다. `check:streaming`은 [구역 준비 시간과 지연](artifacts/streaming.json)을 렌더링과 분리해 측정한다. `npm run check:streaming -- --stress`는 한 번에 준비할 시간을 시험에서만 3ms에서 0.35ms로 줄여 [도착 전 준비 상태](artifacts/streaming-stress.json)를 확인한다.
- `npm run check:streaming -- --places`는 [검색 가능한 576곳](artifacts/streaming-places.json)을 남북으로 번갈아 방문한다. 일부 이동은 준비 도중 취소하고 모든 지점에서 도착 즉시 방향을 바꿔 걷는다. 준비가 늦은 구역과 8ms보다 길었던 작업을 구분해 기록한다.
- `check:appearance`는 [열두 화면의 RGB 해시와 형상 수](artifacts/appearance.json)를 비교한다. 같은 장면을 메인 스레드에서 동기 생성한 화면과 워커로 생성한 화면을 비교한다. Mac arm64와 이 프로젝트의 Playwright Chromium·SwiftShader 조합에서 기록했다. 다른 렌더러나 운영체제에서는 글자와 화소가 달라질 수 있다.
- `check:dist`는 `dist/` 전체를 로컬 서버의 `/joseon-palaces/`에 연결해 경복궁 주소의 [자산·보행·공유 정보](artifacts/subpath.json)를 검사한다. `?test=bench`에서도 검사 도구 없이 산책이 이어져야 한다. `check:repro`는 Git 추적 경로만 두 번 복사해 각각 `npm ci`와 빌드를 실행하고 [파일별 SHA-256](artifacts/reproducible.json)을 비교한다. `--lifecycle`은 생성한 도면과 허가문 페이지를 지운 복사본에서 개발 서버와 시험도 확인한다. 새 소스가 아직 추적되지 않은 작업 폴더라면 `npm run check:repro -- --candidate --lifecycle`로 삭제와 추가 후보를 반영한다.
- `check:repro`에 `--reports`를 붙이면 `--lifecycle`까지 실행하고 두 번째 사본에서 용량과 성능 표도 다시 만든다. README·보고서·조각 대장의 내부 링크가 공개 사본에 남는 파일과 문서 제목을 가리키는지도 확인한다. 먼저 검증과 측정을 끝내고 `npm run report:perf`로 두 문서를 갱신해야 한다. 같은 실행 환경에서 궁별 `size.json`, README와 보고서가 바이트 단위로 일치하는지 확인한다. 이번에는 새 코드·대장과 측정 JSON까지 포함해 `npm run check:repro -- --candidate --reports`로 검사했다.

### 경복궁 도면·형상·길 찾기

- `npm run data`는 도면 판독값과 저장한 OSM 자료에서 JSON을 만든다. `check:inventory`, [칸수 비교](data/kan.md)와 `npm run guide`도 실행한다. 장애물·나무·높이를 바꿨다면 보행 격자와 목적지를 다시 만든다.
- `npm run check:scale`은 [축척·외곽](data/scale.md), [36곳 630쌍 거리](artifacts/distances.json)와 [발굴 주간](data/excavation.md)을 비교한다. [네 지점의 재판독](data/position-review.md)에 도면과 현대 위치가 어긋나는 이유를 정리했다. `npm run check:water`는 별도로 제공되는 원도 사진에서 [우물·방지](data/water.md)를 검사한다. `npm run overlay`는 별도로 제공되는 CAD를 평면에 겹친다.
- `npm run check:geometry`와 `npm run check:sightlines`는 [거리별 형상](artifacts/geometry.json), [시야와 통로](artifacts/sightlines.json)를 검사한다. `npm run check:access`, `npm run check:directions`, `npm run check:actor`는 차례로 [문·다리·계단](artifacts/reach.json), [검색과 길 찾기](artifacts/directions.json), [선비의 발과 옷](artifacts/actor.json)을 확인한다.

### 경복궁 성능과 화면 기록

```sh
npm run startup
npm run startup -- --engine=chrome
npm run perf
npm run perf -- --engine=chromium
npm run startup -- --engine=webkit
npm run perf -- --engine=webkit
npm run report:perf
```

- `startup`은 배포본의 [시동·첫 이동·메모리](artifacts/startup.json)를 기록한다. 기본은 헤드리스 Chromium이다. 지도 이동은 작업 시간과 프레임 간격, 지명이 바뀔 때와 GPU 완료 신호를 확인할 때까지의 시간을 구분해 저장한다. 수정 전 배포본이 이 프로젝트 안에 있다면 `--compare --baseline=.work/fix4/base/dist`를 붙여 전후를 비교한다. `--before`는 수정 전만 측정한다. 이 로컬 보관본은 저장소에 포함하지 않는다. `npm run startup -- --engine=chromium --memory-only --compare --trials=5`는 시동 중 JS 힙을 빌드별로 새 프로세스 다섯 개에서 따로 측정한다. 기존 시동 시간과 분리해 같은 파일의 `heapControls`에 남긴다.
- `perf`는 시험용 빌드를 만들고 Chrome을 창 모드로 열고 두 크기로 광화문·근정전 보행, 경회루·내소주방 회전, 향원정 정지 상태를 측정한다. Chrome에서는 흥례문 소맷돌과 답도, 집옥재 쌍룡판, 건청궁 담장과 자경전 꽃담 앞 다섯 자리도 따로 측정한다. [DPR 2](artifacts/perf-chrome-retina.json)와 [DPR 3](artifacts/perf-chrome-phone.json) 원자료에는 실제 버퍼와 프레임별 수치가 들어 있다. 작은 화면은 Mac에서 모사했다. 이번 Mac WebKit 성능은 미측정이다.
- Chrome이 이미 열려 있다면 `npm run startup -- --window`, `npm run perf -- --window`도 쓸 수 있다. 터미널에 나온 일회용 로컬 주소를 Chrome에서 열고 표시된 DPR이 되도록 사이트 확대율을 조정한다. 측정 탭을 앞에 둔다. 프레임 비교에는 `npm run perf -- --window --before`로 보관한 시험용 빌드(`.work/fix4/base/dist-test`)도 실행한다. 완료 문구가 뜨면 배율을 원래대로 되돌린다.
- `npm run perf -- --walk`는 광화문 안에서 신무문까지 모든 화면을 그리며 구역 전환을 반복하는 가속 시험이다. 경로 계산을 마친 뒤 Shift와 위쪽 화살표로 걷는다. `--window`와 함께 쓸 수 있다.
- `npm run report:perf`는 측정 당시의 HTML과 진입 JS를 현재 배포용·시험용 빌드와 대조하고, 원자료에서 프레임 통계를 다시 계산해 보고서와 이 문서의 표를 갱신한다. 메모리는 시간 측정과 별도로 페이지와 워커가 만든 배열을 관찰한다. 두 쪽에서 센 전송 버퍼는 한 번만 합산한다.
- `npm run verify:mac`은 빌드·두 브라우저 필수 시험·Mac WebKit 시동 및 두 화면의 측정·보고서 갱신을 차례로 수행한다. 동일한 Mac에서 이미 실행 중인 Playwright WebKit 서버를 쓸 때는 `PALACE_WEBKIT_WS`로 로컬 연결 주소를 지정할 수 있다.
- `npm run capture -- --built`는 시험용 빌드에서 [화면 목록](artifacts/stills.json)과 원본·화면 모음·로컬 갤러리를 만든다. 참고 조감도가 있으면 좌우 비교도 만든다. `npm run gallery`로 목록과 모음만 갱신할 수 있다. `npm run video -- --built`는 FFmpeg의 libvpx-vp9와 ffprobe로 무음 산책 영상을 만든다. `--proof`를 더하면 구간별 시안을 만든다.

### 조각 대조표

**집옥재·건청궁·자경전·교태전**은 로컬 `artifacts/carvings/fix3/index.html`에서 비교한다. 목록에서 시점을 고른 뒤 사진을 좌우로 밀거나 ‘나란히 보기’를 누른다. 사진 아래 조절 막대는 방향키와 Home·End로도 움직일 수 있다. ‘참고 자료와 대조’를 누르면 같은 부재의 실물 자료로 이동한다. 대조표의 ‘수정 전후’는 해당 부재의 근접 화면을 연다.

- **528**은 집옥재 쌍룡이다. ‘터치 모사 세로’와 ‘터치 모사 가로’에는 선비와 조작부도 보인다. **529~530**은 계단과 판석의 배치, **531~532**는 장대석 연꽃이다.
- **533~534**는 담장 기와가 햇빛을 받는 쪽이다. 기와를 고르면 밝기 변화만 8배로 키운 그림을 별도로 열 수 있다. 회색 바탕에서 밝아진 부분은 희게, 어두워진 부분은 검게 보인다.
- `.work/fix3/before/dist-test`에 수정 전 시험용 빌드가 있으면 `npm run capture -- --carvings --before-after`로 다시 만든다. 전후 촬영 자체에는 참고 사진이 필요 없다.

**흥례문의 2차 수정 전후**는 작업 폴더의 `artifacts/carvings/iphone/index.html`에서 비교한다. ‘소맷돌 세로’, ‘소맷돌 가로’, ‘봉황 답도’ 세 장면을 같은 위치와 각도로 촬영했다. **겹쳐 보기**를 누르면 손가락이나 마우스로 사진을 좌우로 밀어 비교할 수 있다. 키보드로는 경계선을 선택하고 방향키를 누른다. 이 비교는 수정 전 빌드를 보관한 작업 폴더에만 있다.

`artifacts/carvings/index.html`을 열고 [대장 48항목](data/carvings.md#항목별-화면-번호)에서 고르거나 **흥례문**, **003** 등으로 검색한다. 왼쪽은 참고 자료, 가운데는 조각의 세부나 배치, 오른쪽은 보행 거리 화면이다. 세 자리 숫자를 입력하면 해당 화면 하나만 나온다. ‘참고 원본’은 로컬 파일을, ‘출처 ↗’는 자료가 있는 외부 사이트를 새 탭에서 연다. 세부와 눈높이 화면은 원본 크기로도 볼 수 있다. 높은 지붕 등 세로 화각 30° 미만의 화면은 같은 자리에서 54°로 본 모습도 넣었다. 육축계단·누상·궁장 밖은 별도로 표시한 조사용 시점이다. 휴대폰 크기로 모사한 흥례문과 집옥재의 촬영 위치·해상도는 [일반 촬영 목록](artifacts/stills.json)에 있다.

```sh
npm run capture -- --carvings=heung --quick --render-only
npm run capture -- --carvings
npm run capture -- --carvings --resume
```

- 첫 줄은 참고 자료 없이 흥례문 네 장면을 축소 촬영한다. `--carvings=heung,geun`처럼 [촬영 이름](scripts/carving-views.mjs)의 시작 부분을 쉼표로 구분한다. `--render-only`는 장면만, `--quick`은 704×550으로 촬영하고 각각 별도 하위 폴더에 쓴다.
- 둘째 줄은 전체 비교 534쌍을 만든다. [목록](data/carving-sources.md)의 자료가 `reference/carvings/`에 있어야 한다. 세 번째 줄은 같은 빌드와 촬영 조건에서 남은 작업을 이어 간다. 태양 그림자는 이동 중 일정 거리까지 앞 시점의 결과를 쓴다. 일부만 골라 촬영하거나 중간부터 재개하면 먼 배경의 그림자가 조금 다를 수 있다. 화소 단위 대조에는 같은 촬영 순서를 사용한다. 원자료와 비교 결과는 저장소와 배포본에서 제외한다.

## 경복궁의 이전 수정 기록

광화문 앞 월대에서 출발해 선비의 걸음으로 고종 연간의 경복궁을 둘러보는 3차원 웹 산책이다. 『북궐도형』에 남은 동궁과 궐내각사, 선원전·태원전 권역, 소주방, 북쪽의 건청궁과 집옥재까지 걸어서 갈 수 있다. 궁궐의 북쪽 경계는 신무문이다.

[복원·검증 보고서](REPORT.md) · [화면 기록 목록](artifacts/stills.json) · [도면·현대 좌표 비교](data/scale.md) · [조각과 실측 근거](data/carvings.md)

### 3차 수정

지도에서 **집옥재**로 간 뒤 정면 계단의 가운데 길을 따라 올라가 보자. 판석에서 한 걸음 옆으로 비켜 아래를 보면 두 용의 머리 사이에 여의주가 보인다. 마당에서 계단 옆으로 가면 월대 위아래를 두른 연꽃 띠와 귀에서 이어지는 돌림띠를 볼 수 있다.

- [집옥재 답도와 장대석](data/carvings.md#34-집옥재-계단)에 경사면 길이 720mm, 폭 557mm의 쌍룡판 한 장과 그 아래 넝쿨을 새겼다. 2차에서 다른 궁궐에 관한 조건을 경복궁에 적용한 오류를 고쳤다. 새김 깊이와 연꽃의 반복 수는 추정이다.
- 건청궁 담장과 자경전 꽃담에서 기울어진 기와 끝이 빛을 받는 방향을 바로잡았다. [정점 셰이더 검사](scripts/tile-normals.mjs)는 조명과 그림자 양쪽을 확인한다.
- [수정 전후 촬영 기록](artifacts/carving-comparison.json)에는 위치와 시선을 지정한 29개 시점과 선비가 보이는 집옥재 터치 모사 두 화면이 있다. 원본과 참고 사진은 [로컬 대조표](#조각-대조표)에서 볼 수 있다.
- 2026년 12월 17일 부모가 샌드박스 밖에서 실행한 [수정 직전 Mac WebKit 기능 시험](artifacts/before-fix3/test.json)은 두 방향의 터치 검사를 통과했다. [이 작업 환경의 실행 기록](REPORT.md#검증)과 구분했다. WebKit 성능과 iPhone 실기는 미측정이다.

### 2차 수정에서 달라진 곳

흥례문 남쪽의 어도 끝에서 계단 한쪽으로 비켜서면 소맷돌에 엎드린 짐승의 앞발부터 비늘과 꼬리까지 보인다. 가운데로 돌아와 시선을 아래로 기울여 봉황 두 마리의 부리와 꼬리깃을 찾고, 영제교 건너 근정문과 근정전의 위아래 답도를 비교해 볼 수 있다. 근정전 월대를 한 바퀴 돌면 방향에 따라 사신상과 십이지상의 자세가 바뀐다.

- [경복궁 조각 대장 1~48항목](data/carvings.md)에 수정 전 모습과 위치, 근거, 적용 치수와 남은 차이를 적었다. 고종 때 부재가 남아 있으면 그 부재를, 없으면 옛 사진과 복원품 순으로 대조했다. [실측도와 유리건판 등 개별 출처](data/carving-sources.md)에서 비교 화면 번호를 찾을 수 있다.
- 영제교 석수·천록과 광화문 해치, 향로와 드므, 경회루 난간, 자경전·아미산 굴뚝과 꽃담, 지붕 위 잡상·취두, 현판과 창살을 고쳤다. 경회루 동쪽 세 문과 문 뒤의 마당 높이도 바로잡았다. 낮은 원지문을 지날 때 선비가 몸을 굽힌다.
- **해석의 한계**가 있다. 자료에 따라 근정문 소맷돌은 용 또는 해태로 불린다. [사진과 적용 근거](REPORT.md#2차-수정)를 따라 앞발과 코 위 돌기, 갈기와 비늘을 살렸다. 서십자각 석수의 이건 시기, 소실 전각의 장식과 색은 불확실하다. 개별 석재의 마모와 손상까지 일치하지 않는다.

### 3차 수정 전후의 성능과 용량

| Apple M4 Mac · Chrome 창 모드 | 수정 전 | 수정 후 |
|:---|---:|---:|
| 첫 화면 압축 바이트 | 781,438 | 787,290 |
| 배포본 전체 압축 바이트 | 855,011 | 860,863 |
| 다섯 곳 평균 fps · 2125×1392 | 59.90 | 59.89 |
| 다섯 곳 평균 fps · 786×1704 | 59.92 | 59.91 |
| 첫 장면 중앙값 (ms) | 1,835.3 | 1,807.8 |
| 첫 이동 중앙값 (ms) | 1,883.4 | 1,866.5 |
| 지도 이동 중 가장 긴 연속 작업 (ms) | 52.2 | 52.3 |
| WebGL 할당 추정 최대 (MiB) | 271.0 | 273.7 |

시동은 큰 화면에서 전후 세 번씩, 지도 이동은 30번씩 측정했다. 두 화면 크기 모두 같은 Mac의 Chrome에서 쟀다. Mac WebKit 성능과 iPhone 실기 성능은 미측정이다. 압축 크기는 WOFF2 원본과 나머지 파일별 gzip 6단계의 합이다. [파일별 크기](artifacts/before-fix4/size.json)와 [프레임·시동·메모리 결과](REPORT.md#경복궁-3차-성능)를 참고하면 된다.

## 출처와 이용 조건

산책 안내(H)의 **출처**에서도 확인할 수 있다. 글꼴 허가문은 사이트 안에서 읽을 수 있고 원본 텍스트도 내려받을 수 있다.

위 [궁별 자료](#궁별-자료)에서 전사본과 근거를 찾을 수 있다. [동궐](data/donggwol/references.json), [경운궁](data/deoksugung/references.json), [서궐](data/gyeonghuigung/references.json)의 자료 대장은 원본 주소와 파일별 이용 조건을 기록한다. 그림 자체의 연대와 소장처 촬영본의 이용 조건을 구분했다. 허가 조건이 확인되지 않은 사진은 로컬 대조용이다.

### 경복궁 근거 자료

- **북궐도형 원본**은 서울대 규장각한국학연구원 소장 [奎貴9978](https://upload.wikimedia.org/wikipedia/commons/3/34/%EB%B6%81%EA%B6%90%EB%8F%84%ED%98%95.jpg)로 퍼블릭 도메인이다.
- **북궐도형 CAD 도면**을 썼다. 이 저작물은 문화재청(현 국가유산청)이 2002년 작성하여 공공누리 제1유형으로 개방한 「사적 제117호 경복궁 광화문 및 기타권역 복원정비계획 기술용역 (도면) 북궐도형」을 이용했다. 원 출처는 문화재원형기록정보시스템이며 [위키미디어 공용](https://commons.wikimedia.org/wiki/File:%EB%8F%84%EB%A9%B4_%EC%82%AC%EC%A0%81_%EC%A0%9C117%ED%98%B8_%EA%B2%BD%EB%B3%B5%EA%B6%81_%EA%B4%91%ED%99%94%EB%AC%B8_%EB%B0%8F_%EA%B8%B0%ED%83%80%EA%B6%8C%EC%97%AD_%EB%B3%B5%EC%9B%90%EC%A0%95%EB%B9%84%EA%B3%84%ED%9A%8D_%EA%B8%B0%EC%88%A0%EC%9A%A9%EC%97%AD_(%EB%8F%84%EB%A9%B4)_%EB%B6%81%EA%B6%90%EB%8F%84%ED%98%95.jpg)에서 내려받을 수 있다. 평면을 판독해 좌표·치수로 변환했다.
- 건축 치수는 국립고궁박물관 국역 [『궁궐지』](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&start=212), [국가유산 디지털서비스](https://digital.khs.go.kr/) 궁궐건축 실측도, 국립문화재연구소 경복궁 [침전지역·흥복전지·함화당 및 집경당 행각지](data/excavation.md)와 [소주방지](https://portal.nrich.go.kr/kor/originalUsrView.do?info_idx=309&menuIdx=1046) 발굴조사보고서를 대조했다. [치수 판독 메모](data/measurements.md)에서 실측과 추정을 구분했다. 궁능유적본부 사진과 제공된 조감도는 외관 검토에만 썼다.
- 조각에는 문화재청 『근정전 보수공사 및 실측조사보고서』(2003), 국립중앙박물관 유리건판, 국립고궁박물관과 국립문화유산연구원 기록 등을 대조했다. 국가유산청 [국보 경복궁 근정전 드므](https://www.data.go.kr/data/15135219/fileData.do)(2024, 공공누리 제1유형)는 비례를 확인하는 데 썼다. [이용 경위와 형상 근거](data/carvings.md#24-하월대-동서-드므)를 기록했다.

### 공통 자료와 글꼴

- 봉우리 위치·높이와 현대 건물 대조 자료는 [© OpenStreetMap contributors, ODbL 1.0](https://www.openstreetmap.org/copyright)이다. [원자료](data/)와 질의문을 함께 보관한다.
- 현판·주련·품계석과 지명에는 [LXGW WenKai KR Medium v0.902](https://github.com/lxgw/LxgwWenkaiKR/releases/tag/v0.902)에서 추린 WOFF2를 쓴다. © 2025–2026 The LXGW WenKai Project Authors, The Klee Project Authors. [SIL Open Font License 1.1 전문](public/fonts/OFL.txt)과 [출처·원본 해시·문자 목록](artifacts/font.json)을 포함했다.
- 동궐의 摛·碄, 덕수궁의 阼, 경희궁의 賾은 [LXGW WenKai Medium v1.530](https://github.com/lxgw/LxgwWenKai/releases/tag/v1.530)에서 웹용으로 추렸다. © 2021–2026 LXGW, © 2020 The Klee Project Authors. [SIL OFL 1.1과 추가 허가](public/fonts/WenKai-OFL.txt)를 포함했다.
- 오픈소스 라이브러리(three.js, polygon-clipping 등, MIT)의 라이선스 전문은 [public/THIRD_PARTY_LICENSES.txt](public/THIRD_PARTY_LICENSES.txt)에 있고 배포본에도 들어간다.
- 형상·무늬·소리는 코드로 만들었다. 외부 텍스처·3D 모형·HDRI를 배포하지 않는다. 참고 이미지와 검토용 비교 화면·영상은 공개 빌드에 포함하지 않는다.
