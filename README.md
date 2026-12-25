# 휴먼디자인 트랜짓 나침반 (Human Design Personal Transit Compass)

출생 정보(생년·월·일·시·분·출생 도시)를 바탕으로 개인 선천 휴먼디자인 차트를 계산하고, **현재(또는 원하는 시점)의 하늘 트랜짓**을 중첩해 맞춤형 해설을 제공하는 정적 웹 애플리케이션입니다.

- **공개 URL**: https://ideafactory9743-dot.github.io/human-design-transit/
- **개인정보 보호**: 입력한 출생 정보는 외부 서버로 전송되지 않으며 사용자 브라우저(`localStorage`)에만 저장됩니다.

## 주요 기능

- **5칸 직접 출생 정보 입력** (`생년 · 월 · 일 · 시 · 분`) 및 전각 숫자·붙여넣기 자동 분배
- **한국 역사적 서머타임 / 표준시 자동 감지** (1948~51, 1955~60, 1987~88 등) 및 수동 표준시 보정
- **정밀 천문 역력 계산**: `astronomy-engine`의 True Ecliptic of Date(`ECT`) 좌표계와 진교점(Osculating True Lunar Node) 기반 13천체 황경 및 88° 태양호 Design 시점 계산
- **인터랙티브 SVG 바디그래프**: `합성 트랜짓` / `내 선천` / `현재 하늘` 전환 및 센터·채널 클릭 상세 해설
- **개인화 트랜짓 분석**: 나만의 전자기 브릿지 채널, 공명 집단 채널, 일시 정의(조건화) 센터 주의보, 분리 정의 연결 여부, 13행성 상세 해설, 향후 7일 개인 트랜짓 예보 타임라인

## 로컬 실행

```bash
npm install
npm run dev
```

## 검증 및 빌드

```bash
npx tsx scripts/verify-hd.ts
npm run lint
npm run build
```
