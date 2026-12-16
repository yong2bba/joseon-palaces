# 『궁궐지』 칸수와 도형의 대조

국립고궁박물관 국역 [『궁궐지』 경복궁](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=212&um=s)의 칸수와 [판독 원자료](../scripts/plan/)에서 생성한 배치 목록(`data/buildings.json`)을 대응시킨 표다. 쪽수는 전자책 뷰어 기준이며 링크로 해당 펼침면을 열 수 있다.

- 식별 가능한 289개 비교 단위에 중복 없이 557행을 대응시켰다. 기록 합계 4,640.5칸, 모델 합계 4,589.25칸이다. 이 중 242건은 두 값이 같고 47건에 차이가 있다. 단위별 차이의 절댓값은 총 95.75칸이다.
- 설계 과정에서 인용한 원자료와 재대조하므로 독립적인 정확도 평가는 아니다. 전각·부속채·행각 일부를 포함하며, 전체 7,225칸과 비교할 때는 [전수 집계](inventory.md)를 보아야 한다. 익각을 포함하는지, 행각과 붙은 모서리를 어디서 끊는지에 따라 당호별 합계는 달라질 수 있다.
- 한 행의 모델 칸수는 주칸 수의 곱 또는 퇴칸 등 별도 면적 kan이다. 배치 항목은 건물 목록 id다. 지명 이외의 설명은 대응 방법이나 차이가 난 이유다. “지금은 없다”는 기록과 도형이 다를 때에는 북궐도형을 우선했다. 상세 예외는 [판독 기록](measurements.md)에 있다.

