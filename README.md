# 조선 궁궐 걷기 (joseon-palaces)

옛 도면을 바탕으로 실제 축척(1단위 = 1m)으로 복원한 조선 궁궐을 양반 캐릭터로 걸어 다니는 웹 3D입니다. Three.js + TypeScript + Vite.

- 사이트: https://yong2bba.github.io/joseon-palaces/
- 데스크톱은 방향키, 모바일은 화면 안 방향키로 걷습니다.

## 궁궐

| 폴더 | 내용 | 주소 |
|:--|:--|:--|
| [`gyeongbokgung/`](gyeongbokgung/) | 고종 연간 경복궁. 『북궐도형』 기준 56구역 2,350건 | [/gyeongbokgung/](https://yong2bba.github.io/joseon-palaces/gyeongbokgung/) |
| 〃 | 창덕궁. 『동궐도』(1826~1830년경) 기준, 후원 포함. 창경궁과 한 장면 | [/changdeokgung/](https://yong2bba.github.io/joseon-palaces/changdeokgung/) |
| 〃 | 창경궁. 『동궐도』 기준, 홍화문 출발 | [/changgyeonggung/](https://yong2bba.github.io/joseon-palaces/changgyeonggung/) |
| 〃 | 덕수궁(경운궁). 대한제국 1910년경 | [/deoksugung/](https://yong2bba.github.io/joseon-palaces/deoksugung/) |
| 〃 | 경희궁. 『서궐도안』(1829년경) 기준 | [/gyeonghuigung/](https://yong2bba.github.io/joseon-palaces/gyeonghuigung/) |

다섯 궁궐은 `gyeongbokgung/` 폴더의 공용 프로젝트 하나에서 함께 빌드됩니다(폴더 이름은 기존 주소 유지를 위해 그대로 둠).

각 폴더의 `README.md`에 실행 방법, `REPORT.md`에 복원 근거와 검증 결과, 출처와 이용 조건이 있습니다.

## 배포

`main`에 푸시하면 GitHub Actions(`.github/workflows/pages.yml`)가 공용 프로젝트를 한 번 빌드해 `dist/`를 사이트 루트에 펼치고, 루트 `index.html`(궁궐 선택 화면)을 덮어 GitHub Pages에 올립니다.

## 출처와 라이선스

궁궐별 README의 「출처와 이용 조건」과 사이트 안 '출처'를 따릅니다. 북궐도형 CAD 도면은 문화재청(현 국가유산청)이 공공누리 제1유형으로 개방한 자료이고, 글꼴은 SIL Open Font License 1.1, 번들한 오픈소스 라이브러리는 MIT 등입니다. 이 저장소 자체의 코드 라이선스는 아직 정하지 않았습니다.
