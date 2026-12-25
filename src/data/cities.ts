export interface CityPreset {
  label: string;
  country: string;
  timeZone: string;
  group: 'korea' | 'world';
}

export const CITY_PRESETS: CityPreset[] = [
  { label: '서울', country: '대한민국', timeZone: 'Asia/Seoul', group: 'korea' },
  { label: '부산', country: '대한민국', timeZone: 'Asia/Seoul', group: 'korea' },
  { label: '인천', country: '대한민국', timeZone: 'Asia/Seoul', group: 'korea' },
  { label: '대구', country: '대한민국', timeZone: 'Asia/Seoul', group: 'korea' },
  { label: '대전', country: '대한민국', timeZone: 'Asia/Seoul', group: 'korea' },
  { label: '광주', country: '대한민국', timeZone: 'Asia/Seoul', group: 'korea' },
  { label: '울산', country: '대한민국', timeZone: 'Asia/Seoul', group: 'korea' },
  { label: '수원 / 경기', country: '대한민국', timeZone: 'Asia/Seoul', group: 'korea' },
  { label: '제주', country: '대한민국', timeZone: 'Asia/Seoul', group: 'korea' },
  { label: '도쿄', country: '일본', timeZone: 'Asia/Tokyo', group: 'world' },
  { label: '오사카', country: '일본', timeZone: 'Asia/Tokyo', group: 'world' },
  { label: '베이징 / 상하이', country: '중국', timeZone: 'Asia/Shanghai', group: 'world' },
  { label: '타이베이', country: '대만', timeZone: 'Asia/Taipei', group: 'world' },
  { label: '홍콩', country: '홍콩', timeZone: 'Asia/Hong_Kong', group: 'world' },
  { label: '싱가포르', country: '싱가포르', timeZone: 'Asia/Singapore', group: 'world' },
  { label: '방콕', country: '태국', timeZone: 'Asia/Bangkok', group: 'world' },
  { label: '시드니', country: '호주', timeZone: 'Australia/Sydney', group: 'world' },
  { label: '뉴욕', country: '미국', timeZone: 'America/New_York', group: 'world' },
  { label: '로스앤젤레스', country: '미국', timeZone: 'America/Los_Angeles', group: 'world' },
  { label: '시카고', country: '미국', timeZone: 'America/Chicago', group: 'world' },
  { label: '토론토', country: '캐나다', timeZone: 'America/Toronto', group: 'world' },
  { label: '밴쿠버', country: '캐나다', timeZone: 'America/Vancouver', group: 'world' },
  { label: '런던', country: '영국', timeZone: 'Europe/London', group: 'world' },
  { label: '파리', country: '프랑스', timeZone: 'Europe/Paris', group: 'world' },
  { label: '베를린', country: '독일', timeZone: 'Europe/Berlin', group: 'world' },
  { label: 'UTC (협정세계시)', country: '국제 표준', timeZone: 'UTC', group: 'world' },
];