| 뷰어 | 비교 단위 | 기록 | 모델 | 차이 | 배치 항목과 주의점 |
|--:|:--|--:|--:|--:|:--|
| [213](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=212&um=s) | 근정전 | 25 | 25 | 0 |  |
| [213](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=212&um=s) | 근정문 | 6 | 6 | 0 |  |
| [213](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=212&um=s) | 융문루 | 4 | 4 | 0 |  |
| [213](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=212&um=s) | 융무루 | 4 | 4 | 0 |  |
| [213](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=212&um=s) | 근정문 좌우 월랑 | 60 | 60 | 0 | 근정전-행각-002 / 월화문 / 일화문 / 근정전-행각-005 (일화문·월화문 포함) |
| [213](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=212&um=s) | 근정전 동행각 | 84 | 84 | 0 | 근정전-행각-011 / 계인문 / 근정전-행각-013 / 근정전-문-014 / 근정전-행각-015 (회랑 속 문 포함) |
| [213](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=212&um=s) | 근정전 서행각 | 84 | 84 | 0 | 근정전-행각-006 / 협의문 / 근정전-행각-008 / 근정전-문-009 / 근정전-행각-010 (회랑 속 문 포함) |
| [214](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=214&um=s) | 흥례문 | 6 | 6 | 0 |  |
| [214](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=214&um=s) | 유화문 | 6 | 6 | 0 |  |
| [214](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=214&um=s) | 기별청 | 4 | 4 | 0 |  |
| [214](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=214&um=s) | 흥례문 좌우행각 | 60 | 60 | 0 | 정색·마색 / 결속색 (마당의 정면 15칸씩. 모서리 두 칸씩은 아래 양옆 행각과 묶음) |
| [214](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=214&um=s) | 흥례문 동행각 | 50 | 54 | +4 | 흥례문-행각-005 / 흥례문-행각-012 / 덕양문 / 흥례문-행각-014 / 수각-2 / 흥례문-행각-015 (남동 모서리 4칸까지 포함) |
| [214](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=214&um=s) | 흥례문 서행각 | 38 | 38 | 0 | 흥례문-행각-002 / 배설방 / 수각 / 내병조 |
| [215](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=214&um=s) | 광화문 | 6 | 6 | 0 |  |
| [215](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=214&um=s) | 사정전 | 15 | 15 | 0 |  |
| [215](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=214&um=s) | 광화문 동쪽 수문장청·군사방 | 6.5 | 6.5 | 0 | 수문장청-2 / 군사방 |
| [215](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=214&um=s) | 광화문 서쪽 수문장청 | 9 | 9 | 0 | 수문장청 (도형을 우선. 서측 군사방은 구분되지 않음) |
| [215](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=214&um=s) | 영군 직소 | 15 | 15 | 0 | 초관처소 / 영군직소 (같은 행랑에 붙은 두 직소) |
| [215](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=214&um=s) | 용성문 | 2 | 3 | +1 |  (주 11에 설명된 증축 뒤 도형은 정면 3칸) |
| [216](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=216&um=s) | 만춘전 | 24 | 24 | 0 |  |
| [216](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=216&um=s) | 천추전 | 24 | 24 | 0 |  |
| [216](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=216&um=s) | 사정문 | 4.5 | 4.5 | 0 |  |
| [216](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=216&um=s) | 사정문 좌우행각 | 45 | 45 | 0 | 사정전-행각-002 / 사정전-행각-003 |
| [216](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=216&um=s) | 사정전 동행각 | 28 | 28 | 0 | 연태문 / 건인각 / 사현문 |
| [216](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=216&um=s) | 사정전 서행각 | 28 | 28 | 0 | 사정전-문-004 / 협선당·용신당 / 숭현문 |
| [216](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=216&um=s) | 강녕전 | 55 | 55 | 0 |  |
| [217](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=216&um=s) | 연생전 | 28 | 28 | 0 |  |
| [217](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=216&um=s) | 응지당 | 15 | 12 | -3 |  (원도·CAD 및 1995 침전지역 발굴보고서 323쪽을 따라 4×3. 궁궐지에는 5×3) |
| [217](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=216&um=s) | 연길당 | 15 | 12 | -3 |  (원도·CAD 및 1995 침전지역 발굴보고서 323쪽을 따라 4×3. 궁궐지에는 5×3) |
| [217](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=216&um=s) | 경성전 | 24 | 28 | +4 |  (같은 기록에 정면 7칸·측면 4칸이 함께 있어 도형과 주간 수를 따름) |
| [217](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=216&um=s) | 강녕전 서행각 | 19.5 | 19.5 | 0 | 의안당·건상당 / 내성문 / 의안당·건상당-2 |
| [217](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=216&um=s) | 강녕전 동행각 | 29 | 21.5 | -7.5 | 수경당·계광당·흥안당 / 지도문 / 수경당·계광당·흥안당-2 / 계광당 남접칸 (지도문에서 연태문 직전. 도형의 주열과 당호 경계 추정) |
| [217](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=216&um=s) | 강녕전 남행각 | 53.75 | 52.5 | -1.25 | 향오문 / 건의당·연소당 / 용부문 / 건의당·연소당-2 / 청심당 / 안지문 / 청심당-2 (향오문 포함. 동서 퇴칸 구분 차이) |
| [218](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=218&um=s) | 교태전 | 36 | 36 | 0 |  |
| [218](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=218&um=s) | 원길헌 | 10 | 10 | 0 |  |
| [218](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=218&um=s) | 함원전 | 24 | 24 | 0 |  |
| [218](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=218&um=s) | 함홍각 | 13 | 13 | 0 | 함홍각 / 함홍각 북익 |
| [218](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=218&um=s) | 건순합 | 14 | 14 | 0 | 건순합 / 건순합 북동익 / 건순합 북채 |
| [218](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=218&um=s) | 교태전 동행각 | 10.25 | 10.5 | +0.25 | 체인당 / 만통문 / 체인당-2 (모서리 반의반 칸 미분리) |
| [218](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=218&um=s) | 교태전 서행각 | 10.25 | 9 | -1.25 | 내순당 / 재성문 / 내순당-2 (함홍각 옆 별도 연결부 제외) |
| [218](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=218&um=s) | 교태전 남행각 | 32.5 | 27 | -5.5 | 보의당 / 양의문 / 승순당 (양의문 양쪽. 원길헌 모서리는 따로 계산) |
| [219](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=218&um=s) | 흠경각 | 24 | 24 | 0 |  |
| [219](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=218&um=s) | 침채고 | 9.5 | 9.5 | 0 |  |
| [219](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=218&um=s) | 함원전·흠경각 서행각 | 32 | 32 | 0 | 융화당 / 대재문 / 함원전 서행각 자선당 / 자선당 동익 (원도 20주간×1.5와 남쪽 꺾인 2칸. 함홍문은 경회지 동담으로 구분) |
| [219](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=218&um=s) | 흥복전 | 40 | 40 | 0 | 흥복전 / 흥복전 침방 (주 15의 동북쪽 침방 4칸 포함. 서쪽 누마루 만의루는 본채 안) |
| [219](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=218&um=s) | 흥복전 서복도 | 4 | 4 | 0 |  |
| [219](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=218&um=s) | 흥복전 서행각 | 24 | 24 | 0 | 흥복전-서행각-009 / 적경문 / 계향당 / 선의문 / 흥복전-서행각-013 / 수다문 / 흥복전-서행각-015 / 흥복전-서행각남익-016 (발굴조사보고서의 남쪽 돌출 3칸과 꺾이는 모서리 포함) |
| [219](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=218&um=s) | 흥복전 북내행각 | 22 | 22 | 0 | 흥복전-북행각-004 / 광순문 / 태지당·홍안당 / 상화문 / 흥복전-북행각-008 (양끝 모서리와 광순문·상화문 포함) |
| [219](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=218&um=s) | 흥복전 동행각 | 8 | 8 | 0 | 흥복전-동행각-017 (북쪽 모서리는 북행각에 포함) |
| [219](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=218&um=s) | 흥복전 중행각 | 24 | 24 | 0 | 중행각 / 경소문 / 중행각-2 / 숭광문 / 중행각-3 |
| [219](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=218&um=s) | 흥복전 북행각 | 34.5 | 34.5 | 0 | 흥복전 북행각 / 수후문 / 흥복전 북행각-2 |
| [220](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 광원당·회광당 | 51.5 | 50 | -1.5 | 회광당 / 일신문 / 광원당 / 광원당 곳간 (원도 한 줄과 남쪽 庫 4칸 포함. 서쪽 모서리는 서중행각에서 집계) |
| [220](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 광원당 북쪽 소주방 | 61 | 62 | +1 | 광원당-북소주방-025 / 몽화문 / 광원당-북소주방-027 / 광원당-북소주방-028 / 광원당-북소주방-029 / 광원당-북소주방-030 / 광원당-북소주방-031 (今無. 남아 있을 당시의 CAD 주열 31×2, 세 문 포함) |
| [220](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 다경합 | 10 | 10 | 0 |  (今無 표시. 원도 5×2, 전면 가운데 세 주간의 퇴 포함) |
| [220](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 다경합 남행각 | 7 | 7 | 0 | 다경합 남행각 / 시총문 / 다경합 남행각-2 (원도 4번째 門) |
| [220](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 다경합 북행각 | 8 | 8 | 0 |  |
| [220](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 서외행각 | 52 | 52 | 0 | 광원당-행각-032 / 선보문 / 광원당-행각-034 / 수인문 / 광원당-행각-036 (선보문·수인문 포함) |
| [221](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 창차비 | 9 | 9 | 0 | 창차비 / 시오문 (원도 동쪽 끝 문 포함. 서쪽 모서리 주간은 서외행각에 포함) |
| [221](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 창차비 남행각 | 6 | 6 | 0 |  |
| [221](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 개이문 | 1 | 1 | 0 |  |
| [220](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 안창문 원역처소 | 6.5 | 6.5 | 0 | 안창문 원역처소 / 원역처소 동익 (만시문 동쪽 추정) |
| [220](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 장방 | 29 | 28 | -1 | 장방 북채 / 원역처소·장방-행각-005 / 원역처소·장방-행각-006 / 원역처소·장방-문-007 / 원역처소·장방-행각-008 / 원역처소·장방-행각-010 (수인문 서쪽의 동편 마당으로 비정) |
| [220](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 서쪽 원역처소 | 23.5 | 22.5 | -1 | 원역처소 서채 / 원역처소·장방-행각-002 / 원역처소·장방-행각-003 (보방문 동편의 세 채로 비정) |
| [221](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 집경당 | 28.5 | 28.5 | 0 | 집경당 / 집경당 북익 / 집경당 서익 (9×2.5와 서북 4칸, 서남 2칸) |
| [221](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 함화당 | 17 | 17 | 0 | 함화당 / 함화당 서익 / 함화당 동익 |
| [221](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 함화당 복도 | 3 | 3 | 0 |  |
| [221](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 예성문 | 1 | 1 | 0 |  |
| [221](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 영훈당 | 18 | 18 | 0 |  |
| [221](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 함화당 서행각 | 8 | 7 | -1 | 함화당 서행각 / 진덕문 (발굴 8칸 중 남서쪽 모서리는 외행각에 포함) |
| [221](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 함화당 남행각 | 11 | 11 | 0 | 함화당 남행각 / 승광문 / 함화당 남행각-2 (다섯 번째 門) |
| [221](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 함화당 외행각 | 13 | 13 | 0 |  (모서리 두 칸 포함. 발굴 결과 가운데 11칸) |
| [221](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 집경당 서행각 | 5 | 6 | +1 | 집경당 서행각 / 백상문 / 집경당 서행각-2 (남행각과의 교차부 한 칸을 여기서 집계) |
| [221](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 집경당 남행각 | 10 | 10 | 0 | 집경당 남행각 / 향명문 / 집경당 남행각-2 (동쪽 모서리 포함) |
| [221](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 집경당 동행각 | 6 | 6 | 0 | 집경당 동행각 / 봉양문 (봉양문 포함. 이전 시기 유구는 5칸) |
| [221](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=220&um=s) | 장안당 | 27 | 27 | 0 | 장안당 / 정화당 / 추수부용루 |
| [222](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=222&um=s) | 곤녕합 | 16 | 16 | 0 | 곤녕합 / 정시합 / 옥호루 |
| [222](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=222&um=s) | 곤녕합 서복도 | 6 | 6 | 0 |  |
| [222](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=222&um=s) | 복수당 | 10.5 | 10.5 | 0 | 복수당 / 건청궁-문-051 (서단 통로 포함) |
| [223](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=222&um=s) | 각감청 | 60 | 56 | -4 | 각감청-북고-001 / 각감청-북동고-002 / 각감청-행각-003 / 각감청 / 각감청-행각-006 / 각감청-서행각-007 / 각감청-서행각문-008 / 각감청-서행각-009 / 각감청-행각-010 / 각감청-행각-011 (옆 담 일각문 제외. 원도에서 확인한 북쪽 곳간 두 채 포함) |
| [223](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=222&um=s) | 집옥재 | 20 | 20 | 0 |  |
| [223](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=222&um=s) | 집옥재동복도 | 2 | 2 | 0 |  |
| [223](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=222&um=s) | 팔우정동복도 | 2 | 2 | 0 |  |
| [223](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=222&um=s) | 보현당 | 15 | 15 | 0 |  |
| [223](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=222&um=s) | 가회정 | 10 | 10 | 0 |  |
| [223](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=222&um=s) | 건선문 | 3 | 3 | 0 |  |
| [223](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=222&um=s) | 광림문 | 3 | 3 | 0 |  |
| [223](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=222&um=s) | 협길당 | 19 | 19 | 0 | 협길당 / 협길당 동익 |
| [223](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=222&um=s) | 건선문 남쪽 곳간 | 54 | 54 | 0 | 창고-3 |
| [223](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=222&um=s) | 평락문 북쪽 곳간 | 32 | 32 | 0 | 곳간 |
| [224](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=224&um=s) | 신무문 | 6 | 6 | 0 |  |
| [224](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=224&um=s) | 유형문 | 1 | 1 | 0 |  |
| [224](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=224&um=s) | 태원전 | 20 | 20 | 0 |  |
| [224](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=224&um=s) | 영사재 | 14 | 14 | 0 |  |
| [224](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=224&um=s) | 신무문 수문장청·군사방 | 6.5 | 6.5 | 0 | 수문장청-4 / 군사방-3 |
| [224](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=224&um=s) | 태원전 앞 복도 | 7.5 | 7.5 | 0 | 복도 |
| [224](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=224&um=s) | 공묵재 | 7.5 | 7.5 | 0 |  |
| [224](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=224&um=s) | 경사합·유정당 | 8 | 8 | 0 |  |
| [224](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=224&um=s) | 세답방 | 13.5 | 13.5 | 0 |  |
| [225](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=224&um=s) | 숙문당 | 4.5 | 4.5 | 0 |  |
| [225](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=224&um=s) | 회안전 | 9 | 9 | 0 |  |
| [225](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=224&um=s) | 회안전 북행각 | 20.25 | 19.5 | -0.75 | 회안전-행각-010 (북동 모서리까지 정면 13칸. 반의반 칸 미분리) |
| [225](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=224&um=s) | 회안전 동행각 | 27.5 | 22.5 | -5 | 회안전-행각-011 (북·남행각에 넣은 모서리 제외. 사이 15칸에 측면 한 칸 반을 적용) |
| [225](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=224&um=s) | 회안전 남행각 | 13 | 13 | 0 | 회안전-행각-015 / 장유문 / 회안전-행각-017 |
| [225](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=224&um=s) | 회안전 뒷복도 | 2 | 2 | 0 | 회안전-행각-013 |
| [225](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=224&um=s) | 회안전 앞복도 | 7 | 7 | 0 | 회안전-행각-014 |
| [225](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=224&um=s) | 숙문당 남쪽 세답방 | 11.5 | 10.5 | -1 | 서측세답방 (도형 북쪽 7주간에 측면 한 칸 반) |
| [226](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 문경전 | 9 | 9 | 0 |  |
| [226](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 흥청문 | 3 | 3 | 0 |  |
| [226](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 청목문 | 3 | 3 | 0 |  |
| [226](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 회안전 수궁 | 4 | 4 | 0 | 회안전수궁 |
| [226](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 문경전 수궁 | 5 | 5 | 0 | 수궁 |
| [226](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 문경전 뒷복도 | 2 | 2 | 0 | 문경전-행각-037 |
| [226](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 문경전 앞복도 | 8 | 8 | 0 | 문경전-행각-038 |
| [226](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 문경전 북행각 | 24 | 24 | 0 | 문경전-행각-039 / 문경전-문-040 / 문경전-행각-041 |
| [226](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 문경전 서행각 | 24 | 24 | 0 | 문경전-행각-042 / 문경전-문-043 / 문경전-행각-044 |
| [226](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 문경전 동행각 | 24 | 24 | 0 | 문경전-행각-045 / 문경전-문-046 / 문경전-행각-047 |
| [226](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 문경전 남행각 | 25 | 15 | -10 | 문경전-행각-048 / 융소문 / 문경전-행각-050 (궁궐지와 도형이 다름. 원도 융소문 3칸과 좌우 각 6칸을 측면 한 칸으로 셈) |
| [226](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 문경전 재실 남행각 | 6 | 6 | 0 | 문경전-행각-061 / 문경전-문-062 / 문경전-행각-063 |
| [226](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 문경전 재실 | 17 | 19.5 | +2.5 | 재실 / 문경전-행각-059 (동쪽 행각과 붙은 범위 추정) |
| [226](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 궁장 쪽 장방 | 17.5 | 18 | +0.5 | 장방-2 (도면 12주간) |
| [227](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 숙설소 | 69.75 | 69.75 | 0 | 숙설소-행각-001 / 숙설소-행각-002 / 숙설소-행각-003 / 숙설소-행각-004 / 숙설소 / 숙설소-행각-006 (서행각 북단의 반 주간을 포함. 원도와 궁궐지의 今無 표기. 잔치를 위한 임시 주방이 있던 때) |
| [227](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 국별장직소 | 9 | 9 | 0 |  |
| [227](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 경회루 | 35 | 35 | 0 |  |
| [227](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 국출신직소 | 22 | 22 | 0 | 국출신직소 / 서궁장 직소-행각-003 / 서궁장 직소-행각-004 / 서궁장 직소-문-005 / 서궁장 직소-행각-006 |
| [227](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 무겸직소 | 21 | 21 | 0 | 무겸직소 / 서궁장 직소-행각-009 / 서궁장 직소-행각-010 / 서궁장 직소-문-011 / 서궁장 직소-행각-012 |
| [227](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=226&um=s) | 북소위장직소 | 11 | 12 | +1 | 북소위장직소 / 서궁장 직소-행각-015 (동편 3칸 포함) |
| [228](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 수정전 | 40 | 40 | 0 |  |
| [228](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 숭양문 | 6 | 6 | 0 |  |
| [228](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 수정전 동복도 | 13 | 11 | -2 | 수정전 동복도 / 수정전 동복도 바깥채 (행각과 겹치는 모서리는 행각으로 계산) |
| [228](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 수정전 서복도 | 9 | 7 | -2 | 수정전 서복도 / 수정전 서복도 바깥채 (행각과 겹치는 모서리는 행각으로 계산) |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 대전장방 | 14 | 14 | 0 |  |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 주원 | 10 | 10 | 0 |  |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 내반원 | 15 | 15 | 0 |  |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 육선루 | 6 | 6 | 0 |  |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 수라간 | 7 | 7 | 0 |  |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 대전장방 양익 | 8 | 6 | -2 | 궐내각사-행각-102 / 궐내각사-행각-103 (본채에 붙은 두 모서리 제외) |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 대전장방 남행각 | 7 | 7 | 0 | 궐내각사-행각-104 / 궐내각사-문-105 / 궐내각사-행각-106 |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 주원 동행각 | 9 | 9 | 0 | 궐내각사-행각-112 |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 주원 서행각 | 17 | 16.5 | -0.5 | 궐내각사-행각-109 / 궐내각사-문-110 / 궐내각사-행각-111 (도면에서 측면 한 칸 반과 정면 11칸 적용) |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 공상청 | 4 | 3 | -1 |  (원도와 CAD의 정면 세 칸 적용. 문헌은 2×2칸) |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 내반원 양익 | 16.5 | 15 | -1.5 | 궐내각사-행각-118 / 궐내각사-행각-119 (모서리를 본채에 넣어 서쪽 여섯 칸과 동쪽 네 칸 적용) |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 내반원 측간 | 1 | 1 | 0 | 측간-9 (육선루 서남쪽 돌출칸으로 추정) |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 내반원 서편 곳간 | 16 | 15 | -1 | 창고-4 (원도 庫 10주간과 측면 한 칸 반 적용) |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 내반원 서편 측간 | 2 | 2 | 0 | 궐내각사-동측간-078 (내반원 서쪽과 옥당 북동쪽 사이에 나란히 적은 두 칸) |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 수라간 서행각 | 7 | 7 | 0 | 궐내각사-행각-134 / 궐내각사-문-135 / 궐내각사-행각-136 |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 수라간 동행각 | 6 | 6 | 0 | 궐내각사-행각-137 / 궐내각사-수라간꺾임-138 |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 수라간 남행각 | 7 | 7 | 0 | 궐내각사-행각-139 / 궐내각사-문-140 |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 수라간 남행각 동편 | 10.5 | 12.5 | +2 | 궐내각사-수라간동북채-141 / 궐내각사-수라간동남채-142 / 궐내각사-수라간동문-143 / 궐내각사-수라간가운데퇴-144 (원도 북·남 5주간씩과 가운데 퇴. 동쪽 돌출 두 칸은 숭양문 쪽에서 셈) |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 정원 | 26.5 | 25.5 | -1 | 정원 / 정원 동익 / 정원 서익 / 궐내각사-정원북익-171 (남북 돌출부 포함) |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 소대청 | 12 | 12.5 | +0.5 | 소대청 / 소대청 남익 (서쪽 퇴칸 구분 추정) |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 빈청 | 10 | 10 | 0 |  |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 선전관청 | 14 | 14 | 0 |  |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 당후 | 14 | 14 | 0 |  |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 옥당 | 12.5 | 12.5 | 0 |  |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 약방 | 17.5 | 17.5 | 0 |  |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 당후 북쪽 검서청 | 6 | 6 | 0 | 검서청-2 |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 정원 동행각 | 16 | 16 | 0 | 궐내각사-행각-172 / 궐내각사-행각-173 / 궐내각사-문-174 / 궐내각사-행각-175 (북쪽으로 꺾인 네 칸 포함) |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 정원 남행각 | 22.5 | 22.5 | 0 | 궐내각사-행각-176 / 궐내각사-문-177 / 궐내각사-행각-178 |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 빈청 서쪽 | 8 | 8 | 0 | 궐내각사-빈청서익-183 |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 선전관청 서행각 | 12.5 | 12 | -0.5 | 궐내각사-선전관청서익-201 / 궐내각사-행각-202 (북쪽에서 튀어나온 방과 세로 네 칸) |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 선전관청 동행각과 요가 | 16 | 16 | 0 | 요가 / 궐내각사-행각-204 (요가의 범위가 불분명하여 두 값을 합침) |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 선전관청 남행각 | 9 | 9 | 0 | 궐내각사-행각-205 / 궐내각사-문-206 / 궐내각사-행각-207 |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 검서청 동행각 | 10 | 10 | 0 | 궐내각사-행각-083 / 궐내각사-문-084 / 궐내각사-행각-085 (옥당 동쪽 검서청) |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 검서청 남행각 | 9.5 | 10.5 | +1 | 궐내각사-문-095 / 궐내각사-행각-096 / 궐내각사-검서청북퇴-097 (옥당 동쪽의 여덟 주간에 뒤쪽 퇴를 더함) |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 옥당 남행각 | 10 | 10 | 0 | 궐내각사-행각-091 / 궐내각사-문-092 / 궐내각사-문-093 / 궐내각사-행각-094 (서편에 문 두 개가 나란히 있음) |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 옥당 외행각 | 5 | 5 | 0 | 궐내각사-행각-153 / 궐내각사-문-154 / 궐내각사-행각-155 (당후 서북쪽 玉堂 표기) |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 약방 북행각 | 5 | 5 | 0 | 궐내각사-행각-041 / 궐내각사-문-042 / 궐내각사-행각-043 |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 약방 양익 | 11 | 11 | 0 | 궐내각사-행각-062 / 궐내각사-행각-063 |
| [229](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=228&um=s) | 약방 남행각 | 13 | 10 | -3 | 궐내각사-행각-065 / 궐내각사-문-066 / 궐내각사-행각-067 (원도 약방 표기 위 서쪽 창고 여섯 칸을 빼고 셈) |
| [230](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 의관방 | 15 | 15 | 0 |  |
| [230](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 침의청 | 7.75 | 7.75 | 0 |  |
| [230](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 내각 | 12.5 | 12.5 | 0 |  |
| [230](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 검서청 | 7.5 | 7.5 | 0 |  |
| [230](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 의약청 | 7.25 | 7.25 | 0 | 의약청 / 의약청 서익 (원도 서쪽 날개 2칸 포함, 바깥 廚와 퇴칸 추정) |
| [230](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 장무관 직소 | 12 | 12 | 0 | 장무관직소 / 장무관직소 서익 (원도 掌務官直所 서쪽 날개 네 칸 포함) |
| [230](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 내각 남행각 | 7 | 7 | 0 | 궐내각사-행각-008 / 궐내각사-문-009 / 궐내각사-행각-010 |
| [230](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 내각 외행각 | 5 | 5 | 0 | 궐내각사-행각-036 / 궐내각사-문-037 / 궐내각사-행각-038 (장무관 직소 북쪽에 內閣 표기가 있는 행각으로 추정) |
| [230](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 내각 북행각 | 9 | 9 | 0 | 취규루 |
| [230](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 검서청 남행각 | 14.5 | 14.5 | 0 | 궐내각사-검서청남행각-011 / 궐내각사-검서청남행각-012 (동쪽 끝 다섯 칸에만 뒤쪽 퇴가 있음) |
| [230](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 검서청 북행각 | 10 | 10 | 0 | 소유재 |
| [230](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 검서청 동행각 | 9 | 9 | 0 | 궐내각사-검서청동행각-006 |
| [230](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 검서청 측간 | 1 | 1 | 0 | 측간-7 (원도 庫 옆의 돌출 한 칸) |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 영추문 | 6 | 6 | 0 |  |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 훈국군영직소 | 26 | 26 | 0 |  |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 내사복 | 10 | 10 | 0 |  |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 덩방 | 16 | 16 | 0 |  |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 전사청 | 2 | 2 | 0 |  |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 연고 | 10 | 10 | 0 |  |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 좌마랑 | 12 | 12 | 0 |  |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 우마랑 | 12 | 12 | 0 |  |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 중마랑 | 7.5 | 7.5 | 0 |  |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 남마랑 | 19.25 | 19.25 | 0 |  |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 서십자각 | 9 | 9 | 0 |  |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 영추문 수문장청 | 4.5 | 4.5 | 0 | 수문장청-5 |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 영추문 초관청 | 6.5 | 6.5 | 0 | 초관직소 / 영추문-초관남채-003 |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 서소위장직소 | 15 | 15 | 0 | 서소위장직소 / 영추문-행각-006 |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 누국 | 9 | 9 | 0 | 누국 / 영추문-행각-008 |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 내사복 신당 | 3 | 3 | 0 | 신당-3 |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 북마랑 | 25.5 | 25.5 | 0 | 내사복-북마랑문-016 / 북마랑 (원도와 CAD의 문 한 칸 포함) |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 동마랑 | 44.5 | 44.5 | 0 | 동마랑 북채 / 동마랑 / 동마랑 방 / 내사복-동마랑문-021 / 동마랑-2 (원도 廚·房·廳과 통로 포함. 문 남쪽의 퇴칸 면적 추정) |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 거덜 처소 | 9 | 9 | 0 | 거덜처소 / 내사복-행각-008 / 내사복-행각-009 (우물 서편 ㄱ자 행각으로 추정) |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 내사복 곳간 | 9.5 | 9.5 | 0 | 내사복-동편별채-006 / 내사복-우물옆부속채-010 (원도 우물 양편 2칸과 7칸 반으로 추정) |
| [231](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=230&um=s) | 견마배청 | 4 | 4 | 0 | 견마배청 / 내사복-행각-015 |
| [232](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=232&um=s) | 통화당 | 7.5 | 7.5 | 0 |  |
| [232](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=232&um=s) | 남여고 | 9 | 9 | 0 |  |
| [232](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=232&um=s) | 녹직처소 | 4 | 4 | 0 |  |
| [232](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=232&um=s) | 영훈당 동편 장고 | 4 | 4 | 0 | 장고 |
| [232](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=232&um=s) | 남쪽 장고 | 6 | 6 | 0 | 선원전-장고서편-024 / 장고-2 (원도의 모서리를 포함한 주채 4칸과 서쪽으로 붙은 곳간 2칸) |
| [233](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=232&um=s) | 선원전 | 36 | 36 | 0 |  |
| [233](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=232&um=s) | 배위청 | 4 | 4 | 0 |  |
| [233](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=232&um=s) | 내재실 | 6 | 6 | 0 |  |
| [233](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=232&um=s) | 동진설청 | 4.5 | 4.5 | 0 |  |
| [233](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=232&um=s) | 서진설청 | 4.5 | 4.5 | 0 |  |
| [233](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=232&um=s) | 숙경재 | 9 | 9 | 0 |  |
| [233](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=232&um=s) | 경안당 | 10 | 10 | 0 |  |
| [233](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=232&um=s) | 선원전 재실 복도 | 2 | 2 | 0 | 선원전-행각-048 |
| [233](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=232&um=s) | 선원전 남행각 | 33 | 33 | 0 | 선원전-남행각서고-086 / 선원전-서월랑-087 / 목림문 / 선원전-동월랑-089 / 선원전-남행각청-090 / 숙림문 / 선원전-남행각동실-092 (원도 月廊 13칸과 문 2칸, 나머지 12칸은 측면 1칸 반으로 추정) |
| [233](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=232&um=s) | 진전소주방 | 33 | 33 | 0 | 진전소주방 / 진전소주방 북퇴 (북측 돌출부 포함) |
| [233](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=232&um=s) | 화락당 | 11.5 | 9 | -2.5 |  (원도 좌우 마당 중 동쪽 여섯 주간. 서편은 별채로 판독) |
| [233](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=232&um=s) | 화락당 동편 | 21.5 | 20.5 | -1 | 선원전 소주방-행각-043 / 선원전 소주방-행각-044 / 선원전 소주방-행각-045 / 선원전 소주방-행각-046 (동쪽 4개 행각) |
| [234](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=234&um=s) | 만화당 | 36 | 36 | 0 |  |
| [235](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=234&um=s) | 만경전 | 36 | 36 | 0 |  |
| [235](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=234&um=s) | 건복합 | 10 | 10 | 0 |  |
| [235](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=234&um=s) | 벽혜당 | 22 | 22 | 0 |  |
| [235](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=234&um=s) | 정훈당 | 12 | 12 | 0 |  |
| [235](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=234&um=s) | 건기당 | 22 | 22 | 0 |  |
| [235](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=234&um=s) | 재향당 | 15 | 15 | 0 | 재향당 / 벽혜당-재향당북익-015 |
| [235](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=234&um=s) | 요광당 | 24 | 24 | 0 | 요광당 / 요광당 북퇴 |
| [236](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=236&um=s) | 영보당 | 18 | 18 | 0 |  |
| [236](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=236&um=s) | 제수합 | 14 | 14 | 0 |  |
| [237](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=236&um=s) | 자경전 | 44 | 40 | -4 |  (원도와 CAD, 같은 문헌의 도리통은 10칸. 총칸·정면 11칸 표기와 차이. 청연루 2칸과 복안당 별도) |
| [237](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=236&um=s) | 협경당 | 12 | 12 | 0 |  |
| [237](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=236&um=s) | 자경전 서행각 | 8 | 8 | 0 | 자경전-행각-069 / 함규문 / 복광당 (서쪽 연수문 아래에서 남행각 전까지) |
| [237](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=236&um=s) | 자경전 동행각 | 10.25 | 9 | -1.25 | 자경전-행각-063 / 천춘문 / 함의당 (남행각의 동남쪽 모서리와 나뉘는 칸. CAD의 6칸·1칸 반 적용) |
| [238](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 자경전 남행각 | 30.5 | 30.5 | 0 | 소안당 / 만세문 / 광복당·경례당·봉서당 (양 끝 포함 21주간에 면적 합계 30칸 반 배분) |
| [238](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 자경전 북행각 | 40 | 40 | 0 | 독인당·승덕당·봉희당 / 수상문 / 자경전-행각-042 / 방휘당 (동쪽 꺾이는 모서리 포함) |
| [238](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 인지당 | 24 | 24 | 0 |  |
| [238](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 집희당 | 22 | 22 | 0 |  |
| [238](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 춘소당 | 12 | 12 | 0 |  |
| [238](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 취운당 | 12 | 12 | 0 |  |
| [238](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 자미당 | 38 | 35.5 | -2.5 | 자미당 / 집화루 / 자미당-행각-017 / 자미당-행각-018 (집화루와 동쪽 연결부를 포함. 퇴칸 너비 불확실) |
| [238](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 자미당 북행각 | 26.25 | 26.25 | 0 | 기춘당 / 서로문 / 흥춘당 / 유하문 |
| [238](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 자미당 서행각 | 15 | 15 | 0 | 자미당-행각-012 / 화대문 / 헌길당 |
| [238](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 자미당 남행각 | 25.5 | 25.5 | 0 | 자미당-행각-005 / 봉륜문 / 자미당-행각-007 / 녹화문 / 자미당-행각-009 / 자지문 / 자미당-행각-011 |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 복회당 동서행각 | 10 | 10 | 0 | 소주방-복회당동행각-002 / 소주방-복회당동행각문-003 / 소주방-복회당동행각-004 / 소주방-복회당서행각-008 (동쪽 문 포함) |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 복회당 남행각 | 11 | 11 | 0 | 소주방-복회당남행각-005 / 소주방-복회당남행각문-006 / 소주방-복회당남행각-007 |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 복회당 동외행각 | 23 | 23 | 0 | 소주방-복회당동외북채-009 / 소주방-복회당동외동채-010 / 소주방-복회당동외동채문-011 / 소주방-복회당동외동채-012 / 소주방-복회당동외서채-013 / 소주방-복회당동외사잇채-014 (원도 동서 각 행각과 가로로 잇는 두 줄의 방) |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 난지당 동서행각 | 10 | 10 | 0 | 소주방-난지당동행각-046 / 소주방-난지당동행각문-047 / 소주방-난지당동행각-048 / 소주방-난지당서행각-052 |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 난지당 남행각 | 13 | 13 | 0 | 소주방-난지당남행각-049 / 소주방-난지당남행각문-050 / 소주방-난지당남행각-051 / 소주방-난지당남행각퇴-053 (발굴에서 기초가 확인되지 않은 4칸 앞 반 칸 퇴를 원도에 따라 포함) |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 난지당 동외행각 | 13.5 | 13.5 | 0 | 소주방-난지당동외행각-054 (곳간 11주간. 일부 퇴칸, 발굴 16.5칸과 차이) |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 난지당 남외행각 | 15 | 15 | 0 | 소주방-난지당남외행각-070 |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 내소주방 동행각 | 11 | 11 | 0 | 소주방-내소주방동행각-034 / 소주방-내소주방동행각문-035 / 소주방-내소주방동행각-036 / 소주방-내소주방동익북채-039 / 소주방-내소주방동익동채-040 (동쪽 ㄱ자채 6칸 포함) |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 내소주방 서행각 | 5 | 5 | 0 | 소주방-내소주방서행각-038 |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 내소주방 남행각 | 9 | 9 | 0 | 소주방-내소주방남행각-037 |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 내소주방 남외행각 | 15 | 15 | 0 | 소주방-내소주방남외행각-069 |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 내소주방 곳간 | 2 | 2 | 0 | 창고-2 (발굴에서는 위치가 달라 원도에 따라 우물 남쪽을 택함) |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 응향당 | 12 | 12 | 0 |  |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 벽하당 | 12 | 12 | 0 |  |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 예춘당 | 20 | 20 | 0 |  |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 임향당 | 12 | 12 | 0 |  |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 함정당 | 26 | 26 | 0 |  |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 계응당 | 12 | 12 | 0 |  |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 자운당 | 12 | 12 | 0 |  |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 보월당 | 12 | 12 | 0 |  |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 복회당 | 22 | 22 | 0 |  |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 난지당 | 22 | 22 | 0 |  |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 내소주방 | 18 | 18 | 0 |  |
| [239](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=238&um=s) | 대소대령방 | 25.5 | 25.5 | 0 |  |
| [241](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=240&um=s) | 자선당 | 28 | 28 | 0 |  |
| [242](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=242&um=s) | 비현각 | 12 | 12 | 0 |  |
| [242](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=242&um=s) | 문기수청 | 10 | 10 | 0 |  |
| [242](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=242&um=s) | 동궁 장방 | 25.5 | 25.5 | 0 | 장방 (장방 세 곳의 북쪽 주채 합계) |
| [242](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=242&um=s) | 장방 남쪽 세 곳 | 24.5 | 25.5 | +1 | 수라간·등촉방·장방 (각 17주간으로 나란한 두 마당 중 남쪽) |
| [243](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=242&um=s) | 건춘문 | 6 | 6 | 0 |  |
| [243](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=242&um=s) | 훈국군번처소 | 26 | 26 | 0 |  |
| [243](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=242&um=s) | 계조당 | 15 | 15 | 0 |  |
| [243](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=242&um=s) | 별군직청 | 12 | 12 | 0 |  |
| [243](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=242&um=s) | 춘방책고 | 8 | 8 | 0 |  |
| [243](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=242&um=s) | 건춘문 수문장청 | 4 | 4.5 | +0.5 | 수문장청-3 (도형의 주열 3칸과 퇴칸을 포함) |
| [243](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=242&um=s) | 건춘문 군사방 | 2 | 2 | 0 | 군사방-2 |
| [243](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=242&um=s) | 건춘문 초관청 | 6.5 | 7.5 | +1 | 초관처소-2 (도면의 다섯 주간과 반 칸 퇴로 판독) |
| [244](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=244&um=s) | 상의원 | 10 | 10 | 0 |  |
| [244](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=244&um=s) | 면복각 | 4.5 | 4.5 | 0 |  |
| [244](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=244&um=s) | 동십자각 | 9 | 9 | 0 |  |
| [244](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=244&um=s) | 상의원 누상고 | 17 | 16 | -1 | 누상고 (도면에서 구분된 16주간) |
| [244](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=244&um=s) | 춘방 서쪽 계방 | 10 | 10 | 0 | 계방-2 |
| [244](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=244&um=s) | 동소위장청 | 14.5 | 15.5 | +1 | 동소위장청 / 동십자각-행각-004 / 동십자각-행각-005 (동서행각까지 묶은 값) |
| [244](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=244&um=s) | 남소위장청 | 8 | 8 | 0 | 남소위장청 / 동십자각-행각-002 |
| [244](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=244&um=s) | 충장위청 | 10.5 | 10.5 | 0 | 충장위청 / 동십자각-행각-007 |
