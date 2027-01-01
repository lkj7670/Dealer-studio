/* 딜러리세상 작업실 — app.js
   외부 API·서버 없이 localStorage 에만 저장합니다.
   v2(2026-11-22): AI 사무실 현황(축·자동 루틴) + 보관실(아카이브) 탭 신설.
   v3(2026-11-22): 📅 주간 일정표(매일 공통 + 월~일 + 날짜 확인) 추가, 루틴 11개로 정정.
   v4(2026-11-27): 급여 앱 2종·자동 더치페이·공식 사이트 2곳·타로 자료 반영, 루틴을 가동/일시정지로 구분. */
(function () {
  'use strict';

  var KEY = 'dealer-studio-v2';
  var KEY_V1 = 'dealer-studio-v1';

  /* 화면 기준 시각 — 배포할 때마다 이 값만 고치면 배지가 바뀝니다. */
  var SYNCED_AT = '2027-01-02 05:00 KST';

  /* =========================================================
     1. 기본 데이터
     ========================================================= */

  var STAFF = [
    {
      id: 'leader', emoji: '🐹', name: '돈많은피클', role: '팀장 · 총괄 기획·검토',
      color: '#f8dcae',
      lines: [
        '오늘 할 일 3개부터 정리해요',
        '발행 전엔 저한테 먼저 보여 주세요',
        '크레딧 아끼자, 무거운 일은 모아서!'
      ]
    },
    {
      id: 'content', emoji: '🐰', name: '콘텐츠', role: '블로그 · 티스토리 글',
      color: '#dceefb',
      lines: [
        '건강검진 초안 1,462자 준비됐어요',
        'AI·피클 얘기는 빼고 썼어요',
        '첫 3줄은 장면부터 시작할게요'
      ]
    },
    {
      id: 'shorts', emoji: '🐱', name: '쇼츠', role: '유튜브 · 틱톡 영상',
      color: '#ffe3d6',
      lines: [
        '메리 셀레스트 65초 대본 대기 중',
        '자동차세 3% 경고로 시작해요',
        '선희 목소리로 입힐 준비 완료'
      ]
    },
    {
      id: 'market', emoji: '🐶', name: '마켓', role: '크리에이터샵 · 쿠팡파트너스',
      color: '#e7f5d9',
      lines: [
        'MK295 38초 시나리오 완성',
        '샵 링크는 꼭 클릭 링크로 걸어요',
        '정산 계좌는 아직 비어 있어요'
      ]
    },
    {
      id: 'campaign', emoji: '🐼', name: '체험단', role: '브랜드 커넥트 · 링블',
      color: '#eae4fa',
      lines: [
        '글로브마크·키핀 발표는 11/23',
        '더티린넨도 같은 날 발표예요',
        '주제 안 맞는 건 신청이 막혀요'
      ]
    },
    {
      id: 'asset', emoji: '🦊', name: '파이·액시스', role: '파이 코인 · 로봇 주식',
      color: '#ffe9c7',
      lines: [
        '주간 액시스 #01 발행 끝났어요',
        '파이 글로벌 #01도 올라갔어요',
        '오늘 저녁 7시 첫 보상 일정이에요'
      ]
    },
    {
      id: 'contest', emoji: '🐸', name: '공모전', role: '공모전 · 지원사업',
      color: '#d9f2e4',
      lines: [
        '사랑의열매는 서명만 남았어요',
        '표어는 20자 한 줄이면 끝!',
        '음성 블로그 공모전은 12/11 마감'
      ]
    }
  ];

  var OWNER_NAME = {};
  STAFF.forEach(function (s) { OWNER_NAME[s.id] = s.name; });

  var DEFAULT_TASKS = [
    { title: '🥇 Pi Next Easy Helper Today — 폰 Pi Browser 5단계 확인 → 메인넷 배포 승인', owner: 'asset', stage: 'doing' },
    { title: '📰 부자의첫걸음 「매일 읽는 경제흐름」 — 09:05 국제·국내 2편 이어 쓰기', owner: 'content', stage: 'doing' },
    { title: '🐇 레빗홀 24시간 서버 A~I 9세트 관찰 — 12/10·12/13 성적표', owner: 'asset', stage: 'doing' },
    { title: '🍲 전국의 맛 보관함 — 출처가 더 필요한 후보(삼세기탕·장칼국수·진주냉면) 보강', owner: 'content', stage: 'doing' },
    { title: '🎬 딜러리리뷰 매일 2편 (11:00·20:00) — 다음 작품 고르기', owner: 'content', stage: 'doing' },
    { title: '📚 부자의첫걸음 경제원리 10부작 자동 발행 (12/7~12/16 07:00)', owner: 'content', stage: 'doing' },
    { title: '📄 5만 원 챌린지 — 「50대 물류알바 첫 한 달」 10,000원 원고 검토 → 크몽 등록 판단', owner: 'leader', stage: 'doing' },
    { title: '🧪 투자 패턴 실험 5탄 — 매일 4회(08:30·12:30·17:30·21:30) 중간 보고', owner: 'asset', stage: 'doing' },
    { title: '🧹 티스토리 파이 11편 초대코드 삭제 — 카카오 QR 5분 안에 스캔', owner: 'content', stage: 'doing' },
    { title: '🧹 네이버 옛 글 2곳·프로필 소개글·꼬리말 정리', owner: 'content', stage: 'doing' },
    { title: '🎬 틱톡 미스터리 「메리 셀레스트」 65초 쇼츠', owner: 'shorts', stage: 'doing' },
    { title: '🏠 딜러리 가계부 — 고정비·카드값 설계서 화면 시안', owner: 'leader', stage: 'doing' },
    { title: '📸 인스타 @dealerireview 비밀번호 재확인 — 카드뉴스 4장·캡션 준비 완료', owner: 'content', stage: 'review' },
    { title: '💄 마켓 뷰티 시리즈 12편 발행 승인·뷰티 컬렉션 정리', owner: 'market', stage: 'review' },
    { title: '🎨 음성군 장애인식개선 표어 후보 5개 작성 (12/11 마감)', owner: 'contest', stage: 'review' },
    { title: '📜 폐업 소상공인 재기 지원 청원 등록 (국민동의청원, 찬성 100명)', owner: 'contest', stage: 'review' },
    { title: '✅ 딜러리리뷰 「기프트」「두 번째 시그널」 리뷰 + 자체 카드 2장', owner: 'content', stage: 'done' },
    { title: '✅ 블로그 4곳 456편 저작권 전수 점검 — 표절 0 · 이미지 3장 비공개', owner: 'content', stage: 'done' },
    { title: '✅ 티스토리 3편 발행 (부자의첫걸음 /3·/4 + 딜러리세상 /98)', owner: 'content', stage: 'done' },
    { title: '✅ 부자의첫걸음 /5 「절대 이길 수 없는 법칙」 발행', owner: 'content', stage: 'done' },
    { title: '✅ 레빗홀 2년 10전략 백테스트 — MACD 0선 4종목 전부 플러스', owner: 'asset', stage: 'done' },
    { title: '✅ Pi 개발자 포털 Easy Helper Today Testnet 배포 (1π·30일)', owner: 'asset', stage: 'done' },
    { title: '✅ 여성 안심 귀가 미니앱 5가지 보완 제작', owner: 'leader', stage: 'done' },
    { title: '✅ 허벅지 운동 쇼츠 유튜브 업로드 + 커뮤니티·고정댓글', owner: 'shorts', stage: 'done' },
    { title: '✅ 파이 DEX·AMM 7부작 완결 — 7편 초안 확정·폰 발행 안내', owner: 'asset', stage: 'done' },
    { title: '✅ 파이 체크리스트 총정리 10,518자 확정 (공식 출처 11건)', owner: 'content', stage: 'done' },
    { title: '✅ 전국의 맛 41가지 보관함 라이브 배포 (출처 55곳 HTTP 200)', owner: 'content', stage: 'done' },
    { title: '🧪 투자 실험 37탄 — 원달러 선물·달러 인버스 ETF 실측으로 낙폭 −18 문 열기', owner: 'asset', stage: 'doing' },
    { title: '💵 100만 원 1개월 실전 — 매매 규칙·자동 정지 담은 1장 기획안 작성 → 승인', owner: 'asset', stage: 'doing' },
    { title: '🌿 네이버 건강 연재 35편 — 12-09 19:00 1편 초안부터 승인받아 발행', owner: 'content', stage: 'doing' },
    { title: '📘 부자의첫걸음 돈 공부 첫 수업 40부작 — 12-17 07:00 시작 준비', owner: 'content', stage: 'doing' },
    { title: '✅ 딜러리 연습장 「🌱 씨앗」 20종목 실시간 시세 탭 배포 (v66)', owner: 'asset', stage: 'done' },
    { title: '✅ 투자 실험 11~36탄 — 세후 OOS2 5.50%·낙폭 −17.1% (40일 추세게이트 하한 0.5배)', owner: 'asset', stage: 'done' },
    { title: '✅ 부자의첫걸음 저녁 위험감지 칼럼 발행 (초보자 눈높이·잡지 톤)', owner: 'content', stage: 'done' },
    { title: '✅ 딜러리리뷰 《키드냅 게임》 10회 원고 + 자체 카드 2장 전달', owner: 'content', stage: 'done' },
    { title: '✅ 두 피클 밤샘 자료 수령 — 202만 조합 스윕·53단계 지배구조 실측', owner: 'asset', stage: 'done' },
    { title: '📈 10만 원 가상 실전 모의계좌 — 매일 시세·기록 갱신, 첫 주 기록 점검', owner: 'asset', stage: 'doing' },
    { title: '🍳 한끼의 첫걸음 — 2주차 식단표·매일 레시피 (1주차 반응 보고 조정)', owner: 'content', stage: 'doing' },
    { title: '🌿 건강의첫걸음 하루 2편 (06:00·19:00) — 다음 회차 키워드 먼저 검색', owner: 'content', stage: 'doing' },
    { title: '🤖 「AI 비서 전용 파이 상점」 기획안 — 해커톤 1호와 병행·교체 결정', owner: 'asset', stage: 'review' },
    { title: '💈 미용실 홍보 방안 전달 완료 — 일회성이라 보관만', owner: 'leader', stage: 'done' },
    { title: '✅ 전자명함 새 채널 통합 개편 배포 — 첫걸음 3종·딜러리리뷰 한 장', owner: 'content', stage: 'done' },
    { title: '✅ 배달앱 총비용 사회문제 진단·해결방안 52KB 보고서', owner: 'content', stage: 'done' },
    { title: '✅ 투자 실험 37~70탄 — 정직 회계로 실측, 자체 합격선 미달', owner: 'asset', stage: 'done' },
    { title: '✅ 세 비서 조사 자료 수령 — 거시 30년 8개국·산업 묶음·위기 전조 교차표', owner: 'asset', stage: 'done' },
    { title: '💯 100배주 씨앗 주간 발굴 — 매주 토 10:00 국내 2·해외 3 다섯 곳 (12-12 첫 정기 실행)', owner: 'asset', stage: 'doing' },
    { title: '⚡ 스나이퍼 모의판 — 2주 관찰 뒤 12/18 1차 판정', owner: 'asset', stage: 'doing' },
    { title: '🧩 3번 합본 모의계좌 — 매주 금요일 정산·잠금 확인 (첫 정산 12-11)', owner: 'asset', stage: 'doing' },
    { title: '🟣 딜러리세상 「파이는 화폐다」 — 화·목·토 08:00, 2편은 토요일 준비', owner: 'content', stage: 'doing' },
    { title: '🌿 건강의첫걸음 5편 · 💰 부자의첫걸음 5편 — 다음 회차 키워드 먼저 검색', owner: 'content', stage: 'doing' },
    { title: '🤖 자동매매 3종 1장 기획안 — 승인 대기 (실제 주문 코드 0줄)', owner: 'asset', stage: 'review' },
    { title: '📊 피클 4자 회의 — 다음 주 검증 1순위 고르기', owner: 'asset', stage: 'review' },
    { title: '✅ 딜러리 모의투자앱 — 이름 변경·💯 100배주 씨앗 탭·보기 전용 모드 배포', owner: 'asset', stage: 'done' },
    { title: '✅ 딜러리세상 100번째 글 「파이는 화폐일까, 코인일까」 발행', owner: 'content', stage: 'done' },
    { title: '✅ 건강의첫걸음 3·4편 · 부자의첫걸음 4편·경제흐름 발행 (QR 승인 3회)', owner: 'content', stage: 'done' },
    { title: '✅ SK하이닉스 정밀분석 v2 — 공시 주석·기업윤리·6 시나리오로 다시', owner: 'asset', stage: 'done' },
    { title: '✅ 2026-12-01~10 대화·결정 아카이브 (510줄) + 자료 원문 31.9MB', owner: 'leader', stage: 'done' },
    { title: '✅ 10일 하루 기록 노트 — 결정·이유·취향 형식으로 정착', owner: 'leader', stage: 'done' },
    { title: '✅ 유튜브 제목 변경 — 반응이 살아난 「차 안 도시락 점심」', owner: 'shorts', stage: 'done' },
    { title: '🧭 판읽기 13단계 — 보강 자료 받아 12단계와 이어 붙이기', owner: 'asset', stage: 'doing' },
    { title: '🤝 합작머니 — 세 비서 최종안 취합 → 첫 창구 하나만 승인받기', owner: 'leader', stage: 'doing' },
    { title: '📡 아침경보 실측 — 매일 08:50 기록을 쌓아 예측 적중률 보기', owner: 'asset', stage: 'doing' },
    { title: '🌿 건강의첫걸음 7편 · 📚 부자의첫걸음 6편 — 키워드 먼저 검색', owner: 'content', stage: 'doing' },
    { title: '📺 유튜브 점심 영상 — 광준 님이 다시 올린 뒤 기존 영상 정리할지 확인', owner: 'shorts', stage: 'review' },
    { title: '✅ 건강의첫걸음 5·6편 · 부자의첫걸음 5편·경제흐름 발행 (QR 승인 4회)', owner: 'content', stage: 'done' },
    { title: '✅ 판읽기 1~12단계 완주 + 10만 원 모의계좌 개설', owner: 'asset', stage: 'done' },
    { title: '✅ 스나이퍼 A/B 두 장부 · 🇺🇸 미국장 스나이퍼·합본 신설', owner: 'asset', stage: 'done' },
    { title: '✅ 아침경보 1단계 통계 검증 + 매일 08:50 실측 루틴 등록', owner: 'asset', stage: 'done' },
    { title: '🧭 판읽기 13단계 — 최종안 골라 15:20 실행 규칙 확정 (12-14 첫 기록)', owner: 'asset', stage: 'doing' },
    { title: '📓 순수현물 동시호가 가짜 장부 — 12/14부터 평일 60일 한 줄씩', owner: 'asset', stage: 'doing' },
    { title: '🎯 상한가만 따라가기 v1 — 정지·유지 판단 (월복리 목표와 결이 다름)', owner: 'asset', stage: 'doing' },
    { title: '📈 한국투자 모의투자 — 오픈 API App Key·Secret 받아 연결', owner: 'asset', stage: 'doing' },
    { title: '🛍️ 핫템 플레이스 매출 구조 개편 — 비서 진단 5건 → 1장 기획안 승인', owner: 'market', stage: 'review' },
    { title: '🎨 미리캔버스 디자인허브 — 정산 명의 정하고 1차 10종 심사 테스트', owner: 'leader', stage: 'review' },
    { title: '✅ 3차 씨앗 5종목 발굴 → 모의투자앱 💯 100배주 씨앗 19종목 반영', owner: 'asset', stage: 'done' },
    { title: '✅ 12-12 발행 8편 — 한끼 신설·건강 8편·딜러리세상 2편·부자 2편', owner: 'content', stage: 'done' },
    { title: '✅ 외부 비서 성과표 3건 교차검증 — 미래정보 섞임 찾아 후보 보류', owner: 'asset', stage: 'done' },
    { title: '✅ 판읽기 13단계 실측 + 새 장부 paper-100k-13 세팅', owner: 'asset', stage: 'done' },
    { title: '💰 급여 앱 2종 — 백업 파일 암호화·버전 표시 정리·실기기 확인', owner: 'asset', stage: 'doing' },
    { title: '🌍 유튜브 인기 4편 후속 — 한국어 원본 장면 자막·영·일 썸네일 8장', owner: 'shorts', stage: 'doing' },
    { title: '🎬 일본 타깃 K-드라마 리뷰 — 할지 말지, 채널 형태 정하기 (카드 미응답)', owner: 'content', stage: 'review' },
    { title: '🛍️ 핫템 5관 개편 — 폰에서 적용한 뒤 비로그인 화면으로 검증', owner: 'market', stage: 'review' },
    { title: '✅ 급여 앱 2종 완전판 — 27항목 검수 통과 → 라이브 배포', owner: 'asset', stage: 'done' },
    { title: '✅ 유튜브 인기 4편 영어·일본어 제목·설명·자막 + 실제 노출 확인', owner: 'shorts', stage: 'done' },
    { title: '✅ 딜러리리뷰 《대리수능》 원고·카드 2장 · 딜러리세상 주간 성과분석 2주차', owner: 'content', stage: 'done' },
    { title: '✅ 판읽기 13단계 최종안 확정 + 하루 12건 검증 (수치 비공개)', owner: 'asset', stage: 'done' },
    { title: '✅ 스레드 시작 — 프로필 소개문·첫 글·자기 답글 문구', owner: 'content', stage: 'done' },
    { title: '✅ 생존필터 묶음 267·268 수령 — 에너지·전력망 / 금융·리츠·결제', owner: 'asset', stage: 'done' },
    { title: '🧭 판읽기 13단계 실행기 — 집 PC에서 잔고 조회부터 첫 가동 확인', owner: 'asset', stage: 'doing' },
    { title: '📈 한투 모의투자 — 1주 매수·매도 리허설 뒤 판읽기 13단계 가동', owner: 'asset', stage: 'doing' },
    { title: '🤖 「모두의 AI」 사전 총정리 발행 → 12/15 10시 개시 뒤 실사용 후기 2편', owner: 'content', stage: 'doing' },
    { title: '🌍 유튜브 다국어 — 12/16 확정 국가·자막 데이터로 효과 재확인 + 썸네일·첫 15초 개선', owner: 'shorts', stage: 'doing' },
    { title: '🎓 지방 국립대 장학금 네이버 원고 — 폰에서 발행했는지 확인', owner: 'content', stage: 'review' },
    { title: '✅ 유튜브 1,000회+ 네 편 전수 분석 — 해외가 아니라 한국 홈피드였다', owner: 'shorts', stage: 'done' },
    { title: '✅ 새 영상 영어·일본어 제목·설명·13줄 자막 + 실제 노출 확인', owner: 'shorts', stage: 'done' },
    { title: '✅ 100배주 씨앗 19종목 비공개 미니앱 배포 (×1~×100 게이지)', owner: 'asset', stage: 'done' },
    { title: '✅ 100배주 씨앗 1순위 한 종목 선정 — 근거와 약점 함께 (종목 비공개)', owner: 'asset', stage: 'done' },
    { title: '✅ 파이·액시스·아이리스 네이버 글 — 키워드·해시태그 보강본 발행', owner: 'content', stage: 'done' },
    { title: '✅ 12-14 티스토리 여덟 편 공개 (건강 10·11 · 한끼 4·5 · 딜러리세상 103·104 · 부자 22·23)', owner: 'content', stage: 'done' },
    { title: '✅ 딜러리리뷰 《크래시2》 9회 · 《우리들의 발라드 2》 파이널 원고·카드', owner: 'content', stage: 'done' },
    { title: '✅ 한투 모의투자 API 토큰 발급·모의 잔고 확인 (실주문 0건)', owner: 'asset', stage: 'done' },
    { title: '✅ 판읽기 13단계 윈도우 실행기 — 파이썬 없이 더블클릭, 104항목 검증', owner: 'asset', stage: 'done' },
    { title: '✅ 12-14 밤 투자 보고서 + 1주일 투자정보 종합·통찰 보고', owner: 'asset', stage: 'done' },
    { title: '✅ 생존필터 묶음 269·270 수령 — 반도체·AI인프라 / 운송·해운·물류', owner: 'asset', stage: 'done' },
    { title: '✅ 상한가 v1·레빗홀 정리 — 자동 계좌는 접고 연습 장부만 유지', owner: 'asset', stage: 'done' },
    { title: '🎬 유튜브 새 영상(구름멍) 스튜디오 설명란 반영·대표 영상 지정', owner: 'shorts', stage: 'todo' },
    { title: '💡 쉬운비서 하루·쉬운표 무료 AI·사용법 팝업 라이브 배포 승인', owner: 'apps', stage: 'review' },
    { title: '🔬 12/17 마이크론 실적 확인 후 샌디스크·마이크론 시나리오 재판정', owner: 'asset', stage: 'todo' },
    { title: '✅ 노트북 판읽기 13단계 무인 자동매매 설치·206종목·잔고 조회 확인 완료', owner: 'asset', stage: 'done' },
    { title: '✅ 순수현물 가짜 장부 날짜 갱신 수정(68/68 통과) 및 12-15 정정', owner: 'asset', stage: 'done' },
    { title: '✅ 티스토리 4곳 공통 뼈대 v2 1·2단계 정비 및 화면 확인 완료', owner: 'content', stage: 'done' },
    { title: '✅ 12-15 발행 — 딜러리세상 /105 · 부자 /24·/25 · 딜러리리뷰 2편', owner: 'content', stage: 'done' },
    { title: '✅ 생존필터 묶음 271·272 수령 — 바이오·의료 / SW·보안·핀테크', owner: 'asset', stage: 'done' },
    { title: '🎬 유튜브 새 영상(wzoqedYbkXk) Mukbang·モッパン 해외 유입 2~3일 추이 확인', owner: 'shorts', stage: 'doing' },
    { title: '🟣 파이 화폐 1차 공식 증거 5가지 티스토리 글 조율 및 발행', owner: 'content', stage: 'review' },
    { title: '📝 딜러리리뷰 《더 드라마》 · 파이 데이터랩 네이버 글 폰 발행 확인', owner: 'content', stage: 'review' },
    { title: '✅ 한투 모의 자동매매 첫 무인 실행(15:20 정상·신호 0종목) 및 절전 해제 확인', owner: 'asset', stage: 'done' },
    { title: '✅ 판읽기 14단계·15단계 실험 완료 — 1배 현물 천장 및 조건 확인 (수치 비공개)', owner: 'asset', stage: 'done' },
    { title: '✅ 티스토리 발행 — 부자 /26(10부작 완결)·경제흐름 /27·한끼 /6·/7(스토리+맛집 3열 표)', owner: 'content', stage: 'done' },
    { title: '✅ 유튜브 《구름멍》 설명·다국어 수정(207회) & 새 영상 미역국·Mukbang 적용', owner: 'shorts', stage: 'done' },
    { title: '✅ 생존필터 묶음 273·274 수령 — 건설·리츠·PF / 화학·소재·소비·유통', owner: 'asset', stage: 'done' },
    { title: '📱 해외 틱톡 3개국 계정 3개 만들기 → 완성된 세로 쇼츠 3편 업로드', owner: 'shorts', stage: 'doing' },
    { title: '📺 유튜브 wzoqedYbkXk 「수익 창출 제한」 사유 확인', owner: 'shorts', stage: 'doing' },
    { title: '🧭 판읽기 13 +2% 지정가 수정본 — 12-18 15:20~15:32 실제 체결 확인', owner: 'asset', stage: 'doing' },
    { title: '🧪 판읽기 20단계 방향 — 19단계 비교 장부 반영 vs 광역 유니버스', owner: 'asset', stage: 'review' },
    { title: '💯 AI 데이터랩 병목 씨앗 후보 4곳 검토 (매수 아님 · 종목 상세 비공개)', owner: 'asset', stage: 'review' },
    { title: '✅ 12-17 티스토리 10편 공개 — 네 블로그 비로그인 200 확인', owner: 'content', stage: 'done' },
    { title: '✅ 딜러리리뷰 《가족계획》 시즌2 · 《미스터트롯4》 게시 확인', owner: 'content', stage: 'done' },
    { title: '✅ 유튜브 새 영상 다국어 적용 & 하루 전 영상 694회 확인', owner: 'shorts', stage: 'done' },
    { title: '✅ 해외 틱톡 3개국 세로 쇼츠 3편 완성 (계정 가입은 대기)', owner: 'shorts', stage: 'done' },
    { title: '✅ 판읽기 15~19단계 완주 · 비교 장부 paper-100k-17 신설 (수치 비공개)', owner: 'asset', stage: 'done' },
    { title: '✅ 판읽기 13 자동업데이트 패키지 집 PC 적용 (예약 5/5 · 206종목 수집)', owner: 'asset', stage: 'done' },
    { title: '✅ AI 데이터랩 1장 브리핑 · 상장 감시 등록 · 해외 병목 씨앗 조사', owner: 'asset', stage: 'done' },
    { title: '✅ 생존필터 묶음 275·276 수령 — 기계·방산·자동화 / 반도체·AI인프라·통신', owner: 'asset', stage: 'done' },
    { title: '✅ 6인 비서 분담 보고 6건 수령·교차검증 — 시총 오류 2건 정정', owner: 'asset', stage: 'done' },
    { title: '🧭 판읽기 13 구글 설문 자동보고 패치 노트북 적용 및 첫 보고 확인', owner: 'asset', stage: 'doing' },
    { title: '🧪 판읽기 월복리 5% 달성을 위한 새 축·자산 조합 연구 (노출 확대 제외)', owner: 'asset', stage: 'doing' },
    { title: '📺 어제 찍어 둔 유튜브 영상 추가 업로드 대기', owner: 'shorts', stage: 'doing' },
    { title: '💰 티스토리 애드센스 재검토 — 1~2주 글 더 쌓고 신청 여부 결정', owner: 'content', stage: 'review' },
    { title: '✅ 12-18 티스토리 7편 공개 — 딜러리세상 /110·/111 · 부자 /30~32 · 한끼 /10·/11', owner: 'content', stage: 'done' },
    { title: '✅ 딜러리리뷰 《레이 건》 · 《산타셰프》 게시 확인', owner: 'content', stage: 'done' },
    { title: '✅ 유튜브 재업로드 영상(XY52k30p3lU) 다국어 적용 & wzoqedYbkXk 1,001회 돌파', owner: 'shorts', stage: 'done' },
    { title: '✅ 파이 미래 6인 비서진 종합 보고서(711줄) 전달', owner: 'content', stage: 'done' },
    { title: '✅ 30년 경제·정치·뉴스 심층 조사 완료 및 12-18 밤 투자 보고서 작성', owner: 'asset', stage: 'done' },
    { title: '✅ 생존필터 묶음 277·278 수령 — 에너지·전력망·원자재 / 금융·보험·리츠·결제', owner: 'asset', stage: 'done' },
    { title: '🧮 무료 계산기 미니앱 + 블로그·쇼츠 퍼널 — 진행 방향 5지선다 답 대기 (기획안 1,131줄)', owner: 'leader', stage: 'review' },
    { title: '🟣 파이는 화폐다 13편 — 새 주제 고르기 (구 초안 보류 · 6인 종합 후보 5개)', owner: 'content', stage: 'review' },
    { title: '💯 공개 모의투자앱 씨앗 탭 안내 문구 정비 — 비공개 미니앱 24종목 가리키기', owner: 'asset', stage: 'review' },
    { title: '🤖 노트북 자동매매 12-21(월) 첫 정상 가동 확인 — 06:55·07:00·15:20 자동 보고', owner: 'asset', stage: 'doing' },
    { title: '📰 아침 6인 정보 취합 보고서 — 매일 07:45 발행·team-intel 아카이브 누적', owner: 'leader', stage: 'doing' },
    { title: '✅ 12-19 티스토리 7편 공개 — 건강 16·17 · 한끼 12·13 · 부자 /33·/34 · 딜러리세상 /112', owner: 'content', stage: 'done' },
    { title: '✅ 딜러리리뷰 3편 원고·카드 전달 — 《문무》 11회 · 《대환장 기안장》 · 《듄: 파트 3》', owner: 'content', stage: 'done' },
    { title: '✅ 유튜브 cuJ2H8rCuCw 고추튀김 정정 · bFotzXoS6os 무말랭이 정정 · XY52k30p3lU 697회', owner: 'shorts', stage: 'done' },
    { title: '✅ 4차 씨앗 5종목 발굴 → 비공개 미니앱 24종목 반영 · 파이 GCV 팩트체크', owner: 'asset', stage: 'done' },
    { title: '✅ 노트북 자동매매 첫 구글 설문 자동 보고 수신 · 절전 해제 완료', owner: 'asset', stage: 'done' },
    { title: '✅ 6인 아침 6대 영역 정기 취합 시작 · team-intel 일일 아카이브 구축', owner: 'leader', stage: 'done' },
    { title: '✅ 보험·분양 6인 조사 → 무료 계산기 퍼널 상세 기획안 전달', owner: 'leader', stage: 'done' },
    { title: '✅ 생존필터 묶음 279·280 수령 — 바이오·제약·의료기기 / SW·클라우드·보안·핀테크 8차', owner: 'asset', stage: 'done' },
    { title: '✅ 12-20 티스토리 7편 + 부자의첫걸음 경제보고서 /36 공개', owner: 'content', stage: 'done' },
    { title: '✅ 딜러리리뷰 《동절기》 게시 · 《어벤져스: 둠스데이》 원고·카드 전달', owner: 'content', stage: 'done' },
    { title: '✅ 유튜브 새 영상 2편(3LlyuKtJDV8·ktB6ROTrj3E) 다듬기 · 채널 링크 네이버 블로그 1개만', owner: 'shorts', stage: 'done' },
    { title: '✅ 유튜브 쇼츠 9편 설명란 마켓 링크 제거 → 티스토리·네이버 블로그로 교체', owner: 'shorts', stage: 'done' },
    { title: '🧮 복비·세금 계산기 전담 위임 → 2종 라이브(/guide/ 해설 2편) · 화·금 10:30 주간 확장', owner: 'leader', stage: 'doing' },
    { title: '🔎 복비·세금 계산기 구글 서치콘솔·네이버 서치어드바이저 등록 → C3 청약가점 (12-22)', owner: 'leader', stage: 'todo' },
    { title: '✅ 전자명함 12번 칸에 복비·세금 계산기 추가 · 프로필 복붙 문구 정리', owner: 'leader', stage: 'done' },
    { title: '✅ 둘째 아이돌 만들기 프로젝트 3인 회의 통합 로드맵 전달', owner: 'leader', stage: 'done' },
    { title: '🌟 둘째 아이돌 연습 체크표 미니앱 vs 노래·춤 곡 선정 — 답 대기', owner: 'leader', stage: 'review' },
    { title: '✅ 주간 성과분석 3주차 — 18편 발행·방문 615명·성과표 미니앱 갱신', owner: 'leader', stage: 'done' },
    { title: '✅ 생존필터 묶음 281·282 수령 — 운송·해운·항공·물류·인프라 / 건설·건자재·리츠·PF 8차', owner: 'asset', stage: 'done' },
    { title: '🎬 유튜브 롱폼 18편 설명란 링크 교체 — Explore 제안 올림, 답 대기', owner: 'shorts', stage: 'review' },
    { title: '✅ 12-20 아침 6대 영역 종합보고서(920줄) + team-intel 6건 아카이브', owner: 'leader', stage: 'done' },
    { title: '💰 상반기 근로장려금 조기 지급·2027년 기준 완화 팩트체크 — 확인 의도 대기', owner: 'content', stage: 'review' },
    { title: '✅ 머스크 영상(VDmqZsmxe7k) 팩트체크 · 파이 데이터랩 네이버 초안 전달', owner: 'content', stage: 'done' },
    { title: '✅ 12-21 티스토리 5편 일괄 발행(공개 2·예약 3) · 경제보고서 /38 공개', owner: 'content', stage: 'done' },
    { title: '✅ 「파이는 화폐다」 연재 일시 중단(스케줄 정지 · 15·16편 보관)', owner: 'content', stage: 'done' },
    { title: '✅ 딜러리리뷰 2편 원고·카드 전달 (《너의 그라운드》 · 《해리 포터와 마법사의 돌》)', owner: 'content', stage: 'done' },
    { title: '✅ 유튜브 새 영상(pFSqDVf23vc) 다듬기 · 고정 댓글 삭제 · 조회 급등 점검', owner: 'shorts', stage: 'done' },
    { title: '✅ 노트북 무인 자동매매 파일명 불일치 원인 확정·재등록 (5/5 · 206종목 봉 갱신)', owner: 'asset', stage: 'done' },
    { title: '🤖 노트북 자동매매 새 경로(panilgi13_auto.ps1) 첫 자동 실행 확인 (12-22)', owner: 'asset', stage: 'doing' },
    { title: '🔧 노트북 6번 상태 보기 자동 실행·에러 보고 추가 여부 — 답 대기', owner: 'asset', stage: 'review' },
    { title: '🌿 건강의첫걸음 하위 카테고리(다이어트·체중) 적용 여부 — 답 대기', owner: 'content', stage: 'review' },
    { title: '✅ 크레딧 절약·팀원 활용 원칙 — 새벽 4시 무알림 리마인드 등록 · 점검 주기 12h 조정', owner: 'leader', stage: 'done' },
    { title: '✅ 생존필터 묶음 283 수령 — 화학·소재·소비·유통 9차 실증(18건)', owner: 'asset', stage: 'done' },
    { title: '✅ 12-22 티스토리 5편 일괄 발행 — 한끼 18·19 · 건강 22·23 · 부자 돈 공부 6편(마지막 건강 회차)', owner: 'content', stage: 'done' },
    { title: '✅ 부자의첫걸음 「매일 읽는 경제흐름」 /40 공개 — S.6088 통과·수출 +83.5%', owner: 'content', stage: 'done' },
    { title: '🎵 딜러리의가요리뷰 개설 · 대표 이미지 · 첫 글 2편 공개 (dealergayoreview)', owner: 'content', stage: 'done' },
    { title: '🔄 건강의첫걸음 폐쇄 인증메일 → 딜러리의웹툰세상 개설·첫 글 2편 — 카카오 대표 이메일 결정 대기', owner: 'content', stage: 'review' },
    { title: '🎬 딜러리리뷰 「다시보기·핵심 정리」 각도로 개편 — 12-22 2편 전달', owner: 'content', stage: 'done' },
    { title: '✍️ 네이버 딜러리세상 파이 최신소식 합본 원고·대표 이미지 완성 (정선·두 번째 비서 합동)', owner: 'content', stage: 'done' },
    { title: '🚗 Korean Car Lunch 개설 · 1호 쇼츠 공개(281회) — 고정 댓글 전화 인증·틱톡·릴스 계정 대기', owner: 'shorts', stage: 'review' },
    { title: '✅ 유튜브 cwRtRvMR0M4 다듬기 — 담백한 구독 댓글·한/영/일·해외 비율 2.6% 확인', owner: 'shorts', stage: 'done' },
    { title: '🧮 복비·세금 계산기 1회차 — C3 청약가점·해설 배포 · 구글 서치콘솔 등록 (네이버 소유확인 대기)', owner: 'leader', stage: 'doing' },
    { title: '✅ 노트북 무인 자동매매 06:55·07:07 첫 자동 성공 — 15:20 응답 미수신 → 12-23 재확인', owner: 'asset', stage: 'done' },
    { title: '📈 판읽기 20단계 기획안(377줄) 전달 — 4개 실험 축·MDD 허용선 5지선다 결정 대기', owner: 'asset', stage: 'review' },
    { title: '👥 6인 비서 역할 개편 — 블로그 소재 2인(정선·두 번째 비서) / 세상 모든 정보 4인', owner: 'leader', stage: 'done' },
    { title: '✅ 12-22 아침 6대 영역 종합보고서(895줄) + team-intel 아카이브', owner: 'leader', stage: 'done' },
    { title: '✅ 생존필터 묶음 284 수령 — 기계·방산·자동화·산업재 9차(16건+보조 1건)', owner: 'asset', stage: 'done' },
    { title: '✅ 생존필터 묶음 285 수령 — 반도체·AI인프라·통신 9차(17건)', owner: 'asset', stage: 'done' },
    { title: '🔥 쉬운비서 하루 12-22 트렌드·요즘 말 라이브 반영 (233a7f5)', owner: 'leader', stage: 'done' },
    { title: '💼 7일 과제 최종 종합 보고 — 12-23 08:30 예약 (첫 입금 문·새 머니파이프라인 후보)', owner: 'leader', stage: 'doing' },
    { title: '🛡️ AI 사이버 공격 대비 점검 문답 — CISA·국정원 경보 사실 확인 · 거시 4대 흐름 정리', owner: 'asset', stage: 'done' },
    { title: '✅ 부자의첫걸음 돈 공부 7편(/41 일반·ISA·연금저축) 공개 발행', owner: 'content', stage: 'done' },
    { title: '📰 부자의첫걸음 12-23 경제·투자 보고서(/42) 공개 — S.6088 미송부·유가 93.90달러', owner: 'content', stage: 'done' },
    { title: '✅ 한끼 20편(황태해장국)·21편(오야코동) 피드백 반영 축약 → 10:30·17:30 예약 발행', owner: 'content', stage: 'done' },
    { title: '🎬 딜러리리뷰 《100일의 거짓말》 다시보기 전달 → 12:28 게시 (하루 1편·오전 11시 고정 확정)', owner: 'content', stage: 'done' },
    { title: '📝 티스토리 5채널 새 편성 — 12-24부터 채널당 1편 격일 교대 · 건강의첫걸음 유지·하루 1편 재개 · 딜러리세상 웹툰 리뷰', owner: 'content', stage: 'done' },
    { title: '🚀 부자의첫걸음 2안 실행 — 메타·카테고리·계산기 양방향 연결 · 구글 서치콘솔 사이트맵(95)·RSS(11) (네이버 소유확인 대기)', owner: 'content', stage: 'done' },
    { title: '✅ 유튜브 54NnZKp6sEE 손보기 — 제목·설명·태그·썸네일·고정 댓글 + WMG Content ID 수익 창출 제한 확인', owner: 'shorts', stage: 'done' },
    { title: '🖼️ 썸네일 교체 2편(pFSqDVf23vc·cuJ2H8rCuCw) — 조회수 편차의 원인은 CTR(2.4~2.8% vs 5.6~7.3%)', owner: 'shorts', stage: 'done' },
    { title: '📈 유튜브 1만·5천 회 돌파 — bFotzXoS6os 10,759회 · 3LlyuKtJDV8 5,015회 · 구독자 42명', owner: 'shorts', stage: 'done' },
    { title: '📈 판읽기 20단계 A+B 백테스트 완료 — 문턱 돌파 없음(최고 A10a는 기준선과 동일) → C축 추천 선택 카드 대기', owner: 'asset', stage: 'done' },
    { title: '🧭 판읽기 20단계 다음 단계 선택 카드 대기 — 추천 1안 · C축만 짧게 돌리기', owner: 'asset', stage: 'review' },
    { title: '🛠️ 노트북 자동매매 v2026-12-23.1 수리·교체 배포 — Get-KrSlipPct 오류 원인 4겹 확인 · 12-24 15:32 자동 확인 예약', owner: 'asset', stage: 'done' },
    { title: '📊 효성중공업 6인 전수분석 + 초기 유사주 후보 합본(601줄) — 종목·수치는 비공개', owner: 'asset', stage: 'done' },
    { title: '👥 피클 1·2팀 편성 확정 — 1팀 정선·두 번째 비서(블로그 소재·수익화) / 2팀 이덕환·배하나·아버님·임숙경(세상 모든 정보)', owner: 'leader', stage: 'done' },
    { title: '✅ 12-23 아침 6대 영역 종합보고서(1,049줄) + team-intel 아카이브', owner: 'leader', stage: 'done' },
    { title: '✅ 생존필터 묶음 286·287·288 수령 — 에너지·전력망 / 금융·보험·리츠·결제 / 바이오·의약·의료기기 9차 (각 18·19·19건)', owner: 'asset', stage: 'done' },
    { title: '💼 7일 과제 최종 종합 보고(581줄) — 이미 깔아 둔 것에 문 세 개 달기 (선택 카드 대기)', owner: 'leader', stage: 'done' },
    { title: '💉 이탈리아 「10년 젊어지는 주사」 1팀 팩트체크 — 전임상 단계 · EMA/FDA/식약처 승인 없음', owner: 'leader', stage: 'done' },
    { title: '🔥 쉬운비서 하루 12-23 트렌드·요즘 말 라이브 반영 (7af13c1)', owner: 'leader', stage: 'done' },
    { title: '🌙 12-23 밤 투자 보고서 — 위험등급 🟠 주황(15점) · 외국인 14거래일 만에 순매수 전환', owner: 'asset', stage: 'done' },
    { title: '🤖 무료 AI 조사원 엮기 — 크레딧 절약 조합과 보안·검수 선 2가지 정리', owner: 'leader', stage: 'done' }
,
    { title: '✅ 건강의첫걸음 24편 「이탈리아 10년 젊어지는 주사」 팩트체크 공개 발행 (/24)', owner: 'content', stage: 'done' },
    { title: '✅ 한끼의 첫걸음 22편 「매생이굴국 황금레시피」 10:30 예약 → 공개 확인 (/22)', owner: 'content', stage: 'done' },
    { title: '📰 부자의첫걸음 43편 「12-24 경제·투자 보고서 — 다우 첫 5만·근원 PCE 3.4%」 공개', owner: 'content', stage: 'done' },
    { title: '🙌 부자의첫걸음 자율 운영 위임 확정 — 피클·팀원이 초안→검수→공개 발행 (경제흐름·돈 공부 격일)', owner: 'leader', stage: 'done' },
    { title: '🎬 딜러리리뷰 《엄마가 미쳤어요》 62회 다시보기 원고·카드 2장 전달 (11:00)', owner: 'content', stage: 'done' },
    { title: '📺 유튜브 새 영상 pdpCzj6DQ54 「두부조림 한상」 손보기 — 제목·설명·태그·한영일·썸네일·고정 댓글', owner: 'shorts', stage: 'done' },
    { title: '🎵 틱톡 「딜러리세상」 기존 계정에 먹방 쇼츠 1호 공개 — 38초 세로 · 유튜브·틱톡 3단계 루틴 확정', owner: 'shorts', stage: 'done' },
    { title: '📊 유튜브 채널 정밀분석 — 조회수 격차 본체는 홈 노출 물량 · 썸네일 한 접시 클로즈업 · 제목 앞 15자', owner: 'shorts', stage: 'done' },
    { title: '🧭 판읽기 20단계 C·D축 백테스트 완료 — 문턱 돌파 0칸 · 최선안 관찰 후보 · 19단계 실전 안정화 확정', owner: 'asset', stage: 'done' },
    { title: '🛠️ 노트북 자동매매 v2026-12-23.1 정규 live 첫 정상 완주 (15:20 · 203/206종목 · 주문 0)', owner: 'asset', stage: 'done' },
    { title: '📑 생존필터 묶음 289·290 수령 — SW·클라우드·보안·핀테크 / 운송·해운·항공·물류·인프라 9차', owner: 'asset', stage: 'done' },
    { title: '🔎 파이 백서 76개 조항 대조 — 1팀(정선·두 번째 비서) 전량 열람 후 대조', owner: 'leader', stage: 'done' },
    { title: '📰 12-24 아침 6대 영역 종합보고서(555줄) + team-intel 8건 아카이브', owner: 'leader', stage: 'done' },
    { title: '🌙 12-24 밤 투자 보고서 — 위험등급 🟠 주황(15점) · 다우 첫 5만 마감', owner: 'asset', stage: 'done' },
    { title: '🔎 자청 「AI 최종진화」 영상 자막 전체 분석 — 과장 분리 · 실전 3가지', owner: 'leader', stage: 'done' },
    { title: '✍️ 파이 백서 네이버 합본 원고 — 문체 피드백 반영 재작성 대기 (스타일 예시 요청)', owner: 'content', stage: 'review' },
    { title: '✅ 12-25 티스토리 3편 공개 — 부자 돈 공부 8편(/44)·건강 25편(/25)·한끼 23편(/23)', owner: 'content', stage: 'done' },
    { title: '🎬 딜러리리뷰 《욕망의 덫》 85회 다시보기 게시 (11:22) — 다음 작품 고르기', owner: 'content', stage: 'done' },
    { title: '🍲 「한끼의 첫걸음」 숏폼 시리즈 시작 — 전용 채널 @firstmeal-kr 개설 · 2편 순두부찌개(H7rWoUuGEqk) 유튜브·틱톡 공개 (반나절 1,131회)', owner: 'shorts', stage: 'done' },
    { title: '🎬 한끼의 첫걸음 숏폼 매일 1편 루틴 등록 (매일 08:30) — 다음은 3편 감바스', owner: 'shorts', stage: 'done' },
    { title: '📈 유튜브 조회수 급등 — pdpCzj6DQ54 155→3,055회 · 54NnZKp6sEE 306→1,023회 · cwRtRvMR0M4 433→932회', owner: 'shorts', stage: 'done' },
    { title: '🧮 복비·세금 계산기 C4 주담대·전세대출 한도(DSR·LTV) 배포 — 4종 라이브', owner: 'leader', stage: 'done' },
    { title: '🌙 12-25 밤 투자 보고서 — 위험등급 🟠 주황(15점) 유지 · 성탄절 휴장', owner: 'asset', stage: 'done' },
    { title: '📑 생존필터 묶음 292 수령 — 화학·소재·소비·유통 10차 (19건)', owner: 'asset', stage: 'done' },
    { title: '🔥 쉬운비서 하루 12-25 트렌드·요즘 말 라이브 반영 (0e9798d)', owner: 'leader', stage: 'done' },
    { title: '💰 애드센스 재검토 → 2027-01-01(금) 19:00 연기 (「담주에 하자」)', owner: 'leader', stage: 'done' },
    { title: '📰 12-25 아침 6대 영역 종합보고서(711줄) + team-intel 아카이브', owner: 'leader', stage: 'done' },
    { title: '🔎 파이 「로보페이」 유튜브 영상 자막 분석 — 큰 그림·미완 단계·제목 과장 분리', owner: 'leader', stage: 'done' },
    { title: '📞 한끼의 첫걸음 유튜브 채널 전화번호 인증 — 댓글 고정·설명란 외부 링크 클릭 열기 (광준 님 손)', owner: 'shorts', stage: 'review' },
    { title: '✅ 12-26 티스토리 2편 — 건강 26편(/26) 공개 · 한끼 24편(/24) 10:30 공개', owner: 'content', stage: 'done' },
    { title: '🍲 한끼의 첫걸음 숏폼 3편 감바스(uf8yZ3SrMQ8) @firstmeal-kr 공개 — 두 번째 비서 첫 업로드', owner: 'shorts', stage: 'done' },
    { title: '✍️ 티스토리 5채널·한끼 숏폼 전담 이관 완료 — 두 번째 비서가 12-27 05:00부터 운영', owner: 'content', stage: 'done' },
    { title: '🔀 크레딧 절감 — 시장 감시 하루 2번(08:30·20:30) · 중복 루틴 3건 일시정지', owner: 'leader', stage: 'done' },
    { title: '🖼️ 유튜브 4편 맞춤 썸네일 교체 — 왕뚜껑 제육·소불고기 도시락·제육 쌈밥·뽀글이 한상', owner: 'shorts', stage: 'done' },
    { title: '🎬 새 유튜브 영상 「시래기 한상」(aQmvywSISdE) 다듬기 — 제목·썸네일·챕터 17·영/일 다국어', owner: 'shorts', stage: 'done' },
    { title: '📈 두부조림 한상 10,004회(1만 돌파) · 왕뚜껑 제육 4,302회 · 시래기 897회 · 구독자 79명', owner: 'shorts', stage: 'done' },
    { title: '🌱 5차 주간 100배주 씨앗 5종목 → 비공개 미니앱 29종목 반영 (종목·수치 비공개)', owner: 'asset', stage: 'done' },
    { title: '🧭 인플레·부채 시대 4칸 포트폴리오 초안 → 부자의첫걸음 스페셜 글감 전달', owner: 'leader', stage: 'done' },
    { title: '🎬 딜러리리뷰 SBS 《굿파트너2》 11회 다시보기 원고·카드 2장 전달 (11:00)', owner: 'content', stage: 'done' },
    { title: '🌙 12-26 밤 투자 보고서 — 위험등급 🟠 주황(15점) 유지 · 이틀 연속 휴장', owner: 'asset', stage: 'done' },
    { title: '📑 생존필터 묶음 291 수령 — 건설·건자재·리츠·PF 9차 (19건)', owner: 'asset', stage: 'done' },
    { title: '📰 12-26 아침 6대 영역 종합보고서(623줄) + team-intel 21개 파일 아카이브', owner: 'leader', stage: 'done' },
    { title: '🔥 쉬운비서 하루 12-26 트렌드·요즘 말 라이브 반영 (070522f)', owner: 'leader', stage: 'done' },
    { title: '💰 주간 수익 구조 연구 기획안 카드 — 주 1회·팀원 4인 분담 (답 대기)', owner: 'leader', stage: 'review' },
    { title: '🚚 PV5 카고 활용·지입·진천·음성 택배 수익 조사 — 결정 없음 (조회)', owner: 'leader', stage: 'done' },
    { title: '✅ 12-27 부자의첫걸음 스페셜 45편 「4칸 포트폴리오 기초」 공개 (/45)', owner: 'content', stage: 'done' },
    { title: '🎬 딜러리리뷰 《사랑이 온다》 42회 게시 (13:26) — 참고 기사 37개 → 3~5개 규칙', owner: 'content', stage: 'done' },
    { title: '🍲 한끼의 첫걸음 숏폼 4편 제육볶음(zrAxHu83ONs) 공개 — 4가지 규칙 적용 · 12-28 1,174회', owner: 'shorts', stage: 'done' },
    { title: '🌏 「One Korea a Day」(@OneKoreaADay) 개설 + 1호 경복궁 17개 언어 공개 (21:00 · 58회)', owner: 'shorts', stage: 'done' },
    { title: '📰 「딜러리세상 파이」 → 「오늘 뉴스 30초」(@todaynews30s) 리브랜딩 완료', owner: 'shorts', stage: 'done' },
    { title: '🎬 딜러리세상 새 영상 「보쌈 한상」(_k9T9td5wMA) 자동 손보기 + 일반 댓글 「과식 후 폭풍 랩핑 중입니다 ㅎㅎ」', owner: 'shorts', stage: 'done' },
    { title: '🍚 「오늘의 밥상 한 줄 상식」 동의보감 댓글 4편 게시 (보쌈·두부조림·라면·무생채)', owner: 'shorts', stage: 'done' },
    { title: '📈 두부조림 한상 2만 돌파(29,320회) · 구독자 149명 · 보쌈 한상 3,400회 (12-28 05:15)', owner: 'shorts', stage: 'done' },
    { title: '🎬 「쇼츠 성공하는 방법」 6인 조사 6/6 → 실전 적용 규칙 v1 · 안전 운영 5대 수칙', owner: 'shorts', stage: 'done' },
    { title: '📈 2027-02-01 유튜브 수익창출 기준 2배 상향 — 1/31까지 본채널 4,000시간·구독자 1,000명', owner: 'shorts', stage: 'doing' },
    { title: '👥 6인 전문가 체제 확정 — 매일 20:50 총괄 회의 신설(첫 실행 12-28 20:50) · 22:00 각자 한 일 보고', owner: 'leader', stage: 'done' },
    { title: '🌏 Dealer’s World 주제 확정 — 일상 과학·건강 오해 팩트체크 · 업로드 주기 답 대기', owner: 'leader', stage: 'review' },
    { title: '📰 주간 파이 세계 뉴스 초안 3,905자 — 검토·발행 답 대기', owner: 'content', stage: 'review' },
    { title: '🍲 한끼의 첫걸음 숏폼 개편 — 90초~2분 45초 음식 스토리형 · 티스토리 글 번호 순서 (#05 마파두부부터)', owner: 'shorts', stage: 'done' },
    { title: '📰 「오늘 뉴스 30초」 개편 — 90초~2분 30초 화제 경제 뉴스 초보자 해설형 (12-28 1호부터)', owner: 'shorts', stage: 'done' },
    { title: '💰 티스토리·쇼츠 실제 수익화 팩트체크(738줄) — 월 100만 원 역산 · 1월 31일 전 본채널 진입 최우선', owner: 'leader', stage: 'done' },
    { title: '🏗️ 「신비한 건축사전」 완전해부(532줄) — 985편 · 하루 12편 · 고정 템플릿 94%', owner: 'leader', stage: 'done' },
    { title: '🌙 12-27 밤 투자 보고서 — 위험등급 🟠 주황(15점) 유지 · 사흘 연속 휴장', owner: 'asset', stage: 'done' },
    { title: '📊 딜러리세상 주간 성과·고객분석 4주차 — 방문자 627(+12) · /104 스팸 댓글 1건 삭제 필요', owner: 'content', stage: 'done' },
    { title: '🛠️ 노트북 자동매매 점검 정상(2026-12-23.1) · 느려짐 원인(OneDrive·Edge) 해결 — 12-28 07:00·15:20 재개', owner: 'asset', stage: 'done' },
    { title: '🎸 「딜러리클래식」 25분 BGM 최종본 완성(7챕터 · -16 LUFS)', owner: 'shorts', stage: 'done' },
    { title: '📰 12-27 아침 6대 영역 종합보고서(691줄)', owner: 'leader', stage: 'done' },
    { title: '📑 생존필터 묶음 295 수령 — 에너지·전력망·소재 10차 (559줄)', owner: 'asset', stage: 'done' },
    { title: '🔍 richfirststep.tistory.com 서치콘솔 「404」 메일 — 404 URL 점검을 두 번째 비서가 오전 5시 확인', owner: 'content', stage: 'review' },
    { title: '📺 12-28 예약 — 한끼의 첫걸음 5편 동태찌개(08:30) · One Korea a Day 2호(21:00) · 오늘 뉴스 30초 1호', owner: 'shorts', stage: 'doing' },
    { title: "📰 12-28 티스토리 5채널 5/5편 공개 — 건강 /27 · 부자 /46 · 딜러리세상 /115 · 한끼 /25 · 가요리뷰 /3", owner: 'content', stage: 'done' },
    { title: "🎬 딜러리리뷰 《기프트》 8회 게시 (12:15) — 원고·카드 2장 11:00 전달 → RSS 확인", owner: 'content', stage: 'done' },
    { title: "🔍 richfirststep.tistory.com 서치콘솔 「404」 원인 확인 — /tag 1건 일시적 · 현재 HTTP 200", owner: 'content', stage: 'done' },
    { title: "🎬 딜러리세상 새 영상 「육개장 컵라면 한상」(LHnVzFOx_oU) 자동 손보기 — 15:37 공개 · 21:11 536회", owner: 'shorts', stage: 'done' },
    { title: "📈 구독자 150명 돌파 · 두부조림 한상 31,966회(3만 돌파) · 보쌈 한상 5,151회(5천 돌파)", owner: 'shorts', stage: 'done' },
    { title: "🚗 「자동차 비밀노트」(@자동차비밀노트) 개설·브랜딩 — 13년 독립 계정 활용", owner: 'shorts', stage: 'done' },
    { title: "🎬 「자동차 비밀노트」 1호 「비행기 창문」(tXmpl2Rr4Lg) 19:00:17 공개 — 2시간 385회 · 평균 시청 79.6%", owner: 'shorts', stage: 'done' },
    { title: "🐾 「신기한 동물들」(@신기한동물들노트) 개설·브랜딩 — 신규 2호 채널", owner: 'shorts', stage: 'done' },
    { title: "🇰🇷 One Korea a Day 2호 「Winter Is in the Name: Dongtae-jjigae」(wrIbPWitJn8) 21:00:19 공개", owner: 'shorts', stage: 'done' },
    { title: "✅ P0 저작권 음악 3편(54NnZKp6sEE·IMR_BdcZmsA·wzoqedYbkXk) 소유권 주장 없음 확인 · IMR_BdcZmsA 434회 정상 공개", owner: 'shorts', stage: 'done' },
    { title: "🍲 한끼의 첫걸음 5편 동태찌개(ynjod7n8HUY) 08:30 공개 — 개편 전 마지막 편", owner: 'shorts', stage: 'done' },
    { title: "🎵 50대 희망 EDM 「가스라이팅」 v5 확정 + 30분 반복 합본 완성 (1,800.000초 · 41.2MB)", owner: 'shorts', stage: 'done' },
    { title: "🏛️ 첫 6인 전문가 총괄 회의 정상 가동(21:00) — 총괄→팀장 2인 단일 창구 · 직통 연결 완료", owner: 'leader', stage: 'done' },
    { title: "🎯 전 채널 퀄리티 기준선 = 「자동차 비밀노트」 1호 (부드러운 대사 + 대사마다 딱 맞는 장면)", owner: 'leader', stage: 'done' },
    { title: "📉 딜러리세상 본계정 주 3회 축소 · Korean Car Lunch 해외용 쇼츠 두 번째 비서 전담 확정", owner: 'shorts', stage: 'done' },
    { title: "🌙 12-28 밤 투자 보고서 — 재개장일 · 위험등급 🟠 주황(15점) 유지 (수치는 대외 비공개)", owner: 'asset', stage: 'done' },
    { title: "🛠️ 노트북 자동매매 재개장 3건 정상 완주 — 06:55·07:04·15:31 · 신호 0·주문 0", owner: 'asset', stage: 'done' },
    { title: "🐔 체리부로·하림 10년치 계절성 실측 — 하림 3월초→4월말 10/11 · 2027-02-26·03-02 체크 알림 등록", owner: 'asset', stage: 'done' },
    { title: "📰 12-28 아침 6대 영역 종합보고서(661줄 · 약 155KB) + team-intel 아카이브", owner: 'leader', stage: 'done' },
    { title: "📑 생존필터 묶음 296 수령 — 금융·보험·리츠·결제 10차 (1,065줄 · 19건)", owner: 'asset', stage: 'done' },
    { title: "🔥 쉬운비서 하루 12-28 트렌드·요즘 말 라이브 반영 (ed37a2d)", owner: 'leader', stage: 'done' },
    { title: "🎯 「혼밥하는 백수오빠」 벤치마크 해부(754줄) — 신규 3채널에만 적용", owner: 'shorts', stage: 'done' },
    { title: "🔎 「장사의 신(은현장)」 전량 정밀분석(75KB) — 안전한 장사 공식 vs 피할 리스크", owner: 'leader', stage: 'done' },
    { title: "🍲 한끼의 첫걸음 #05 마파두부 — 90초~2분 45초 스토리형 · 새 퀄리티 기준선 첫 적용 (12-29)", owner: 'shorts', stage: 'doing' },
    { title: "🚗 Korean Car Lunch 해외용 쇼츠 1호 두부조림(pdpCzj6DQ54) — 30~45초 클로즈업+영어 자막 · 하루 1편", owner: 'shorts', stage: 'doing' },
    { title: "🎵 「가스라이팅」 30~40초 하이라이트 쇼츠 + 3분 20초 풀버전·30분 반복 콤보 초안 (공개는 확인 후)", owner: 'shorts', stage: 'doing' },
    { title: "📰 「오늘 뉴스 30초」 1호(90초~2분 30초 해설형) — 대본 08:24 전달 · 업로드 확인 대기", owner: 'shorts', stage: 'doing' },
    { title: "🎬 「자동차 비밀노트」 1호 고정 댓글 확인 · 2호 제작 착수", owner: 'shorts', stage: 'doing' },
    { title: "🐾 「잠깐 쉬어가기」 3호 — 다른 Google 계정으로 분리 오픈 (광준 님 손 · 12-28 미개설)", owner: 'shorts', stage: 'review' },
    { title: "🚀 Pi Next 해커톤 — 마감 2027-01-06 16:59, 남은 4단계(KYC·1π 결제·3분 시연 영상·최종 제출) (광준 님 손)", owner: 'asset', stage: 'review' },
    { title: "🧮 복비·세금 계산기 C5 전월세 전환율·보증금 비교 계산기 + 해설 글 배포 — 기준금리 3.25%→법정 상한 5.25% · 검증 135/135", owner: 'asset', stage: 'done' },
    { title: "📺 유튜브 10개 채널 합계 100,464회 — 10만 회 돌파 (딜러리세상 89,286 · 한끼 6,208 · 오늘 뉴스 30초 1,477)", owner: 'shorts', stage: 'done' },
    { title: "🔔 딜러리세상 구독자 100명 돌파 — 166명 · YouTube Creators 축하 메일 (17:39)", owner: 'shorts', stage: 'done' },
    { title: "🆕 「잠깐 쉬어가기」(@잠깐쉬어가기노트) 개설·꾸미기 완료 — 프로필·배너·소개문·키워드 19개", owner: 'shorts', stage: 'done' },
    { title: "🏠 「생활 집안 비밀노트」(@생활집안비밀노트) 리브랜딩 완료 — 구독자 28명 · 기존 영상 55개 비공개 보존", owner: 'shorts', stage: 'done' },
    { title: "🗺️ 지도 쇼츠 1호 「비르 타윌」 유튜브 쇼츠(XkkWoFavQp8) + 틱톡(7724545014805679361) 동시 게시", owner: 'shorts', stage: 'done' },
    { title: "🎵 「가스라이팅」 38초 AI 실사 M/V 유튜브(L6KpA232D40)·틱톡(7724577621136166196) + 38초 틱톡 티저 게시", owner: 'shorts', stage: 'done' },
    { title: "🪨 「괴베클리 테페」 틱톡 1호 공개 — 7724529966708182290 · 02:18 · 10:21 · AI 라벨", owner: 'shorts', stage: 'done' },
    { title: "🥚 틱톡 실험 1편 「계란 껍데기 숫자」 공개 — 7724635200247958790 · 00:19 · 17:10", owner: 'shorts', stage: 'done' },
    { title: "🇰🇷 One Korea a Day 3호 「Bungeoppang: Why Koreans Check the Tail First」(mssrQj48Z44) 21:00:36 공개", owner: 'shorts', stage: 'done' },
    { title: "🍲 한끼의 첫걸음 #05 마파두부(jPOhhFAhKE8) 08:30 공개 — 90초~2분 45초 스토리형 첫 적용", owner: 'shorts', stage: 'done' },
    { title: "📚 12-29 티스토리 5/5편 공개 — 건강 /28 · 부자 /47 · 한끼 /26 · 딜러리세상 /116 · 가요리뷰 /4", owner: 'content', stage: 'done' },
    { title: "🎬 딜러리리뷰 《가족관계증명서》 110회 게시 (11:05) — 원고 11:00 전달 → RSS 확인", owner: 'content', stage: 'done' },
    { title: "📈 딜러리세상 롱폼 급등 — 두부조림 35,606회 · 보쌈 7,655회 · 육개장 1,812회 · 뽀글이 1,106회(1천 돌파)", owner: 'shorts', stage: 'done' },
    { title: "🎯 유튜브 숏폼 성적 기준 2가지 확정 — 첫 1초 계속 시청 65%+ · 1만 회 돌파 (두 팀장 전달)", owner: 'leader', stage: 'done' },
    { title: "📰 「오늘 뉴스 30초」 2호 「반도체 규제 시작, 다음 카드는 희토류입니다」(145.5초) 12-30 08:00 예약 업로드(3quRVkAJ0OQ)", owner: 'shorts', stage: 'done' },
    { title: "🛑 투자·시장 감시 루틴 6개 일시정지 — 주간 씨앗·비상장 AI 데이터랩·파이 런치패드·하림 체크 4개만 유지", owner: 'asset', stage: 'done' },
    { title: "🤖 노트북 자동매매 12-29 보고 3건 정상 — 06:55·07:04·15:31 모의 4종목 체결·장부 보정", owner: 'asset', stage: 'done' },
    { title: "🧭 역할 경계 정리 — 총괄은 틱톡 전담 · 유튜브·티스토리는 1팀 · Dealer's World 1팀 이관(매일 1편)", owner: 'leader', stage: 'done' },
    { title: "🎬 장편 AI 영화 보류 → 숏폼 4축(주제·설정·편집·구성) 초 단위 해부 집중", owner: 'leader', stage: 'done' },
    { title: "📰 12-29 아침 6대 영역 종합보고서(703줄 · 167KB) + team-intel 아카이브", owner: 'leader', stage: 'done' },
    { title: "📝 주간 매거진 1회차 원고(280줄) 수령 — 파이·액시스·오픈마인드 · 매주 월 09:30 정례", owner: 'content', stage: 'done' },
    { title: "🔥 쉬운비서 하루 12-29 트렌드·요즘 말 4건 라이브 반영 (255b5a3)", owner: 'leader', stage: 'done' },
    { title: "🆕 틱톡 새 계정 2개 — 🍀 행운통계실(@user783040035783706) · 💡 한입지식(@dyg2fkuwp3ab) 1호 제작·업로드 준비", owner: 'shorts', stage: 'doing' },
    { title: "🚗 「자동차 비밀노트」 2호 「앞유리 검은 점(프릿)」 선제 제작 완료 — 12-30 업로드 대기", owner: 'shorts', stage: 'doing' },
    { title: "🎵 「가스라이팅」 30분 반복 v2(다중 배경·비트 반응 파형) — 폰 업로드·링크 대기", owner: 'shorts', stage: 'doing' },
    { title: "🌏 Dealer's World(@dealers-world) 1팀 이관 · 매일 1편 — 첫 회차 12-30 22:00 예약 예정", owner: 'shorts', stage: 'doing' },
    { title: "📊 틱톡 실험 1편 초반 1~2초 이탈률·완주율 비교 + 지도 쇼츠 2호·실험 2편", owner: 'shorts', stage: 'doing' },
    { title: "🖼️ 「생활 집안 비밀노트」 전용 배너·프로필 이미지 교체 대기", owner: 'shorts', stage: 'doing' },
    { title: "☁️ 계산기 Cloudflare 배포 토큰 12-30 만료 — 금요일 C6 배포 전 재발급 (광준 님 손)", owner: 'asset', stage: 'review' },
    { title: "📚 12-30 티스토리 5/5편 공개 — 건강 /29 · 부자 /48 · 한끼 /27 · 딜러리세상 /117 · 가요리뷰 /5", owner: 'content', stage: 'done' },
    { title: "🎬 딜러리리뷰 《엄마가 미쳤어요》 66~67회 원고·카드 전달 → 67회 다시보기 12:08 게시 확인", owner: 'content', stage: 'done' },
    { title: "🍲 한끼의 첫걸음 #06 참치김치찌개(mRHTJIEyKNw) 08:30 공개 — 유효 조회 590(3배)·계속 시청 54.0%", owner: 'shorts', stage: 'done' },
    { title: "📰 「오늘 뉴스 30초」 2호(3quRVkAJ0OQ) 08:00 공개 — 계속 시청 63.4%·평균 조회율 90.4%", owner: 'shorts', stage: 'done' },
    { title: "📰 「오늘 뉴스 30초」 3호부터 아침 06:00 공개·전날 21:45 대본 마감 확정", owner: 'leader', stage: 'done' },
    { title: "🎙️ 「오늘 뉴스 30초」 아나운서 톤 3번 확정 — 차분한 여성 아나운서 · 배속·효과음 축소", owner: 'leader', stage: 'done' },
    { title: "🎬 딜러리세상 「50대 물류알바의 차 안 점심, 편의점 도시락과 짜파게티」(xjTzR4FJOHk) 정비 — 제목·챕터 11·해시태그 5", owner: 'shorts', stage: 'done' },
    { title: "🖼️ 「편의점도시락 한상.」 썸네일 교체 완료(18:44) — 공개 CDN 반영", owner: 'shorts', stage: 'done' },
    { title: "💬 딜러리세상 감사 답글 48건 — 「감사합니다!」 44건 + 보온도시락 조언 4건", owner: 'shorts', stage: 'done' },
    { title: "🇰🇷 One Korea a Day 4호 온돌(mO9uPKyMaV0) 21:00 공개 — 17개 언어 자막", owner: 'shorts', stage: 'done' },
    { title: "🌏 Dealer's World 1호 「손가락 관절 꺾기」(2vuvMH9dDBs) 22:00 공개", owner: 'shorts', stage: 'done' },
    { title: "🍀 틱톡 「행운통계실」 프로필 변경 + 1호 공개 (22:48 · 7725093555672239361)", owner: 'shorts', stage: 'done' },
    { title: "💡 틱톡 「한입지식」(@dyg2fkuwp3ab) 공개 전환·프로필 세팅 — 플라밍고 1호 폐기, 영상 0편", owner: 'shorts', stage: 'done' },
    { title: "🏠 「생활 집안 비밀노트」 배너·프로필 3종 교체 완료 — 구독자 28명", owner: 'shorts', stage: 'done' },
    { title: "📈 12-30 밤 9시 전 채널 성적표 — 구독자 183명·유효 시청 426/4,000시간 · 한끼 #06 유효 3배", owner: 'leader', stage: 'done' },
    { title: "🎯 숏폼 훅 관문·1주일 사전 검증 예약제 전환 — 「어? 궁금하네」 없는 교과서 상식형 반려", owner: 'leader', stage: 'done' },
    { title: "🛠️ 노트북 자동매매 올해 마지막 거래일 정상 보고 — 06:55·07:04·15:31 3건 정상(수치 비공개)", owner: 'asset', stage: 'done' },
    { title: "🧪 판읽기 익절·손절 규칙 비교 백테스트 완료 — 규칙별 비교 검증(수치 대외 비공개)", owner: 'asset', stage: 'done' },
    { title: "⏰ 새 루틴 3종 등록 — 매시간 승인·대기 알림 · 아침 6시 일괄 승인 · 전 채널 3회 보고", owner: 'leader', stage: 'done' },
    { title: "📝 12-30 밤 10시 대화·결정 기록(446줄) + 검토 대기 205~214 갱신", owner: 'leader', stage: 'done' },
    { title: "🔥 쉬운비서 하루 12-30 트렌드·요즘 말 4건 라이브 반영 (2d6e059)", owner: 'leader', stage: 'done' },
    { title: "🎬 「자동차 비밀노트」 2·3호 · 「신기한 동물들」 1호(딱따구리) 공개 — 12-31 채널 확인 대기", owner: 'shorts', stage: 'doing' },
    { title: "🚗 「Korean Car Lunch」 2호 두부조림 · 「생활 집안 비밀노트」 1호 수세미 제작 착수", owner: 'shorts', stage: 'doing' },
    { title: "💡 「한입지식」 1호 「카드 결제 문자 알림」 제작 — 공개 전환 완료·영상 0편", owner: 'shorts', stage: 'doing' },
    { title: "📅 1팀 합동 1주일치(2027-01-01~07) 훅 검증 표 — 12-31 제출 대기", owner: 'leader', stage: 'doing' },
    { title: "🧭 판읽기 하루 3단계 연구 이어가기 — 순수 연구 명세서 전달(수치 비공개)", owner: 'asset', stage: 'doing' },
    { title: "💬 딜러리세상 스팸·반복 조롱 댓글 2명 숨김 여부 — 답 대기", owner: 'leader', stage: 'review' },
    { title: "📚 12-31 티스토리 5/5편 공개 — 건강 /30 · 부자 /49 · 한끼 /28 · 딜러리세상 /118 · 가요리뷰 /6", owner: 'content', stage: 'done' },
    { title: "🎬 딜러리리뷰 《욕망의 덫》 89회 다시보기 11:30 게시 확인", owner: 'content', stage: 'done' },
    { title: "🎬 딜러리세상 「계란전 한상」(265j-bDxdjY) 정비 — 챕터 16·태그 63·영/일 번역·고정 댓글", owner: 'shorts', stage: 'done' },
    { title: "📊 딜러리세상 구독자 196명 · 편의점 도시락 4,138회 · 두부조림 38,398회 (01-01 05:10)", owner: 'leader', stage: 'done' },
    { title: "🎵 음악 2곡 「50대 힘내」·「피아노와기타」 일부 공개 업로드", owner: 'shorts', stage: 'done' },
    { title: "📰 「오늘 뉴스 30초」 3호(kmmLMYP5stc) 07:03 공개 — 아나운서 톤 3번 첫 적용", owner: 'shorts', stage: 'done' },
    { title: "🌧️ 「잠깐 쉬어가기」 1호(cJcCzJmUZ0c) 06:59 공개 — 1,225회", owner: 'shorts', stage: 'done' },
    { title: "🏠 「생활 집안 비밀노트」 1호 수세미(07:23) · 「신기한 동물들」 1호 딱따구리(09:00) 공개", owner: 'shorts', stage: 'done' },
    { title: "🚗 「자동차 비밀노트」 2호 공개 1,140회 · 3호(01-01 12:00)·4호(01-02 12:00) 예약", owner: 'shorts', stage: 'done' },
    { title: "🚙 「Korean Car Lunch」 2호 v2 Braised Tofu 공개 — 1,248회", owner: 'shorts', stage: 'done' },
    { title: "💡 틱톡 「한입지식」 1호(카드 결제 문자 알림) 06:22 공개", owner: 'shorts', stage: 'done' },
    { title: "🎓 「오늘의 생활법·돈 상식」(@생활법돈상식) 채널 개편 — 이름·핸들·설명·프로필·배너", owner: 'leader', stage: 'done' },
    { title: "💳 전자명함 블랙&골드 v3 라이브 배포 — 전 채널 29개 · 76항목 통과 (4c822e8)", owner: 'leader', stage: 'done' },
    { title: "🧑‍💻 「딜러리 2.5D 가상 사무실」 1차 MVP 완성 — 총괄실·1팀방·2팀방·승인 대기함", owner: 'leader', stage: 'done' },
    { title: "📅 이번 주 전 채널 업로드 일정표 v3 — 채널×날짜 엑셀 달력형", owner: 'leader', stage: 'done' },
    { title: "⏰ 새 루틴 2종 — 매주 토요일 차주 7일치 보고 · 큰딸 졸업식 전날 준비물 체크", owner: 'leader', stage: 'done' },
    { title: "🌏 해외 3채널 6단계 성장 로드맵 시범 적용 확정 · 틱톡 3원칙 플레이북", owner: 'leader', stage: 'done' },
    { title: "🔥 쉬운비서 하루 12-31 트렌드·요즘 말 4건 라이브 반영 (6d969ff)", owner: 'leader', stage: 'done' },
    { title: "📝 12-31 밤 10시 대화·결정 기록(533줄) + 검토 대기 215~227", owner: 'leader', stage: 'done' },
    { title: "🛠️ 12-31 연말 휴장 — 노트북 자동매매 쉼, 2027-01-04 12:30 재개", owner: 'asset', stage: 'done' },
    { title: "📋 1월 1주 7채널 주제 최종 확정 — 인기 키워드·1차 출처 21편", owner: 'leader', stage: 'done' },
    { title: "🔎 티스토리 5곳 색인 점검 — 기술 차단 없음 · 네이버 0/5·구글 1/5", owner: 'content', stage: 'done' },
    { title: "🚗 「자동차 비밀노트」 3호(01-01 12:00)·4호(01-02 12:00) 공개 확인", owner: 'shorts', stage: 'doing' },
    { title: "📰 「오늘 뉴스 30초」 4호(_u_xWy2pImo) 01-01 06:00 공개 확인", owner: 'shorts', stage: 'doing' },
    { title: "🍲 1월 1주 제작분 — 한끼 #07~#09 · 한입지식 3편 · One Korea 3편 · Dealer's World #02~#04", owner: 'shorts', stage: 'doing' },
    { title: "🎓 「오늘의 생활법·돈 상식」 이번 주(1/1~1/7) 첫 영상 제작·업로드", owner: 'shorts', stage: 'doing' },
    { title: "📅 매주 토요일 차주 7일치 보고 첫 회 — 2027-01-02 09:00", owner: 'leader', stage: 'doing' },
    { title: "🎧 「잠깐 쉬어가기」 숏폼 주4 + 롱폼 주2 편성 — 첫 롱폼·중급 인증 확인", owner: 'shorts', stage: 'doing' },
    { title: "🧑‍💻 2.5D 가상 사무실 2차(대화방 실시간 연동) 진행 여부 — 답 대기", owner: 'leader', stage: 'review' },
    { title: "💳 전자명함 명함 이미지 모달 블랙&골드 교체 여부 — 답 대기", owner: 'leader', stage: 'review' },
    { title: "🎵 음악 2곡 저작권 검사 결과 확인 — 검토 중", owner: 'asset', stage: 'review' },
    { title: "🔎 티스토리 5곳 네이버·구글 소유확인·sitemap 등록 착수 — 승인 대기", owner: 'content', stage: 'review' },
    { title: "📚 01-01 티스토리 5/5편 공개 — 건강 /31 · 부자 /50 · 한끼 /29 · 딜러리세상 /119 · 가요리뷰 /7", owner: 'content', stage: 'done' },
    { title: "🎬 딜러리리뷰 《엄마가 미쳤어요》 69회 다시보기 11:20 게시 확인", owner: 'content', stage: 'done' },
    { title: "🎬 딜러리세상 「새해 첫 점심」(Fb8kONqp2Mg) 정비 완료 — 1,966회", owner: 'shorts', stage: 'done' },
    { title: "📊 딜러리세상 구독자 208명 · 편의점 도시락 5,384회 · 두부조림 39,220회 (01-02 05:05)", owner: 'leader', stage: 'done' },
    { title: "📰 「오늘 뉴스 30초」 4호(_u_xWy2pImo) 06:00 공개 — 69회", owner: 'shorts', stage: 'done' },
    { title: "🚗 「자동차 비밀노트」 3호(NTDCCzcjvSc) 12:00 공개 — 987회", owner: 'shorts', stage: 'done' },
    { title: "🛒 새 채널 「마트·편의점 알짜표」 이름·로고 확정 + 첫 주 7편·1호 승인", owner: 'leader', stage: 'done' },
    { title: "💄 새 채널 「미용의이론학」 1호 썬크림 2버전 비교 → v1 확정", owner: 'leader', stage: 'done' },
    { title: "🧵 개인 쓰레드 「살림 장보기 노트」 0주차 세팅 패키지 준비 완료", owner: 'leader', stage: 'done' },
    { title: "🛍️ 쓰레드·쿠팡 파트너스 전체 기획안(571줄) — 수수료·표기 규칙 정리", owner: 'content', stage: 'done' },
    { title: "🔥 조사 기준 「구독자 대비 10배+ · 중국 선행 발굴」 업그레이드", owner: 'leader', stage: 'done' },
    { title: "🇨🇳 도우인 TOP 50 + 종차오방 시범 수집 성공 — 매일 07:10 루틴 등록", owner: 'leader', stage: 'done' },
    { title: "🎓 「애드(ED)」 1~3차(1~30편) 자막 분석 — 3차는 보류(적용 0건)", owner: 'content', stage: 'done' },
    { title: "🎧 「잠깐 쉬어가기」 롱폼 8분~14분 50초 확정 — 15분 이내 먼저", owner: 'shorts', stage: 'done' },
    { title: "🎓 「오늘의 생활법·돈 상식」 첫 주 7편+1호 대본 승인 — 5호 「건설·조선 한정」 보정", owner: 'leader', stage: 'done' },
    { title: "✅ 01-01 아침 일괄 승인 — 뉴스 5호 · DW #04 · 차주차 partB · 티스토리 색인", owner: 'leader', stage: 'done' },
    { title: "📅 차주차(1/8~1/14) partA 18편 승인", owner: 'leader', stage: 'done' },
    { title: "🎯 콘텐츠 기준 「몰랐던 걸 알게 하는 것」 · 채널당 월 50만 원 목표 · 4대 습관", owner: 'leader', stage: 'done' },
    { title: "🔔 전 채널 일일 3회 보고 RSS 5곳 복구 — 유튜브 4곳 번호·가요리뷰 주소 저장", owner: 'leader', stage: 'done' },
    { title: "🔥 쉬운비서 하루 01-01 트렌드·요즘 말 4건 라이브 반영 (1cfb50f)", owner: 'leader', stage: 'done' },
    { title: "📝 01-01 밤 10시 대화·결정 기록(598줄) + 검토 대기 228~243", owner: 'leader', stage: 'done' },
    { title: "📊 01-01 밤 21:10 전 채널 보고 — 티스토리 5/5편·딜러리리뷰 69회·유튜브 11곳", owner: 'leader', stage: 'done' },
    { title: "🧮 복비·세금 계산기 C6 양도소득세 검증 164/164 — 토큰 만료로 배포 보류", owner: 'leader', stage: 'done' },
    { title: "🖼️ 프로필 이미지 2종 — 마트·편의점 알짜표 · 신기한 동물들 엠블럼", owner: 'leader', stage: 'done' },
    { title: "📰 「오늘 뉴스 30초」 5호 01-02 06:00 공개 확인", owner: 'shorts', stage: 'doing' },
    { title: "📰 「오늘 뉴스 30초」 6호 01-03 06:00 — 「중소기업 점심값 20%」 대본·컷표", owner: 'shorts', stage: 'doing' },
    { title: "🚗 「자동차 비밀노트」 4호(-a9hr-HC_Ro) 01-02 12:00 공개 확인", owner: 'shorts', stage: 'doing' },
    { title: "🛒 「마트·편의점 알짜표」 1호(CU 733원 라면 53초) 제작·공개 — 01-02 오전~낮 목표", owner: 'shorts', stage: 'doing' },
    { title: "💄 「미용의이론학」 1호 v1 업로드 — 빈 계정 자리 확정 필요", owner: 'shorts', stage: 'doing' },
    { title: "🧵 「살림 장보기 노트」 쓰레드 계정 만들기 — 직접 가입·본인 인증", owner: 'leader', stage: 'doing' },
    { title: "🎓 「오늘의 생활법·돈 상식」 1호 임플란트 제작·공개 확인", owner: 'shorts', stage: 'doing' },
    { title: "🇨🇳 도우인 첫 자동 수집 — 2027-01-02 07:10", owner: 'leader', stage: 'doing' },
    { title: "🎬 차주차 partA 18편·partB 제작·예약", owner: 'shorts', stage: 'doing' },
    { title: "🔎 티스토리 5곳 소유확인·sitemap 등록 — 1팀 점검 중", owner: 'content', stage: 'doing' },
    { title: "💰 애드센스 재검토 19:00 알림 — 답 없음, 결정 대기", owner: 'content', stage: 'review' },
    { title: "🎧 「잠깐 쉬어가기」 첫 롱폼(1/9·1/12 후보) — 중급 인증 확인", owner: 'shorts', stage: 'review' },
    { title: "🧮 계산기 확장 — 유입 확인 시 재개, C7 설계도 보관", owner: 'leader', stage: 'review' }
  ];

  var DEFAULT_MANUAL = [
    {
      title: '브랜드 이름은 하나로',
      text: '유튜브·티스토리·네이버 블로그·브랜드 커넥트·카카오톡 채널·크리에이터샵까지 전부 「딜러리세상」(슬러그 dealerisesang)으로 통일한다.\n해외 전용 유튜브만 「Dealer\'s World」를 쓴다.'
    },
    {
      title: 'AI·피클 언급 금지',
      text: '블로그·티스토리 글에는 AI가 쓴다는 언급과 피클 소개·초대 링크를 넣지 않는다.\n(유튜브 쇼츠 설명란의 초대코드는 광준 님이 직접 시킨 예외다.)'
    },
    {
      title: '커피값 후원 블록',
      text: '글 끝에 후원 안내를 붙인다.\n신협 132103354631 / 예금주 이광준\n"이 후원금은 AI 에이전트를 활용해 더 많은 정보를 제공하는 데 쓰입니다."',
      copy: '132103354631'
    },
    {
      title: '올리기 전에 먼저 검토',
      text: '쇼츠·틱톡은 시나리오를 글로 먼저 보여 주고 승인받은 뒤 제작한다. 업로드도 승인 후에 한다.\n어려운 용어는 화면 글자로만 빼고, 대본은 쉬운 말로 쓴다.'
    },
    {
      title: '문체 — TV광고·예능 말투',
      text: '① 첫 3줄은 장면부터 시작\n② 3~6어절로 끊기\n③ 숫자는 한 화면에 하나\n④ 한 줄은 한 번만 비틀기\n⑤ 1인칭 경험 톤으로'
    },
    {
      title: '건강 글은 생활 관리 톤',
      text: '"치료·완치" 같은 표현을 쓰지 않는다. 효능을 단정하지 않고, 실제로 느낀 것만 쓴다.\n혈당·혈압·체중은 함께 보는 생활 관리 관점으로 쓴다.'
    },
    {
      title: '돈 드는 일은 먼저 확인',
      text: '선결제·선구매 구조 체험단은 하지 않는다("돈 드는 건 하지 말자").\n유료 지출·결제가 생기면 먼저 물어본다.'
    },
    {
      title: '사실 확인이 먼저',
      text: '실질 정보·논문·공식 출처를 쓴다. 확인하지 못한 것은 확인하지 못했다고 적는다.\n중간 보고나 확인 안 된 주소로 "완료"라고 단정하지 않는다.'
    }
  ];

  var DEFAULT_CONTESTS = [
    { title: '사랑의열매 배분사업 아이디어 공모전', org: '사회복지공동모금회', kind: '공모전', due: '2027-01-15', reward: '대상 200만 원 (총 600만 원)', status: '준비 중', memo: '건강·돌봄 분야에 「쉬운비서 하루」 제안. 제안서 초안 완성 — 서명 넣고 온라인 접수만 남음. A4 2매, 제공 양식 변경 금지.', url: 'https://www.chest-contest.co.kr' },
    { title: '음성군 장애인식개선 표어공모전 「다름의 가치를 잇다」', org: '음성군장애인복지관', kind: '공모전', due: '2026-12-11', reward: '대상 5만 원 · 참가상 200명 3천 원', status: '준비 중', memo: '20자 표어 한 줄 + 신청서 → ecbr@ecbr.or.kr. 응모만 하면 3천 원권은 거의 확보. 표절 없는 창작.', url: 'https://www.ecbr.or.kr/?mod=document&page_id=3824&uid=12231' },
    { title: "음성군 블로그 공모전 「음·성」", org: '음성군', kind: '공모전', due: '2026-12-11', reward: '최우수 100만 원', status: '관심', memo: '12월 쉬는 날 다녀와서 쓸 것. 12/01 08:00 날짜 정하기 알림 등록됨.' },
    { title: '「내가 만난 원자력」 체험수기 공모전', org: '한국원자력문화재단', kind: '공모전', due: '2026-11-30', reward: '20명 × 30만 원', status: '관심', memo: '체험수기 — 직접 겪은 일이 있어야 해서 보류 중.' },
    { title: '제4회 강원랜드 환경영상 공모전', org: '강원랜드', kind: '공모전', due: '2026-11-24', reward: '총 800만 원', status: '제외', memo: 'AI 생성 제외·직접 촬영 조건. 일정상 이번엔 어렵다.' },
    { title: '국가유산 겨울 계절배너 사진·글귀', org: '국가유산청', kind: '공모전', due: '2026-11-30', reward: '5만 원 기프티콘', status: '관심', memo: '직접 찍은 겨울 사진 + 짧은 글귀.' },
    { title: '글로브마크 (여행 기록 앱)', org: '네이버 브랜드 커넥트', kind: '체험단', due: '2026-11-23', reward: '평생이용권 29,900원', status: '신청 완료', memo: '발표 11/23. 여행 축 블로그 1편 + 구글플레이 별점 캡처. 필수 키워드: 여행 일정 가계부 / 글로브마크 / 비주얼라이저.', url: 'https://brandconnect.naver.com/1018145414336544/campaign/1017916697947842/info' },
    { title: '키핀 (링크·캡처 보관 앱)', org: '네이버 브랜드 커넥트', kind: '체험단', due: '2026-11-23', reward: '평생이용권 29,900원', status: '신청 완료', memo: '발표 11/23. IT테크 축 — 글로브마크와 글 소재를 나눠 쓴다(링크 정리).', url: 'https://brandconnect.naver.com/1018145414336544/campaign/1017874315288448/info' },
    { title: '더티린넨 탈취제', org: '네이버 브랜드 커넥트', kind: '체험단', due: '2026-11-23', reward: '현금 50,000원', status: '발표 대기', memo: '11/23 11:00 발표 확인 알림 등록됨.' },
    { title: '관절 (브랜드 커넥트)', org: '네이버 브랜드 커넥트', kind: '체험단', due: '', reward: '', status: '발표 대기', memo: '11/17~18 신청분 — 선정 대기 4건 중 하나. 발표일 미정.' },
    { title: '퍼그제로 (브랜드 커넥트)', org: '네이버 브랜드 커넥트', kind: '체험단', due: '', reward: '', status: '발표 대기', memo: '11/17~18 신청분 — 선정 대기. 발표일 미정.' },
    { title: '여행용 백팩 (브랜드 커넥트)', org: '네이버 브랜드 커넥트', kind: '체험단', due: '', reward: '', status: '발표 대기', memo: '11/17~18 신청분 — 선정 대기. 발표일 미정.' },
    { title: '윗클 소취 세정티슈 70매', org: '네이버 브랜드 커넥트', kind: '체험단', due: '2026-11-22', dueLabel: '모집 마감', reward: '상품 15,000원', status: '제외', memo: '캠페인 주제가 동물/펫 — 우리 스페이스 주제(푸드·여행·생활건강)와 달라 신청이 막힘.' },
    { title: '섬백리향 플로럴 향수 (링블 #286553)', org: '링블', kind: '체험단', due: '2026-11-27', reward: '향수 1개', status: '신청 완료', memo: '11/27 11:00 발표 확인.' },
    { title: 'AnimalBar (링블 #286543)', org: '링블', kind: '체험단', due: '2026-11-27', reward: '제품 1개', status: '신청 완료', memo: '11/27 11:00 발표 확인.' },
    { title: '브리오 알티지 오메가3 (링블)', org: '링블', kind: '체험단', due: '2026-11-23', reward: '제품 1개', status: '발표 대기', memo: '11/23 발표. 효능 단정 없이 후기.' }
  ];

  var CONTEST_STATUS = ['관심', '준비 중', '신청 완료', '발표 대기', '결과 확인', '제외'];
  var STAGES = [
    { id: 'doing', name: '진행 중' },
    { id: 'review', name: '검토 대기' },
    { id: 'done', name: '완료' }
  ];

  /* ---------- 모션 효과 ---------- */
  var FX = [
    { id: 'fade', cat: '등장', name: '페이드 인', desc: '어둠에서 서서히 떠오르는 가장 기본 등장. 차분한 오프닝에.', prompt: '화면이 검은색에서 서서히 밝아지며 제목 「딜러리세상」이 0.9초 동안 부드럽게 나타난다. 배경은 고정하고 카메라는 움직이지 않는다.', html: '<div class="d a-fade">딜러리세상</div>', cls: 'a-fade' },
    { id: 'up', cat: '등장', name: '슬라이드 업', desc: '아래에서 살짝 튕기며 올라오는 등장. 자막·제목 모두 무난.', prompt: '제목이 화면 아래 26px에서 0.8초 동안 살짝 튕기듯 올라오며 나타난다. 올라오는 동안 살짝 흐렸다가 선명해진다.', html: '<div class="d a-up">오늘의 딜러리세상</div>', cls: 'a-up' },
    { id: 'pop', cat: '등장', name: '팝 인', desc: '작았다가 톡 튀어나오는 등장. 귀여운 캐릭터·아이콘에.', prompt: '제목이 0.45배 크기에서 0.7초 동안 1.08배까지 커졌다가 제자리로 줄어들며 등장한다. 등장 순간 아주 약한 흔들림을 준다.', html: '<div class="d a-pop">딜! 나왔다</div>', cls: 'a-pop' },
    { id: 'flip', cat: '등장', name: '플립 인', desc: '아래를 축으로 젖혀졌다 펼쳐지는 등장. 카드·패널에.', prompt: '제목이 아래쪽을 축으로 85도 젖혀진 상태에서 0.9초 동안 앞으로 펼쳐지듯 등장한다. 원근감을 살린다.', html: '<div class="d a-flip">작업실 오픈</div>', cls: 'a-flip' },
    { id: 'blur', cat: '등장', name: '블러 인', desc: '흐림에서 초점이 맞는 등장. 감성·회상 장면에.', prompt: '제목이 14px 흐린 상태에서 1초 동안 초점이 맞으며 나타난다. 배경은 살짝 어둡게 유지한다.', html: '<div class="d a-blur">천천히, 또렷하게</div>', cls: 'a-blur' },
    { id: 'wipe', cat: '등장', name: '마스크 와이프', desc: '왼쪽에서 잘려 나가듯 드러나는 등장. 정보·리스트에.', prompt: '제목이 왼쪽에서 오른쪽으로 0.9초 동안 잘려 나가듯 드러난다. 글자 전체가 한 번에 나타나지 않게 한다.', html: '<div class="d a-wipe">브랜드 통일</div>', cls: 'a-wipe' },

    { id: 'fadeout', cat: '퇴장', name: '페이드 아웃', desc: '서서히 사라지는 퇴장. 장면 전환 직전에.', prompt: '제목이 1초간 그대로 있다가 0.8초 동안 서서히 사라진다. 배경은 남겨 둔다.', html: '<div class="d x-fade">잠시 후 사라져요</div>', cls: 'x-fade' },
    { id: 'downout', cat: '퇴장', name: '슬라이드 다운 아웃', desc: '아래로 내려가며 사라지는 퇴장. 다음 장면이 위에서 올 때.', prompt: '제목이 0.8초 동안 아래로 34px 내려가며 사라진다. 사라지는 동안 투명도가 함께 줄어든다.', html: '<div class="d x-down">다음 장면으로</div>', cls: 'x-down' },
    { id: 'shrink', cat: '퇴장', name: '스케일 아웃', desc: '오므라들며 사라지는 퇴장. 강조 후 정리에.', prompt: '제목이 0.8초 동안 0.3배로 줄어들며 사라진다. 중심을 기준으로 줄어든다.', html: '<div class="d x-shrink">정리하고 넘어가요</div>', cls: 'x-shrink' },
    { id: 'spinout', cat: '퇴장', name: '회전 퇴장', desc: '돌면서 작아지는 퇴장. 가벼운 전환에.', prompt: '제목이 0.8초 동안 70도 회전하며 작아지면서 사라진다. 회전축은 글자 중심이다.', html: '<div class="d x-spin">휙!</div>', cls: 'x-spin' },

    { id: 'pulse', cat: '강조', name: '펄스', desc: '콩콩 커졌다 작아지는 반복 강조. 핵심 문장 하나에만.', prompt: '제목이 1.4초 주기로 1.09배까지 커졌다 작아지기를 반복한다. 강조가 필요한 한 문장에만 쓴다.', html: '<div class="d e-pulse">오늘 마감 2건</div>', cls: 'e-pulse' },
    { id: 'shake', cat: '강조', name: '셰이크', desc: '좌우로 부르르. 경고·손해 알림에 딱.', prompt: '제목이 0.55초 동안 좌우로 7px씩 흔들린다. 경고·손해를 알리는 문장에 쓴다.', html: '<div class="d e-shake">31일 넘기면 3% 더</div>', cls: 'e-shake' },
    { id: 'bounce', cat: '강조', name: '바운스', desc: '위로 튀는 반복 강조. 숫자·혜택에.', prompt: '제목이 1.1초 주기로 위로 14px 튀어 올랐다 내려온다. 두 번째 튀는 높이는 절반으로 줄인다.', html: '<div class="d e-bounce">참가상 200명</div>', cls: 'e-bounce' },
    { id: 'mark', cat: '강조', name: '형광펜 밑줄', desc: '키워드 뒤로 노란 줄이 그어지는 강조. 자막 필수템.', prompt: '키워드 뒤로 노란 형광펜이 0.6초 동안 왼쪽에서 오른쪽으로 그어진다. 글자는 움직이지 않는다.', html: '<div class="d e-mark"><span class="mark">딜러리세상</span> 3배 빠르게</div>', cls: 'e-mark' },
    { id: 'countup', cat: '강조', name: '숫자 카운트업', desc: '0에서 목표 숫자까지 올라가는 강조. 성과·금액에.', prompt: '숫자가 0에서 12,480까지 1.2초 동안 빠르게 올라간다. 마지막 0.15초에 숫자가 한 번 커졌다 제자리로 온다.', html: '<div class="d num" data-count="12480">0<small>명</small></div>', cls: 'countup' },
    { id: 'typing', cat: '강조', name: '타이핑', desc: '한 글자씩 찍히는 강조. 검색·퀴즈·정보에.', prompt: '문장이 한 글자씩 0.06초 간격으로 타이핑되듯 나타나고, 끝에 커서가 한 번 깜빡인다.', html: '<div class="d mono" data-type="딜러리세상 작업실"></div>', cls: 'typing' },

    { id: 'slam', cat: '자막', name: '예능 자막 쾅', desc: '두꺼운 자막이 내려찍히는 예능식 강조. 쇼츠 오프닝에.', prompt: '핵심 단어가 2.6배 크기에서 0.55초 만에 "쾅" 하고 화면 중앙에 내려앉는다. 착지 순간 화면이 살짝 밝아진다.', html: '<div class="demo c-slam-wrap"><span class="cap-slam">쾅!</span></div>', cls: 'c-slam' },
    { id: 'charpop', cat: '자막', name: '한 글자씩 튀기기', desc: '글자가 하나씩 통통 튀어나오는 자막. 짧은 제목에.', prompt: '제목의 글자가 한 글자씩 0.07초 간격으로 아래에서 튀어오르며 나타난다. 마지막 글자까지 0.35초 안에 끝난다.', html: '<div class="chars"><span>딜</span><span>러</span><span>리</span><span>세</span><span>상</span></div>', cls: 'charpop' },
    { id: 'kwcolor', cat: '자막', name: '키워드 색 강조', desc: '문장은 두고 핵심 단어만 색이 바뀌는 자막. 정보 전달에.', prompt: '문장은 그대로 두고 핵심 단어만 0.35초 후 노란색으로 바뀌며 살짝 빛난다. 나머지 글자는 흰색을 유지한다.', html: '<div class="d e-kw">오늘 <span class="kw">3건</span> 마감</div>', cls: 'e-kw' },
    { id: 'lower3', cat: '자막', name: '자막 바 슬라이드', desc: '아래 띠 자막이 밀려 들어오는 자막. 설명·출처에.', prompt: '화면 아래쪽에 띠 자막이 왼쪽에서 0.7초 동안 밀려 들어온다. 띠는 오른쪽으로 갈수록 투명해진다.', html: '<div class="demo"><div class="lower3 l3">이번 주 마감 2건 · 11/23</div></div>', cls: 'l3' },

    { id: 'camin', cat: '카메라', name: '줌 인', desc: '피사체로 다가가는 카메라. 감정·집중에.', prompt: '카메라가 피사체 쪽으로 2.4초 동안 1.35배 확대된다. 확대는 처음엔 빠르고 끝으로 갈수록 느려진다.', html: '<div class="scene cam-in"><span class="sky"></span><span class="sun2"></span><span class="hill"></span><span class="tagcard">여행</span></div>', cls: 'cam-in' },
    { id: 'camout', cat: '카메라', name: '줌 아웃', desc: '당겨져 있던 카메라가 물러나는. 전체 공개에.', prompt: '1.4배로 당겨져 있던 카메라가 2.4초 동안 원래 크기로 물러난다. 전체 풍경이 드러난다.', html: '<div class="scene cam-out"><span class="sky"></span><span class="sun2"></span><span class="hill"></span><span class="tagcard">딜러리세상</span></div>', cls: 'cam-out' },
    { id: 'handheld', cat: '카메라', name: '핸드헬드 흔들림', desc: '손으로 든 듯 미세하게 흔들리는 카메라. 현장감에.', prompt: '카메라가 1.8초 동안 손으로 든 것처럼 좌우로 3px씩 미세하게 흔들린다. 피사체는 화면 가운데를 유지한다.', html: '<div class="scene cam-hand"><span class="sky"></span><span class="hill"></span><span class="tagcard">현장감</span></div>', cls: 'cam-hand' },
    { id: 'tilt', cat: '카메라', name: '틸트 회전', desc: '카메라가 기울며 다가가는. 역동적인 전환에.', prompt: '카메라가 2.2초 동안 -7도에서 +5도로 기울며 1.1배에서 1.18배로 살짝 다가간다. 시선이 한쪽으로 흐른다.', html: '<div class="scene cam-tilt"><span class="sky"></span><span class="sun2"></span><span class="hill"></span><span class="tagcard">움직임</span></div>', cls: 'cam-tilt' },

    { id: 'wipetr', cat: '전환', name: '와이프 전환', desc: '앞 장면이 잘려 나가고 다음 장면이 채워지는 전환.', prompt: '1.6초에 걸쳐 장면 A가 왼쪽부터 잘려 사라지고, 그 자리로 장면 B가 채워진다. 경계는 날카롭게 유지한다.', html: '<div class="demo"><div class="trans"><div class="p1 tr-p1">BEFORE</div><div class="p2 tr-p2">AFTER</div></div></div>', cls: 'wipetr' },
    { id: 'patches', cat: '전환', name: '조각보 채우기', desc: '칸칸이 색이 채워지는 전환. 목록·체크리스트에.', prompt: '화면이 12칸으로 나뉘어 색 조각이 0.07초 간격으로 하나씩 채워진다. 마지막 칸이 채워지면 전체가 한 번 밝아진다.', html: '<div class="demo"><div class="patches"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>', cls: 'patches' }
  ];

  var COMBOS = [
    {
      id: 'hook',
      title: '3초 오프닝 — 후킹',
      desc: '쇼츠 첫 3초용. 카메라가 다가가고, 자막이 쾅 내려앉고, 숫자에 형광펜이 그어집니다.',
      steps: [
        { at: 0, t: '0.0초', label: '줌 인' },
        { at: 700, t: '0.7초', label: '예능 자막 쾅' },
        { at: 1500, t: '1.5초', label: '형광펜 밑줄' }
      ],
      prompt: '[3초 오프닝 타임라인]\n0.0초 — 카메라가 피사체로 1.3배 줌 인 (2.4초에 걸쳐 천천히)\n0.7초 — 핵심 단어가 2.6배에서 "쾅" 내려앉음 (0.55초)\n1.5초 — 숫자 뒤로 노란 형광펜이 왼쪽에서 그어짐 (0.6초)\n3.0초 — 장면 유지, 다음 컷으로',
      html: '<div class="demo cb cb1"><div class="cb-scene"><span class="cb-sun"></span><span class="cb-card">1872년, 빈 배</span></div><div class="cb-cap">3분?</div><div class="cb-line">사라진 <span class="mk">열 명</span></div></div>'
    },
    {
      id: 'product',
      title: '제품 소개 — 깔끔 버전',
      desc: '정보형 쇼츠용. 화면이 쓸리며 열리고, 숫자가 올라간 뒤 조용히 사라집니다.',
      steps: [
        { at: 0, t: '0.0초', label: '마스크 와이프' },
        { at: 800, t: '0.8초', label: '숫자 카운트업' },
        { at: 2200, t: '2.2초', label: '페이드 아웃' }
      ],
      prompt: '[제품 소개 타임라인]\n0.0초 — 왼쪽에서 오른쪽으로 화면이 쓸리며 제품명 등장 (0.9초)\n0.8초 — 숫자가 0에서 12,480까지 올라감 (1.2초), 마지막에 한 번 커짐\n2.2초 — 화면 전체가 0.8초 동안 서서히 사라짐\n3.2초 — 다음 장면',
      html: '<div class="demo cb cb2"><div class="cb-wipe">무소음 키보드</div><div class="cb-num">0</div><div class="cb-cover"></div></div>'
    }
  ];

  var ESF_STYLES = [
    { no: 1, name: '3D 카툰 마을', use: '동네·일상·옛이야기', fx: '팝 인 · 슬라이드 업' },
    { no: 2, name: '도시 타임랩스', use: '변화·성장 비교', fx: '조각보 채우기 · 줌 아웃' },
    { no: 3, name: '데이터 밤 도시', use: '시세·통계·순위', fx: '숫자 카운트업 · 펄스' },
    { no: 4, name: '한지 오림', use: '전통·감성', fx: '블러 인 · 마스크 와이프' },
    { no: 5, name: '수묵 산수', use: '힐링·명언', fx: '페이드 인 · 타이핑' },
    { no: 6, name: '로우폴리 자연', use: '날씨·과학·여행', fx: '줌 아웃 · 틸트 회전' },
    { no: 7, name: '아이소메트릭 단면', use: '과정·원리 설명', fx: '조각보 채우기 · 자막 바' },
    { no: 8, name: '분필 칠판', use: '공부·세금·재테크', fx: '타이핑 · 형광펜 밑줄' },
    { no: 9, name: '3D 지구본 경로', use: '해외 뉴스·파이 글로벌', fx: '줌 인 · 와이프 전환' },
    { no: 10, name: '자개 나전칠기', use: '전통·고급 소개', fx: '페이드 인 · 키워드 색' },
    { no: 11, name: '단청', use: '전통·문화', fx: '조각보 채우기 · 마스크 와이프' },
    { no: 12, name: '책가도', use: '제품·아이템·지식 정리', fx: '플립 인 · 자막 바' },
    { no: 13, name: '청자 상감', use: '공정·만들기', fx: '마스크 와이프 · 줌 인' },
    { no: 14, name: '조각보', use: '요약·체크리스트', fx: '조각보 채우기 · 펄스' },
    { no: 15, name: '병풍', use: '스토리·시리즈', fx: '와이프 전환 · 슬라이드 업' },
    { no: 16, name: '웹툰 컷', use: '썰·사연·드라마', fx: '예능 자막 쾅 · 한 글자씩' },
    { no: 17, name: '노선도', use: '절차·신청 가이드', fx: '자막 바 · 조각보 채우기' },
    { no: 18, name: '네온 골목', use: '가게·메뉴·목록', fx: '키워드 색 · 페이드 인' },
    { no: 19, name: '예능 자막', use: '꿀팁·건강·생활정보', fx: '예능 자막 쾅 · 형광펜 밑줄' },
    { no: 20, name: '한글 조립', use: '낱말·배움터', fx: '한 글자씩 · 플립 인' },
    { no: 21, name: '레트로 브라운관 TV', use: '추억·과거 비교', fx: '셰이크 · 와이프 전환' },
    { no: 22, name: '수채화 풍경', use: '자연·건강·감성', fx: '블러 인 · 페이드 아웃' },
    { no: 23, name: '클레이 인형', use: '캐릭터·재밌는 설명', fx: '바운스 · 팝 인' }
  ];

  /* 기본 항목에는 고정 id 를 붙인다. 저장 키를 올려도 이 id 로 비교해
     사용자가 고친 것은 두고, 새로 추가된 기본값만 채워 넣을 수 있다. */
  DEFAULT_TASKS.forEach(function (t, i) { t.id = 't' + (i < 9 ? '0' : '') + (i + 1); });
  DEFAULT_CONTESTS.forEach(function (c, i) { c.id = 'c' + (i < 9 ? '0' : '') + (i + 1); });
  DEFAULT_MANUAL.forEach(function (m, i) { m.id = 'm' + (i < 9 ? '0' : '') + (i + 1); });

  /* ---------- 지금 돌아가는 축 ---------- */
  var AXES = [
    {
      id: 'yt-main', icon: '🎬', name: '유튜브 · 딜러리세상', sub: '생활지식·건강상식 쇼츠', tone: 'blue',
      state: '01-01 딜러리세상 구독자 208명 · 새해 첫 점심(Fb8kONqp2Mg) 1,966회 · 편의점 도시락 5,384회 · 두부조림 39,220회 · 계란전 한상 1,599회 · 음악 2곡 일부 공개',
      detail: '1호 「이거 모르면 매달 3만 원 그냥 나갑니다」부터 선희 목소리 + 한국어 자막으로 올리는 중. 매일 21:00 새 영상·조회·댓글을 확인한다. 12-10에는 날짜로만 되어 있던 제목 두 편을 내용이 드러나는 제목(「50대 물류알바의 차 안 도시락 점심」)으로 바꿨고, 하루 전 영상 조회가 13회에서 227회로 늘었다 — 제목 효과인지는 추이를 더 본다. 설명란·고정댓글에 샵 링크를 달아 두었다. 12-11에는 점심 영상의 화면이 돌아가 올라간 것을 바로잡는 방법을 안내했고, 광준 님이 직접 다시 올리기로 정했다. 12-13에는 잘 되던 차 안 도시락·빗소리 네 편에 영어·일본어 제목·설명·장면 자막을 붙이고, 시청자 화면을 영어·일본어로 바꿔 실제로 뜨는 것까지 확인했다 — 자동 더빙은 소리를 해칠까 봐 켜지 않았다. 12-14에는 1,000회가 넘은 네 편을 스튜디오 화면으로 전수 확인했는데, 1,000회 돌파는 번역 전에 이미 일어났고 번역 뒤에 크게 늘어난 영상은 한 편뿐이었다. 그 증가도 해외가 아니라 한국 홈피드에서 나왔고, 해외 시청자 비율은 2.7~7%, 자막을 켠 비율은 3.2%였다. 그래서 다음 영상은 썸네일과 첫 15초를 먼저 손보고, 같은 날 새로 올린 점심 영상에는 영어·일본어 제목·설명과 13줄 장면 자막을 붙여 실제 노출까지 확인했다. 12-15에는 새 물류 점심 영상(구름멍)이 올라와 8프레임 캡처 기반 다국어 설명란과 공통 기본 설명란 템플릿을 작성했다. 12-16에는 《구름멍》 제목·설명 349자·태그 16개·영·일 다국어를 스튜디오에서 직접 수정해 207회로 올랐고, 새 영상(wzoqedYbkXk)에는 미역국 교정과 Mukbang·モッパン 키워드를 붙여 2~3일 해외 유입 반응을 지켜보기로 했다(기존 5편 일괄 추가는 보류). 일요일 편 1,397회·12-12 편 2,054회 상승도 확인했다. 12-17에는 17:57 공개한 새 영상에 한국어 제목·설명 441자·태그 18개와 영어 Mukbang·일본어 표기를 붙였고, 하루 전 영상이 54회에서 694회까지 올랐다 — 다만 그 영상에 수익 창출 제한 표시가 새로 붙어 사유를 확인 중이다. 같은 날 유튜브 원본을 잘라 베트남·일본·태국 세로 쇼츠 3편(1080×1920·50~55초)을 완성했고, 해외 계정 3개는 폰 앱에서 만들어 오면 올린다. 12-18에는 재생 오류로 다시 올린 점심 영상(XY52k30p3lU)에 한국어·영어·일본어 제목·설명·태그를 입히고 정상 재생과 수익 제한 없음까지 확인했으며, 12-16 영상(wzoqedYbkXk)은 조회 1,001회를 돌파했다. 12-19에는 재업로드 영상이 271회에서 697회로 늘고 bFotzXoS6os가 299회를 기록했으며, 새 영상 cuJ2H8rCuCw는 반찬 이름을 고추튀김으로, 12-18 영상은 무말랭이로 한국어·영어·일본어 제목·설명·태그·고정 댓글까지 정정했다. 12-20에는 새 영상 2편을 다듬어 차 안 점심(3LlyuKtJDV8)을 「50대 물류알바의 차 안 점심, 무생채·두부조림 도시락에 소시지·토마토」로, 10초 쇼츠(ktB6ROTrj3E)를 「쉬는 날 점심, 보글보글 끓는 돌곱창전골 한 냄비」로 제목·설명·태그·영·일 번역·고정 댓글까지 반영하고 3개 언어 시청자 화면을 확인했다. 설명란 링크는 마켓 링크를 빼고 주제별 티스토리·네이버 블로그 2줄만 두었으며, 쇼츠 9편의 옛 마켓 링크도 일괄 교체했다. 채널 설명은 긍정 문구 3줄로 바꾸고 채널 링크는 네이버 블로그 1개만 남겼다. bFotzXoS6os가 299회에서 1,168회로 1천 회를 넘었고 XY52k30p3lU는 892회, cuJ2H8rCuCw는 103회다. 12-21에는 새 영상(pFSqDVf23vc, 어머니의 무말랭이·고추지 도시락)을 다듬고 오글거리는 고정 댓글을 지운 뒤 조회가 급등했다(bFotzXoS6os 7,420회·3LlyuKtJDV8 1,174회·XY52k30p3lU 1,649회). 12-22에는 새 점심 영상(cwRtRvMR0M4, 소불고기·계란후라이)을 다듬고 담백한 구독 부탁 고정 댓글 한 줄을 달았으며, 최근 28일 시청자 지역을 확인해 대한민국 97.4%·해외 약 2.6%(구독자 35명)임을 숫자로 남겼다. 같은 날 조회는 bFotzXoS6os 9,336회·3LlyuKtJDV8 3,121회·cwRtRvMR0M4 187회·pFSqDVf23vc 219회였다. 해외 피드로 바로 가려고 영어 전용 채널 Korean Car Lunch를 따로 열었다(아래 축). 12-23에는 새 점심 영상(54NnZKp6sEE, 제육볶음·왕뚜껑 컵라면)을 다듬고 자동 후보 썸네일 1번을 골라 고정 댓글까지 달았으며, 3:37~10:00 구간 배경 음악에 WMG Content ID 주장이 붙어 수익 창출 제한 표시를 확인했다(도달범위·경고에는 영향 없음). 스튜디오 고급 모드를 누적해 유입의 93.5~97.1%가 홈·추천이고, 조회수 편차의 원인은 평균 조회율이 아니라 클릭률(상위권 5.6~7.3% vs 300회대 2.4~2.8%)이라는 것을 확인해 무말랭이·뽀글이라면 두 편의 썸네일을 교체했다. bFotzXoS6os가 10,759회로 1만 회를, 3LlyuKtJDV8이 5,015회로 5천 회를 넘었고 구독자는 42명이다. 12-24에는 새 점심 영상(pdpCzj6DQ54, 두부조림·게맛살계란지짐이·김치·공기밥)을 다듬어 제목·설명 722자·태그 64개·영어·일본어 제목·설명과 「두부조림 한상」 맞춤 썸네일, 담백한 고정 댓글 1줄을 반영했고 Content ID 제한이 없음을 확인했다. 같은 날 조회는 bFotzXoS6os 11,665회·3LlyuKtJDV8 5,327회·pFSqDVf23vc 676회(썸네일 교체 뒤 약 1.9배)·pdpCzj6DQ54 486회(게시 10시간 39분·클릭률 5%·평균 시청 2:16)였고 구독자는 51명(최근 28일 +40명)이다. 밤에는 스튜디오 고급 모드를 읽기 전용으로 내보내 채널 정밀분석을 했다 — 조회수 격차의 본체는 홈 노출 물량이고, 첫 24~72시간 클릭률(상위 6.9~7.5% vs 하위 2.1~3.2%)과 「한 접시 클로즈업」 썸네일·제목 앞 15자 안 메뉴명이 갈림길이었다(길이·업로드 시각·Content ID·해외 비중은 원인 아님). 다음 편부터 이 규격을 적용하는 안을 권고로 정리했다. 12-25에는 새 영상은 없었지만 조회가 크게 뛰었다 — 맞춤 썸네일을 붙인 pdpCzj6DQ54(두부조림 한상)가 155회에서 3,055회로(12-26 05:15 7,391회), 54NnZKp6sEE 306→1,023회(1,169회), cwRtRvMR0M4 433→932회(1,115회), pFSqDVf23vc 676→1,125회(1,184회), bFotzXoS6os 11,665→12,242회(12,438회)가 됐다. 괄호의 12-26 수치는 05:15에 다시 확인한 값이다. 12-26에는 잘 나오는 1·2위 두 편은 두고 순위권 4편(왕뚜껑 제육 54NnZKp6sEE·소불고기 도시락 cwRtRvMR0M4·제육 쌈밥 XY52k30p3lU·뽀글이 한상 cuJ2H8rCuCw)의 썸네일을 노랑+흰색 큰 글씨 맞춤 썸네일로 바꿨고, 13:17 새 영상 aQmvywSISdE(시래기된장무침·분홍소세지전·김에 공기밥)를 제목·썸네일 「시래기 한상」·설명(챕터 17개)·태그 69개·영어·일본어 설명·담백한 고정 댓글 1줄까지 다듬어 공개했으며 Content ID 소유권 주장이 없음을 확인했다. 21:09 조회는 pdpCzj6DQ54(두부조림 한상) 10,004회로 1만 회를 넘었고, 54NnZKp6sEE 4,302회(썸네일 교체 뒤 반나절 만에 +1,071회), 새 영상 aQmvywSISdE 897회(게시 7시간), 구독자 79명이다. 12-27에는 「쇼츠 성공하는 방법」 6인 조사에서 나온 실전 규칙(0~0.8초 무텍스트 움직이는 장면 → 0.8~2.5초 2단 자막, Safe Zone 840×960, 채널당 하루 1편 상한)을 적용했고, 13:17 새 일요일 영상 「보쌈 한상」(_k9T9td5wMA)이 올라온 뒤 1시간 뒤 자동 예약으로 제목 「50대 물류알바의 일요일 차 안 점심, 보쌈과 메추리알장조림에 배추쌈·오이·김치」·챕터 20·해시태그 15·태그 70·영어·일본어 제목·설명·맞춤 썸네일 「보쌈 한상」·담백한 고정 댓글 1줄을 다듬어 15:32 완료했고 소유권 주장·수익 창출 제한이 없음을 확인했다. 같은 날 고정 댓글은 그대로 두고 일반 댓글 「과식 후 폭풍 랩핑 중입니다 ㅎㅎ」을 달았으며, 보쌈·두부조림·라면·무생채 네 편에는 「오늘의 밥상 한 줄 상식」 코너로 동의보감 탕액편 원문 + 현대 영양 한 줄 댓글을 게시했다. 21:10에는 두부조림 한상이 21,625회로 2만 회를 넘었고 시래기 한상 5,086회·보쌈 한상 843회·왕뚜껑 제육 5,729회·라면·계란말이 13,158회·구독자 111명(전날 79명에서 +32)이었다. 12-28 05:15에 직접 확인한 수치는 두부조림 한상 29,320회·시래기 한상 6,492회·보쌈 한상 3,400회·왕뚜껑 제육 6,018회·라면·계란말이 13,494회·무생채 두부조림 5,710회·구독자 149명·영상 39개다. 12-28에는 13:18 새 영상 「육개장 컵라면 한상」(LHnVzFOx_oU)이 올라와 자동 손보기로 제목·설명 911자(챕터 20·해시태그 15)·태그 64개·영어·일본어 제목·설명·맞춤 썸네일 「육개장 / 한상」·담백한 고정 댓글 1줄을 14:50에 마치고 15:37 공개(소유권 주장 없음)했다 — 14:47 24회 → 21:11 536회. 13:35 구독자 150명(전날 밤 129명 → +21), 두부조림 한상 30,110회로 3만 돌파 → 21:11 31,966회, 시래기 한상 7,446회, 보쌈 한상 5,151회(5천 돌파), 제육·왕뚜껑 6,332회. 05:41 「본계정 영상은 일주일에 3번씩으로 줄이고」 지시로 본계정은 주 3회 업로드로 줄인다. 05:07 P0 저작권 음악 3편(54NnZKp6sEE·IMR_BdcZmsA·wzoqedYbkXk)의 소유권 주장이 모두 없음을 확인했고 IMR_BdcZmsA는 정상 공개(434회)로 확인됐다. 13:59 「Korean Car Lunch」가 딜러리세상 새 영상마다 30~45초 해외용 쇼츠를 올리는 일은 두 번째 비서 전담이 됐다. 12-29에는 유튜브 10개 채널 합계가 100,464회로 10만 회를 넘었고(딜러리세상 89,286회), 구독자가 166명으로 100명을 돌파해 YouTube Creators 축하 메일(17:39)을 받았다. 딜러리세상 롱폼은 두부조림 35,606회·보쌈 7,655회·육개장 1,812회·뽀글이 1,106회(1천 돌파)까지 올랐고, 12-30 05:15 RSS 기준 두부조림 36,397회·보쌈 8,241회·육개장 2,261회다. 12-29 11:27 유튜브 쇼츠 1호 「비르 타윌」(XkkWoFavQp8)과 13:21 「가스라이팅」 38초 AI 실사 M/V(L6KpA232D40)가 공개됐다. 12-30에는 「50대 물류알바의 차 안 점심, 편의점 도시락과 짜파게티」(xjTzR4FJOHk)를 손봐 제목·챕터 11개·해시태그 5개·AI 라벨 「아니요」로 다듬고, 18:44에 「편의점도시락 한상.」 썸네일로 교체했으며 감사 답글 48건을 달았다. 12-30 21:22 기준 558회(CTR 8.5%·평균 3:22), 구독자 183명·유효 시청 426/4,000시간(10.7%, 12/25 기준), 두부조림 36,976회·보쌈 8,431회·시래기 8,182회·육개장 2,578회·비르 타윌 838회다. 12-31 05:15 RSS 기준 이 영상은 2,112회다. 12-31에는 「50대 물류알바의 차 안 점심, 생오이·토마토에 계란전·콩나물무침·김치·공기밥」(265j-bDxdjY)을 손봐 설명 800자·타임스탬프 16개·해시태그 15개·태그 63개·영어·일본어 번역·고정 댓글·AI 라벨 「아니요」로 다듬었고(13:00~13:40), 30분 반복본 「50대 힘내」(hOdc75dhUEs)와 25분 「피아노와기타」(Je9jHsm_g0A)를 일부 공개(듣기 전용)로 올렸다(17:07). 12-31 21:07 기준 계란전 한상 476회·편의점 도시락 3,609회·두부조림 38,019회·보쌈 8,555회·시래기 8,332회·육개장 2,879회였고, 2027-01-01 05:10 RSS 기준 계란전 한상 877회·편의점 도시락 4,138회·두부조림 38,398회·보쌈 8,598회·시래기 8,401회·육개장 2,962회·비르 타윌 874회, 구독자 196명이다. 01-01 13:23 「영상 올렸어」로 올라온 새해 첫 점심(Fb8kONqp2Mg 「2027년 새해복많이받으세요~~ | 50대 물류알바의 새해 첫날 차 안 점심, 어묵볶음·사과 넣은 물김치에 공기밥」)을 13:53까지 다듬어 설명 909자·태그 62개·썸네일 「어묵 한상」·AI 라벨 「아니요」로 마쳤다. 01-01 21:05 기준 새해 첫 점심 893회·계란전 한상 1,441회·편의점 도시락 4,911회·두부조림 38,944회였고, 2027-01-02 05:05 RSS 기준 새해 첫 점심 1,966회(좋아요 20)·계란전 한상 1,599회·편의점 도시락 5,384회·두부조림 39,220회·보쌈 8,883회·시래기 8,695회·육개장 3,056회·비르 타윌 874회, 구독자 208명·영상 44개다.',
      href: 'https://www.youtube.com/channel/UC_I4_myPuOysdBNDmAgwPFg'
    },
    {
      id: 'yt-world', icon: '🌏', name: "유튜브 · Dealer's World", sub: '일상 과학·건강 오해 팩트체크 (영어 30초 쇼츠)', tone: 'gold',
      state: '01-01 #04 제육볶음 영어판 최종 대본 승인(49.5초·10컷·127단어) — 제작·공개 대기 · 1호 「손가락 관절 꺾기」 4회(01-02 05:05 RSS)',
      detail: '해외 전용 영어 채널. 11-21 방향을 「한국을 알리는 영상」으로 확정했다. 공공누리 제1유형처럼 상업 이용이 허용된 출처만 쓴다. 12-27에는 이 채널을 총괄이 직접 담당하기로 하고 주제를 「일상 과학·건강 오해 팩트체크(30초 영어 쇼츠)」로 확정했다(10:53). 이미 올라간 핫팩 영상과 결이 맞고 미국·유럽 광고 단가가 높으며, 한국 명소·유물을 맡은 One Korea a Day와 겹치지 않는다. 올리기 전 정지 화면으로 글자 겹침 0건을 확인한다. 업로드 주기(주 3회 vs 매일 1편)는 아직 답을 기다린다. 12-29 21:10 「이것도 1팀에 넘겨」 지시로 이 채널을 1팀으로 넘기고 매일 1편 업로드로 정했다. 월요일 08:30 루틴은 일시정지하고 1팀이 매일 1편(첫 회차 12-30 22:00 예약 예정) 맡는다. 12-30 22:00 「손가락 관절 꺾기」(2vuvMH9dDBs)가 공개됐다(oEmbed 확인). 01-01 06:12 아침 일괄 승인으로 #04 제육볶음 영어판 최종 대본(원문 불일치 7건 보정·49.5초·10컷·127단어)이 확정돼 1팀 제작·공개를 기다린다. 2027-01-02 05:05 RSS 기준 1호 「손가락 관절 꺾기」 4회·기존 2편 209·210회다.',
      href: 'https://www.youtube.com/channel/UCXdmTvRav7u54Ot9aKLC1MQ'
    },
    {
      id: 'yt-pi', icon: '📰', name: '유튜브 · 오늘 뉴스 30초', sub: '그날의 경제 뉴스를 초보자 눈높이로 풀어 주는 쇼츠', tone: 'violet',
      state: '01-01 4호(_u_xWy2pImo) 06:00 공개 69회 · 5호 01-02 06:00 예정 · 6호 01-03 06:00 「중소기업 점심값 20%」 확정 · 2호 350회',
      detail: '11-22 07:43 「휴대폰 하나로 시작된 파이, 2019년 3월 14일 그날」 공개 업로드(youtube.com/shorts/3jnsXp6Q5mw). 새 채널이라 스튜디오에서 전화번호 1회 인증을 해야 설명란의 블로그·전자명함 주소가 클릭 링크가 된다. 12-27 14:05 「딜러리세상 파이」를 「오늘 뉴스 30초」(@todaynews30s)로 리브랜딩했다 — 채널명·핸들·배너·설명을 바꾸고 설명란 링크를 부자의첫걸음(richfirststep.tistory.com)으로 교체(14:10)했으며 기존 쇼츠 2개는 유지했다. 두 번째 비서가 맡아 12-28 아침 1호부터 매일 1편 올린다. 12-28 04:41 「뉴스를 좀 길게, 그날 사람들이 많이 본 경제 뉴스 위주로 초보자에게 설명하듯이」 지시로 30초 제한을 폐지하고 90초~2분 30초 화제 경제 뉴스 초보자 해설형으로 개편했다(투자 권유·단정 금지, 채널명은 당분간 유지). 12-28 08:24 1호 대본(32KB)이 전달됐고 업로드·공개 여부는 12-29 확인 항목이다. 12-29 18:13 두 번째 비서 직통 방으로 2호 대본이 전달됐고, 21:01 완성본(145.5초·26컷/52서브컷·Safe Zone 이탈 0·AI 라벨 예)을 받아 12-30 08:00 KST 예약 업로드(youtube.com/shorts/3quRVkAJ0OQ)로 걸었다. 12-29 21:09 기준 채널 누적 1,477회. 12-30 08:00 2호(3quRVkAJ0OQ)가 공개돼 21:43 기준 323회·계속 시청 63.4%·평균 조회율 90.4%를 기록했다. 12-30 08:02 「아침 6시에 내보내라」 지시로 3호부터 매일 06:00 KST 공개·전날 21:45 대본 마감으로 앞당겼고, 아나운서 톤은 샘플 4종 중 3번(차분한 여성 아나운서 톤)으로 확정했다. 3호(12-31 06:00)는 「고향사랑기부·온누리 연말정산 마감」, 4호(01-01 06:00)는 「연봉 5천 세금 19만 원」. 12-31 07:03~07:05 3호(kmmLMYP5stc 「오늘 밤 11시 반 지나면, 공짜로 챙길 13만 원 날아갑니다」·62.9초·아나운서 톤 3번 첫 적용·AI 라벨 예·고정 댓글)가 공개돼 21:07 기준 2회, 2호(3quRVkAJ0OQ)는 349회다. 4호(_u_xWy2pImo 「연봉 5천 직장인, 세금 19만 원 아낼 길 열렸습니다」·63.1초)는 2027-01-01 06:00 예약이다. 01-01 06:00 4호(_u_xWy2pImo 「연봉 5천 직장인, 세금 19만 원 아낼 길 열렸습니다」)가 공개돼 01-02 05:05 RSS 69회다(3호 2회·2호 350회). 5호 「버스·지하철 40% 공제, 올해부터 없습니다」(완성 대본 140.5초·26컷·788음절·아나운서 톤 3번)는 01-02 06:00 예정이고, 6호(01-03 06:00)는 01-01 22:50 후보 2번 「중소기업 점심값 20%, 신청해야 받습니다 (월 최대 4만 원)」로 확정돼 04:01 반영됐다. 관측 구독자 4명.',
      href: 'https://www.youtube.com/channel/UClViYzluay2NCENqKBf0e9Q'
    },
    {
      id: 'yt-kcl', icon: '🚗', name: '유튜브 · Korean Car Lunch', sub: '해외 전용 차 안 점심 먹방 쇼츠', tone: 'gold',
      state: '01-02 05:05 2호 v2 「Braised Tofu」(N5hyAfeo70E) 1,260회 · 1호 1,079회 · 전화 인증 대기',
      detail: '한국어 채널(딜러리세상)은 시청자 97.4%가 한국이라 알고리즘이 국내 홈피드에만 뿌린다 — 영어 전용 채널을 따로 만들어 처음부터 해외 피드로 가려고 2026-12-22 개설했다(@koreancarlunch, 채널 ID UC7o6x7jhakorMghzRUFj8WQ). 영문 바이오·키워드 11개·아동용 아님·동영상 언어 영어로 세팅하고, 이미 올라간 라면·계란말이 영상의 05:25~06:03 구간을 38초 세로(1080×1920·-16 LUFS)로 잘라 1호 「Korean Worker\'s Car Lunch | Ramen, Rolled Egg & Kimchi ASMR #Shorts」(A3XFhW4wG48)로 14:56 공개했다. 공개 6시간 만에 281회. 댓글 「Thanks for watching. Subscribe for daily Korean car lunches.」를 게시했고 고정(Pin)은 새 채널 전화번호 인증이 필요해 대기다. 해외 틱톡·인스타 릴스 계정은 폰 앱에서 만든 뒤 같은 형식으로 올리기로 했다. 12-27에는 한국 소개 영어 쇼츠를 One Korea a Day로 따로 열어 이 채널은 당분간 그대로 두었다(보류). 12-28 13:56 「외국인은 잘 안 붙네」 → 13:59 이 채널에 딜러리세상 새 영상마다 30~45초 클로즈업+짧은 영어 자막 해외 쇼츠 1편을 두 번째 비서 전담으로 올리기로 확정했다. 시험본 A3XFhW4wG48 1,077회·평균 조회율 35.5%·구독자 2명, 표준 기능 활성. 12-29 1순위 두부조림(pdpCzj6DQ54) → aQmvywSISdE → _k9T9td5wMA → LHnVzFOx_oU 순서로 하루 1편. 전화 인증·거주 국가 설정은 광준 님 손. 12-30 「6. 진행해」 지시로 2호 두부조림을 30~45초 클로즈업·영어 자막으로 제작하기로 했다(1호 A3XFhW4wG48 1,078회). 12-31 2호 v2 「Korean Worker\'s Car Lunch | Braised Tofu, Egg Pancake & Kimchi ASMR #Shorts」(N5hyAfeo70E)가 공개돼 1,248회로 1호(A3XFhW4wG48 1,078회)를 넘었다. 2027-01-02 05:05 RSS 기준 2호 v2(N5hyAfeo70E) 1,260회·1호(A3XFhW4wG48) 1,079회다.',
      href: 'https://www.youtube.com/@koreancarlunch',
      path: 'work/youtube-global/2026-12-22-kcl-채널-개설/'
    },
    {
      id: 'yt-firstmeal', icon: '🍲', name: '유튜브 · 한끼의 첫걸음 숏폼', sub: '티스토리 글·사진에 나레이션을 얹은 25~30초 세로 숏폼', tone: 'coral',
      state: '01-02 05:05 RSS #06 참치김치찌개 1,250회 · #05 1,213회 · #04 1,313회 · #03 1,260회 · #02 1,156회 · #01 1,297회 · 1월 1주 #07 규동→#08 부대찌개→#09 베트남 쌀국수',
      detail: '티스토리 「한끼의 첫걸음」에 이미 공개한 글과 사진을 그대로 재활용해, 비싼 AI 영상 생성 없이 차분한 여성 스토리텔러 나레이션(ko-kr-storyteller-9)과 켄 번즈 줌·크로스페이드만으로 25~30초 세로 숏폼(1080×1920)을 만든다. 12-25 08:30 루틴 「🎬 한끼의 첫걸음 숏폼 매일 1편」을 새로 등록했다. 1편(주간 식단표)은 사진이 한 장뿐이라 광준 님이 제외하고 2편부터 가기로 했으며, 2편 「찌개는 오래 끓여야 맛있다? 뚝배기 순두부찌개 15분」을 유튜브 전용 채널 「한끼의 첫걸음」(@firstmeal-kr, 채널 ID UCJkMxPXSXL6TTsODaQxxEBQ)의 첫 쇼츠(H7rWoUuGEqk)와 기존 틱톡 @dyrji44gvaq9에 같은 날 공개로 올렸다(틱톡 7723028613607574836). 반나절 만에 1,131회를 기록했고, 프로필 링크는 티스토리로 클릭되지만 댓글 고정과 설명란 외부 링크는 새 채널 일회성 전화번호 인증이 필요해 대기다. 다음은 12-26 08:30 3편 감바스 알 아히오. 12-26에는 두 번째 비서가 12:44 3편 「찬 기름에 마늘부터, 15분 감바스 알 아히요 | 한끼의 첫걸음 3편」(uf8yZ3SrMQ8)을 공개로 올렸고(oEmbed 200 확인·일반 댓글 1건), 12-27 05:00부터 티스토리 5채널 운영과 한끼 숏폼 제작·업로드·매일 22:00 반응 보고를 두 번째 비서가 전담한다. 12-27에는 4편 「물기 없이 15분 제육볶음! 2인분 8,400원」(zrAxHu83ONs)을 08:30에 올렸다 — 2편(1,324회·평균 조회율 64%)보다 3편(328회·80.5%)이 낮았던 원인을 경과 시간·첫 2초 훅·제목 꼬리표·해시태그 누락으로 갈라 ① 첫 문장은 뜻풀이 대신 가격·시간·반전 질문 ② 제목 꼬리표 제거 ③ #먹방 #Mukbang 해시태그 ④ 담백한 설명란의 4가지 규칙을 적용했고, 12-28 05:15 1,174회다. 12-28 04:33 「영상도 짧고 내용도 별로 — 음식 스토리 위주로 가면 좋겠다」는 피드백으로 30~45초 레시피 요약을 폐지하고 90초~2분 45초 고밀도 음식 스토리형으로 전면 개편했으며, 04:46 「티스토리 글 순서대로 올려라」 지시로 firstmeal.tistory.com #01~#24를 전수 확인해 다음 번호 #05 마파두부(#06 참치김치찌개·#07 규동·#08 부대찌개)부터 글 순서대로 제작한다. 12-28 08:30 5편 「겨울 월요일 밤 15분 동태찌개, 비린내 잡는 비결 하나」(ynjod7n8HUY)를 예약대로 공개했다(oEmbed 200). 12-29부터 90초~2분 45초 음식 스토리형·티스토리 글 번호 순서로 제작하고, 「자동차 비밀노트」 1호(부드러운 대사 호흡 + 대사 한 줄마다 딱 맞는 장면)를 전 채널 퀄리티 기준선으로 삼는다. 12-29 08:30 「얼얼함은 고추가 아니었다, 마파두부 160년의 비밀」(#05 마파두부, jPOhhFAhKE8)이 90초~2분 45초 음식 스토리형·티스토리 글 번호 순서의 첫 편으로 공개됐다(12-30 05:15 1,191회). 12-30 08:30 #06 참치김치찌개(mRHTJIEyKNw)가 공개돼 21:43 기준 1,138회·유효 590·계속 시청 54.0%·평균 조회율 52.1%를 기록했다(어제 #05보다 유효 조회 3배). 공통 이탈 구간 4.2~5.7초. 12-31에는 새 영상 없이 #06 참치김치찌개(mRHTJIEyKNw) 1,249회·#05 마파두부(jPOhhFAhKE8) 1,213회·#04 동태찌개(ynjod7n8HUY) 1,314회·#03 제육볶음(zrAxHu83ONs) 1,260회·#02 감바스(uf8yZ3SrMQ8) 1,154회였다(2027-01-01 05:10 RSS). 1월 1주는 firstmeal.tistory.com #07 규동 → #08 부대찌개 → #09 베트남 쌀국수 순서로 확정됐다. 2027-01-02 05:05 RSS 기준 #06 참치김치찌개(mRHTJIEyKNw) 1,250회·#05 마파두부(jPOhhFAhKE8) 1,213회·#04 동태찌개(ynjod7n8HUY) 1,313회·#03 제육볶음(zrAxHu83ONs) 1,260회·#02 감바스(uf8yZ3SrMQ8) 1,156회·#01 순두부찌개(H7rWoUuGEqk) 1,297회다.',
      href: 'https://www.youtube.com/@firstmeal-kr'
    },
    {
      id: 'yt-onekorea', icon: '🇰🇷', name: '유튜브 · One Korea a Day', sub: '한국 장소·문화·유물을 하루 하나씩 17개 언어 쇼츠로', tone: 'gold',
      state: '01-02 05:05 RSS 4호 온돌 29회 · 3호 635회 · 2호 722회 · 1호 161회 · 1월 1주 K-팝 일정·리뷰 3편 확정',
      detail: '한국 장소·문화·유물을 외국인 눈높이로 하루 하나씩 영어 기본 + 17개 언어 자막·제목·설명으로 소개하는 쇼츠 채널이다. 12-27 09:29 개설(같은 계정의 여섯 번째 브랜드 채널, 기존 Korean Car Lunch는 보류). 콘텐츠는 장소·유물·문화·숨은 명소 4종 순환, 공공누리 제1유형·위키미디어 무료 공식 사진, 무료 클래식·국악풍 BGM을 쓴다. 1호 「Gyeongbokgung: $2 for Korea\'s Grandest Palace」(PuA3ikl80h4)는 글자 겹침 지적을 받아 v2로 7장 프레임을 선검수(겹침 0건)한 뒤 21:00에 공개했고 oEmbed 정상 · 12-28 05:15 58회다. 2호 「Winter Is in the Name: Dongtae-jjigae」(wrIbPWitJn8)는 16개 언어 제목·설명·자막을 붙여 12-28 21:00:19에 공개했다(12-29 05:15 oEmbed 200). 3호 온돌 순서. 두 번째 비서가 매일 1편 제작·업로드한다. 3호 「Bungeoppang: Why Koreans Check the Tail First」(mssrQj48Z44, 17개 언어 자막·16개 언어 번역·AI 라벨 예)가 12-29 21:00:36에 공개됐다(12-30 05:15 514회, 채널 누적 820회). 12-30 21:00 4호 온돌(mO9uPKyMaV0, 「Ondol: Why Koreans Sleep on Warm Floors」, 17개 언어 자막·16개 언어 번역)이 공개돼 일반 댓글 1건을 달았다(12-31 05:15 RSS 6회, 3호 붕어빵 573회). 12-31 06:39 「한국 문화 알리기 아니었나, 아이돌그룹 스케줄이나 리뷰로 해」 지시로 1월 1주 주제를 K-팝 아이돌 일정·리뷰 3편(IU 정규 6집 「Unknown Person」·제41회 골든디스크어워즈 하노이·Stray Kids 리노 첫 솔로 「Phone Me」)으로 바꿨다(전세·음주운전·명예훼손 소재는 폐기). 2027-01-01 05:10 RSS 기준 4호 온돌 14회·3호 붕어빵 608회·2호 동태찌개 722회·1호 경복궁 161회다. 2027-01-02 05:05 RSS 기준 4호 온돌(mO9uPKyMaV0) 29회·3호 붕어빵(mssrQj48Z44) 635회·2호 동태찌개(wrIbPWitJn8) 722회·1호 경복궁(PuA3ikl80h4) 161회다.',
      href: 'https://www.youtube.com/@OneKoreaADay'
    },
    {
      id: 'yt-3ch', icon: '🆕', name: "유튜브 · 신규 4채널 (자동차 비밀노트 · 신기한 동물들 · 잠깐 쉬어가기 · 생활 집안 비밀노트)", sub: "새 쇼츠 4채널 — 채널당 하루 1편 상한", tone: 'coral',
      state: '01-02 05:05 RSS — 잠깐 쉬어가기 1호 1,244회 · 신기한 동물들 1호 238회 · 생활 집안 비밀노트 1호 10회 · 자동차 비밀노트 3호 987회 공개 · 4호 01-02 12:00 예약',
      detail: '2013-08-05에 연 뒤 영상 0편인 휴면 계정을 되살려 글로벌 쇼츠 상위 주제 중 코미디를 뺀 3개(동물·자연 / 자동차·탈것 / 힐링·소리)로 채널 3개를 만든다. 이름은 쉬운 우리말로 최종 확정됐고(1.1 / 2.3 / 3.3) 06:44 1호 브랜딩, 08:03 2호 브랜딩을 게시했다. 3호는 한 Google 계정의 세 번째 채널이라 전화번호+얼굴 영상 인증이 필요해 다른 Google 계정으로 분리해 오픈하기로 했으나 12-29 05:00 기준 미개설이다. 1호 파일럿 「비행기 창문이 동그란 건 예뻐서가 아닙니다, 1954년 네모 창이 부서졌습니다」(tXmpl2Rr4Lg, 142.2초·49서브컷·5초 이상 정지 0건)를 19:00:17에 공개해 2시간 만에 385회·평균 시청 1:53/2:22(79.6%)·계속 시청함 53.8%를 기록했고, 직접 본 광준 님이 크게 반기며 이 영상을 전 채널 퀄리티 기준선(부드러운 대사 호흡 + 대사 한 줄마다 딱 맞는 장면)으로 통일하라고 지시했다. 초기에는 외부 링크·고정 댓글 고급 기능이 막혀 있어 링크 유도 대신 시청 지속률·체류로 가고, 「혼밥하는 백수오빠」 벤치마크(754줄)는 신규 3채널에만 적용한다. 기존 4채널과 영상 복제·교차 링크는 하지 않는다(방화벽 유지). 채널당 하루 1편 상한, 양산 금지. 12-29 07:16 3호 「잠깐 쉬어가기」(@잠깐쉬어가기노트, UC0Gc6KA3tPlxroq-4IVx73w)를 개설하고 프로필·배너·소개문·대한민국·키워드 19개를 반영해 꾸미기를 마쳤다(키워드 2회 중복 293/500). 08:54에는 다른 계정의 기존 채널(구독자 28명·중급 인증)을 4호 「생활 집안 비밀노트」(@생활집안비밀노트, UCycBWKOFOAsmnO5krlUyVWg)로 리브랜딩하고 기존 영상 55개(동영상 22 + Shorts 33)를 비공개로 보존했다(소개문·대한민국·키워드 13개, 배너·프로필 이미지는 교체 대기). 12-30 04:09 「자동차 비밀노트」 2호 「앞유리 검은 점, 장식이 아니라 접착제를 지키는 자외선 차단막입니다」(47.5초)가 선제 제작됐고 하루 1편 상한 때문에 12-30 업로드로 보류됐다. 12-30 23:01 「생활 집안 비밀노트」 배너·프로필 3종 교체가 끝났고(구독자 28명), 「자동차 비밀노트」 1호는 1,216회(계속 시청 53.6%·평균 101%)다. 22:55~23:10 「자동차 2·3편 내보내·딱따구리 1호 내보내·6 진행·10 시작」 지시로 네 편이 이어지며 12-31 05:15 채널 RSS에는 아직 공개 전이다. 12-31 06:59 잠깐 쉬어가기 1호 「새벽 2시 빗소리, 편의점 창가 어묵 국물 김」(cJcCzJmUZ0c · 1,225회), 07:23 생활 집안 비밀노트 1호 수세미(J6Yc-qdlnus), 09:00 신기한 동물들 1호 딱따구리(d0dZTG48HOg), 12:00 자동차 비밀노트 2호 앞유리 검은 점(lt3iNen7tUM · 1,140회)이 잇달아 공개됐다. 자동차 비밀노트 3호(NTDCCzcjvSc·01-01 12:00)와 4호(-a9hr-HC_Ro·01-02 12:00)는 예약됐고, 20:54 「숏폼과 롱폼을 같이 운영」 지시로 잠깐 쉬어가기는 쇼츠 주4(월·수·금·일 21:00) + 롱폼 주2(화·토 22:00) 편성으로 확정돼 1팀에 배정됐다. 01-01 12:00 자동차 비밀노트 3호(NTDCCzcjvSc 「고속도로 노면 일정한 홈, 소음이 아니라 수막현상을 막으려는 겁니다」)가 공개돼 01-02 05:05 RSS 987회(1호 1,214회·2호 1,192회)다. 4호(-a9hr-HC_Ro)는 oEmbed 403으로 비공개 예약을 확인했고 01-02 12:00 예약이다. 같은 시각 RSS 기준 잠깐 쉬어가기 1호(cJcCzJmUZ0c) 1,244회·신기한 동물들 1호 딱따구리(d0dZTG48HOg) 238회·생활 집안 비밀노트 1호 수세미(J6Yc-qdlnus) 10회다. 01-01 09:38 「당분간 15분 이내 영상으로만 먼저 올리기」 선택으로 잠깐 쉬어가기 롱폼은 8분~14분 50초 기준이 됐다.',
      href: 'https://www.youtube.com/@자동차비밀노트'
    },
    {
      id: 'yt-law', icon: '⚖️', name: '유튜브 · 오늘의 생활법·돈 상식', sub: '50대 이상 돈·세금·연금·생활 법률·도로교통법 상식 (매일 1편)', tone: 'blue',
      state: '01-01 첫 주(1/1~1/7) 7편+1호(임플란트 2개·85.0초·15컷) 승인 · 첫 영상 공개 전 · 5호 「건설·조선 한정」 보정',
      detail: '기존 @lkj7670 채널을 새로 만들지 않고 이름만 바꿔 12-31 17:47~18:05에 「오늘의 생활법·돈 상식」(@생활법돈상식, 채널 ID UCwydetAyQzRmTz6UOV3THBA)으로 개편했다 — 설명 111/1000자(공식 법령과 1차 출처 기준, 개별 법률·세무 자문 아님 문구), 딥네이비+골드 프로필(법·돈)과 배너(안전 영역 1546×423). 50대 이상이 꼭 알아야 할 돈·세금·연금·생활 법률·도로교통법 상식을 매일 1편 올리기로 하고 이번 주(1/1~1/7) 제작·업로드는 1팀이 맡는다. 첫 영상은 아직 공개 전이다. 01-01 06:40 첫 주(1/1~1/7) 7편과 1호 임플란트 2개 보험 대본(85.0초·15컷)을 승인해 1팀이 밤 제작에 들어갔다. 5호 하청 임금 원청 지급은 「건설·조선 한정」 범위를 명시하도록 보정했다. 01-02 05:05 기준 채널 영상 0개로 첫 공개 전이다.',
      href: 'https://www.youtube.com/@생활법돈상식'
    },
    {
      id: 'pay-apps', icon: '🧮', name: '딜러리 급여 앱 2종', sub: '일급계산기(직원용) · 입금대장(관리자용)', tone: 'soft',
      state: '라이브 · 완전판 — 계산 통일·3·5년 보관·대타 1탭',
      detail: '직원용 일급계산기가 15개국 언어(헤더·설정·잠금화면 세 곳에서 전환)와 사진 스타일 달력(하루 금액·오늘 배지·요약 바)을 갖췄고, 입금대장은 인원별 보기와 달력 개편을 마쳤다. 두 앱 모두 하단 소리샘(구글 설문)으로 의견을 받는다. 관리자용은 잠금번호가 있어 여기서는 일급계산기만 바로 연다. 12-13에는 두 앱의 계산 엔진을 하나로 묶어 프리랜서 계산 불일치를 없애고, 3년·5년 기록 상자와 대타 1탭 승인, 잠금번호 강제 변경을 넣어 27항목 검수를 통과한 뒤 라이브에 올렸다. 백업 파일 암호화와 실기기 확인이 남았다.',
      href: 'https://lkj7670.github.io/Dealer-studio/daily-pay.html',
      path: 'work/daily-pay/'
    },
    {
      id: 'dutch', icon: '🍻', name: '딜러리의 자동 더치페이', sub: '영수증·메뉴판·해외여행 3모드', tone: 'gold',
      state: '라이브 · 3모드',
      detail: '영수증 사진 한 장으로 술 마신 사람만 빼고 1원 오차 없이 나누고, 메뉴판은 식당에 부를 주문 수량까지 뽑는다. 해외여행은 5개 통화 환율까지. 결과는 카톡 정산 문구로 복사된다.',
      href: 'https://lkj7670.github.io/Dealer-studio/dutch-pay.html',
      path: 'work/dutch-pay/'
    },
    {
      id: 'tarot-saju', icon: '🔮', name: '신비의 타로 · 사주 합본', sub: '5개 문 포털 · 만세력 · 350항목', tone: 'violet',
      state: '라이브 · 5개 문 포털',
      detail: '첫 화면이 ① 타로 점보기 ② 내 사주·만세력 ③ 신년·월운·일진 ④ 궁합·택일·이름 ⑤ 쉬운 명리 백과 다섯 문으로 바뀌었다. 78장 타로(28.4만 자)에 사주·명리 350항목(약 65만 자)을 붙였고, 만세력은 한국천문연구원 24절기·음양력 자료 기반으로 실제 만세력과 7/7 대조를 마쳤다. 내 사주는 폰에 여러 명 저장·전환된다.',
      href: 'https://lkj7670.github.io/Dealer-studio/tarot.html',
      path: 'work/saju/verify/README.md'
    },
    {
      id: 'ds-portal', icon: '🌟', name: '딜러리세상 메인 포털', sub: '무료 앱·채널을 한 곳에', tone: 'soft',
      state: '오픈 · 앱 3종 연결',
      detail: '일급계산기·더치페이·타로·사주와 블로그·티스토리·유튜브 2채널·틱톡·샵·전자명함을 한 화면에 모았다. 외부 라이브러리 없는 단일 파일이라 유지비 0원.',
      href: 'https://lkj7670.github.io/dealerisesang/',
      path: 'work/dealerisesang-web/'
    },
    {
      id: 'yl-site', icon: '🏢', name: '주식회사 와이엘솔루션 홈페이지', sub: '인력 도급·아웃소싱 B2B', tone: 'blue',
      state: '오픈 · 문의 폼 연결',
      detail: '현장을 아는 인력 도급 파트너로 포지셔닝하고, 인력을 맡기면 입금대장 급여·명세서 관리를 무료로 지원한다는 점을 앞세웠다. 대표 전화와 도급 문의 폼이 붙어 있다.',
      href: 'https://lkj7670.github.io/yl-solution/'
    },
    {
      id: 'company-app', icon: '🏢', name: 'YL솔루션 사내앱', sub: '직급·개인 PIN 권한 · 업무일지', tone: 'blue',
      state: '2단계 라이브 · v2026-11-29a',
      detail: '사장·부장·과장·대리·사원 5직급에서 이름을 고르고 사람별 4자리 PIN으로 들어간다(3회 틀리면 30초 잠금). 사람마다 권한 6항목을 켜고 끄며, 11-29에는 이름·PIN 화면과 사장 PIN 재입력 화면에 「← 이전으로」를 넣었다. 사내용이라 여기에는 주소를 적지 않는다.',
      path: 'work/yl-solution/'
    },
    {
      id: 'wasak', icon: '🧰', name: 'YL솔루션 「와작」 작업장', sub: '해야 할 일 · 자료실 · 진행 상황', tone: 'blue',
      state: '오픈 · 자료실 가이드 4종',
      detail: '법인 할 일을 5단계 57개로 총정리한 보고서와, 앱스토어 출시 준비·회사 도메인·메일·앱 7종 사용 설명서를 자료실에 모았다. 「해야 할 일」 탭은 21개 카드로 재편했고 등록면허세는 평택 고덕면 기준 12,000원으로 바로잡았다.',
      href: 'https://lkj7670.github.io/yl-solution/studio.html',
      path: 'work/yl-solution-site/'
    },
    {
      id: 'market', icon: '🛍️', name: '마켓 · 핫템 플레이스 11개 관', sub: '드라마·연예인·SNS·연령대 핫템', tone: 'coral',
      state: '439개 · 11관 · 5관 개편안 폰 적용 대기',
      detail: '11-22 「핫템 플레이스」로 10개 관을 전면 리뉴얼하고 🎟️ 티켓·예약·이용권 관(15개)을 새로 만들어 439개. 1번(드라마·영화)·4번(10대)·9번(6070 효도)은 새 상품으로 교체했고, 나머지 관은 아직 옛 상품이라 주제별 인기템 브리핑을 조사 중이다. 12-12 밤에는 장사가 잘 되게 구조를 바꾸라는 지시로 벤치마킹·관 개편·상품군·유입 동선·표시광고법까지 다섯 비서에게 나눠 진단을 받았고, 새벽에 보고서 5건이 모여 1장 기획안으로 정리할 차례다.',
      href: 'https://cshop.naver.com/dealerisesang',
      path: 'work/creator-shop/2026-11-22/'
    },
    {
      id: 'klook', icon: '✈️', name: '클룩 제휴 · 여행·티켓', sub: '입장권·투어·호텔 5% 커미션', tone: 'gold',
      state: 'AID 144466 · 링크 8종',
      detail: '11-22 개통(정산 통화 KRW · 사이트명 Dealers World · blog.naver.com/lkj7670). 제휴 링크 8종을 뽑아 두었다(한국 4 · 해외 4). 정산 계좌·세금 정보는 미입력 — 실제 수령 전 매월 8일까지 넣으면 된다.',
      href: 'https://affiliate.klook.com/',
      path: 'work/klook/affiliate-links-2026-11-22.md'
    },
    {
      id: 'senior', icon: '🧓', name: '시니어 앱 · 쉬운비서 하루', sub: 'v10 라이브 · 취미·트렌드 한 화면', tone: 'soft',
      state: 'v10 라이브 · 「내 AI」 연결(피클 1순위)·사용 설명서 3단계 · 01-01 트렌드 4건 갱신 (1cfb50f)',
      detail: '모바일 한 화면 스크롤 0으로 오늘의 트렌드 카드·말로/글로/사진 설명·취미 6종·요즘 유행/스타일을 담았다. 매일 05:30 자동 루틴이 어제 뉴스 2건과 유행어 1건을 갈아 끼워 배포한다. 12-15에는 무료 AI 중계 워커와 첫 화면 쉬운 사용법 4항목 팝업(하루 닫기·닫기·다시 보기)을 로컬에서 구현·검증했다. 12-17에는 남의 앱에 내 서버·키를 물리던 구조를 걷어내고 쓰는 사람이 자기 AI를 연결하는 방식으로 바꿨다 — 첫 화면이 ① 내 AI 비서(피클) 연결 + 초대 링크 ② 다른 AI 앱 5종 열기 ③ (선택) 내 무료 키 직접 연결 순서이고, 사용 설명서 팝업에 「피클을 붙이면 이렇게 편해요」와 3단계 사용법을 넣었다. 12-19에는 오늘의 트렌드·요즘 말 4건을 갱신해 라이브에 반영했다. 12-20에는 독감 유행·도시가스 캐시백·제철코어·김장 조끼 4건과 요즘 말을 갱신해 라이브에 반영했다. 12-23에는 내년 노인 일자리 130만 개·동네 하나로마트 상비약 확대·영크크/늙크크·국립공원 여권 4건을 갱신해 라이브에 반영했다. 12-24에는 독감 유행 기준의 3.8배(65세 이상 무료 접종)·성탄전야 서울 야경·요즘 말 「아자스」·「그래놀라 코어」 4건을 갱신해 라이브에 반영했다. 12-25에는 제철 사과 3톤을 어르신 1,000분께 전달한 소식, 매일 안부를 묻는 365일 우유·요구르트 배달, 요즘 말 「오살힘」, 스타일 「텍스트힙」을 갱신해 라이브에 반영했다. 12-26에는 난방비 돕는 「에너지바우처」 12월 31일까지 신청·찾아간 대학생 산타·요즘 말 「난 여기서? 이런 선택을 해버려」·스타일 「야차」 4건을 갱신해 라이브에 반영했다. 12-27에는 추위엔 「한파쉼터」 우체국 2천 곳 개방·화천산천어축제 1월 9일 개막(산천어등) 뉴스 2건과 요즘 말 「하루에 하루만 더」·스타일 「화이트 챌린지」 4건을 갱신해 라이브에 반영했다(6176542). 12-28에는 빙판길 보폭 10~20% 줄이기·서초구 65세 이상 버스비 환급(1인 1만 1,500원) 뉴스 2건과 요즘 말 「산타 카리나」·편의점 간식 트렌드(두쫀쿠·찹쌀떡) 4건을 갱신해 라이브에 반영했다(ed37a2d). 12-29에는 내년 최저임금 시급 1만 700원·월 223만 원, 집 계약 AI 권리분석 확대(진단금 20만 원) 뉴스 2건과 요즘 말 「미안 이제 곶감」·「취뽀하겠어」, 스타일 「연말 한 줄 소원」 4건을 갱신해 라이브에 반영했다(255b5a3). 12-30에는 살던 곳에서 돌봄(2030년까지 113만 명)·안심상속 신청 2년 확대 뉴스 2건과 요즘 말 「맛꾸」·「어차피 오늘 울려고 했음」, 스타일 「찜공」 4건을 갱신해 라이브에 반영했다(2d6e059). 12-31에는 치아 없어도 임플란트 2개(65세 이상 건강보험 지원·부분 틀니까지, 1인 230만 원)·새해 첫날 체감 -20도(해돋이 7시 32분) 뉴스 2건과 요즘 말 「샤갈」, 스타일·생활 「효도짤」 4건을 갱신해 라이브에 반영했다(6d969ff). 01-01에는 기초연금 4월부터 오르면 월 최대 38만 원(소득 하위 30% 3만 원↑·부부 감액률 10%)·정부 민원 전화 110 통합(15개 기관·무료·24시간) 뉴스 2건과 요즘 말 「럭키맥싱」, 스타일·생활 「새해 첫곡」(우주소녀 「이루리」 6년 연속 1위) 4건을 갱신해 라이브에 반영했다(1cfb50f).',
      path: 'work/senior-app/index.html'
    },
    {
      id: 'nag', icon: '⏰', name: '엄마의 잔소리 스케줄표', sub: 'PWA · 계산기·가계부 포함', tone: 'soft',
      state: '라이브 · 가계부 93/93',
      detail: '미리·정각·지각 3단 잔소리와 상시 동행 모드, 말로 일정 등록, 스마트 계산기 3종, 가계부·재무점검까지. 19쪽 사업보고서도 완성했다.',
      href: 'https://eomma-nag.netlify.app',
      path: 'work/fun-apps/mom-nag/'
    },
    {
      id: 'pi-hackathon', icon: '🚀', name: 'Pi Next · Easy Helper Today', sub: '파이 해커톤 출품작 · 영어 우선', tone: 'gold',
      state: 'Testnet 등록 · 보완 1차 166시험 통과',
      detail: '마감 2027-01-06 16:59 KST, @lkj7670 참가 등록 완료. Staging(easy-helper-today.dealeri.workers.dev)에 1π/30일 결제까지 붙여 자체 시험 166개를 통과했고, 라이브 결제를 막던 CORS 403 버그도 고쳤다. 남은 것은 폰 Pi Browser 5단계 확인, 메인넷 배포 승인, 아이콘 선택이다.',
      href: 'https://easy-helper-today.dealeri.workers.dev',
      path: 'work/pi-next/submission/'
    },
    {
      id: 'rabbithole', icon: '🐇', name: '딜러리 모의투자앱 · 레빗홀', sub: '24시간 모의투자 · 투자 자료실', tone: 'violet',
      state: '9세트 가동 · 💯 29종목은 비공개 미니앱으로 · 🇺🇸 미국장 + 📓 연습 장부 · 12-30부터 밤 투자 보고서·순수현물 장부 일시정지',
      detail: 'BTC·ETH·SOL·XLM 4종목에 A~I 9세트를 24시간 서버에서 돌리고, 매일 21:30에 위험등급·모의투자·씨앗 종목 보고서를 낸다. 🌱 씨앗 탭에서는 1차 11종목(국내 6·미국 5)과 2차 병목 9종목(국내 5·미국 4) 총 20종목(각 10만 원)을 실제 시세·환율로 열 때마다 다시 계산해 보여 준다. 12-10에는 생존 필터(관리종목·감사의견·현금·희석)를 통과한 씨앗 14종목(1차 국내 9 + 2차 국내 2·미국 3)에 종목당 5만 원 예산을 심는 💯 100배주 씨앗 탭을 더했다 — C10 계좌·한미 씨앗과 자금·종목·저장소를 분리하고, 미국 종목은 $ 가격과 원화 평가액을 함께 보여 주며, 종목은 앱에서 직접 추가·빼기한다. 12-09에는 세금·실현 시점·계좌 분리·집행 비용을 모두 물리는 정직 회계로 실험을 70탄까지 밀어붙이며 계산 결함을 잇달아 고쳤고, 12-10 02:21에 자동 실험을 잠시 멈추고 10만 원 가상 실전 연습 계좌를 매일 따라가는 쪽으로 옮겼다. 정보 수집은 그대로 계속한다. 결과 수치·규칙은 대외 비공개다. 12-10에는 앱 이름을 「딜러리 모의투자앱」으로 바꾸고 100배주 씨앗 탭과 보기 전용 화면을 더했으며, 1차 목표를 월 3% 이상 복리 실전 테스트로 내리고 10만 원짜리 연습 계좌 세 개를 나란히 돌리기 시작했다. 12-11에는 매매마다 위험 신호를 라벨로 저장해 A/B 두 장부를 나란히 보는 탭과 🇺🇸 미국장 스나이퍼·7:3 합본을 한국장과 분리해 새로 넣었다. 12-12에는 이번 주 씨앗 5종목을 더해 19종목이 됐고, 상한가 다음 날 눌린 시가만 보는 보조 연습 계좌는 12-13에 접고, 순수 현물 동시호가 가짜 장부만 12-14부터 평일마다 기록한다. 12-14에는 공개 앱에 잠금 안내만 남아 있던 씨앗 19종목을 광준 님만 여는 비공개 미니앱으로 새로 만들었다 — 총 평가금액과 ×1에서 ×100까지 가는 성장 게이지, 국내·미국·수익중·하락중 필터, 종목을 누르면 선정 이유·재무·주의가 펼쳐지고 국내 13·미국 6종목 시세가 모두 들어온다. 같은 날 씨앗 가운데 1순위 한 종목을 근거와 약점까지 붙여 골라 드렸다(종목·수치는 대외 비공개). 12-19에는 4차 주간 씨앗 5종목을 더해 비공개 미니앱을 24종목으로 갱신했고, 12-26에는 5차 주간 씨앗 5종목을 더해 29종목으로 갱신했다(종목·수치·주소 비공개).  12-29 15:35 투자·시장 감시 루틴 6개를 일시정지하면서 매일 21:30 밤 투자 보고서와 순수현물 가짜 장부도 잠시 멈췄다.',
      href: 'https://lkj7670.github.io/Dealer-studio/invest-sim.html',
      path: 'work/rabbithole-research/'
    },
    {
      id: 'panread', icon: '🧭', name: '판읽기 · 아침경보', sub: '뉴스·수급으로 시장 바닥 읽기', tone: 'sci',
      state: '12-31 익절·손절 비교 백테스트 — 고정 익절 없음·손절·만기 청산이 1위(수치 비공개) · 19단계 실전 안정화 · 12-31·01-01 휴장 → 2027-01-04 12:30 재개',
      detail: '2015~2026년 뉴스 지도·시장 반응·종목별 반응 기록에서 출발해, 위기 신호의 세기와 시장 심리를 함께 보는 12단계를 하루에 달렸다. 단계마다 보고서를 남기고 단정하지 않고 계속 다시 돌리는 방식이다. 개장 전에 그날 위험·상승 가능성을 미리 재는 아침경보도 1단계 통계 검증을 마치고 매일 08:50에 예측과 실제를 대조해 쌓는다. 12단계에서 고른 규칙은 10만 원 모의계좌로 매일 한 번씩 기록 중이다. 12-12 13단계에서는 월중앙을 더 올리는 자리가 없다는 것을 전수 격자로 확인하고, 대신 현금을 지수로 채우는 조건과 반도체 변동성 규칙으로 낙폭을 낮추는 쪽을 잡았다. 새 장부 paper-100k-13을 세팅해 12-14부터 기록한다. 12-13에는 현금을 잠시 지수에 맡기는 규칙으로 월중앙을 끌어올리는 최종안을 정했고, 같은 날 706종목 5분봉·상한가 축 등 12건을 검증해 미리 값이 섞인 자리 세 건을 탈락시켰다. 규칙·수치는 대외 비공개다. 12-14에는 모의투자 앱키를 금고에 넣고 집 PC에서 토큰 발급과 모의 잔고 1,000만 원 조회까지 확인했으며, 파이썬 없이 더블클릭으로 도는 윈도우 실행기를 만들어 규격 104항목을 검증했다. 서버에서는 윈도우 실제 실행을 확인할 수 없어 집 PC에서 잔고 조회부터 확인하는 것이 남았고, 실제 주문은 확인 뒤 별도 승인으로 둔다. 12-15 밤에는 집 노트북에서 패키지 설치·절전 해제·자가진단을 진행하며 발견한 두 가지 스크립트 오류를 바로잡아, 206종목 20,394봉 저장과 모의 잔고 1,000만 원 조회까지 확인을 마쳤다. 미국장 주간 실행은 토요일 새벽 04:40으로 맞췄다. 12-16에는 15:20 첫 무인 실행이 정상 동작해 205/206종목 수집 후 신호 0종목으로 종료했음을 로그 사진으로 확정하고 절전 해제까지 마쳤다. 12-16~17 새벽에는 14단계·15단계 실험까지 마쳐 1배 현물 천장과 조건을 정리했다. (계좌·앱키·세부 수치는 대외 비공개) 이어 12-17 하루에 15~19단계를 밀어붙여 1배 현물에서 처음으로 월복리 3.5%선을 넘는 조합을 찾았고(수치·규칙 대외 비공개), 같은 날 한국 공시 이벤트 축은 실측으로 닫았다. 새 비교 장부 paper-100k-17을 세워 주력 장부와 나란히 기록한다. 12-17 밤에는 모의 주문이 안 잡힌 원인(주문가와 동시호가 종가 차이)을 찾아 상향 지정가·미체결 자동 정리 수정본과 스스로 새 코드를 받는 자동업데이트 패키지를 만들어 집 PC에서 예약 5/5·206종목 수집까지 확인했다. 12-18에는 206종목 시세를 직접 계산해 12-16·12-18은 원래 신호 0건, 12-17 1건만 미체결이었음을 확인했고, 노트북 실행 결과를 바로 받아 볼 수 있도록 구글 설문 무인 자동보고(lib_report.ps1)와 패치 묶음을 제작했다. 노출 확대 없이 월복리 5%를 뚫을 새 축·자산 조합 연구도 이어간다. 12-19에는 노트북에서 첫 구글 설문 자동 보고가 도착해 예약 작업 5개가 모두 정상임을 확인하고 절전 해제까지 마쳤으며, 12-21(월) 06:55·07:00·15:20 첫 정상 가동을 기다린다. 판읽기 19단계 업그레이드 방향과 월복리 5%를 위한 20단계 연구는 계속 열려 있다. 12-21에는 새 파일명으로 작업 스케줄러를 다시 등록해 12-22 06:55:06 코드 자동 업데이트·07:07:27 아침 정산(206종목 봉 갱신 실패 0건)이 처음 자동으로 돌았고, 15:20 정규 실행은 응답이 오지 않아 12-23 재확인에 남겼다. 12-22에는 「다음 문턱」을 노린 20단계 기획안(377줄, 4개 실험 축 약 70칸, 백테스트 0회)을 전달해 실행 범위·낙폭 허용선·조합 시험의 5지선다 결정을 기다린다. 12-23에는 A+B 백테스트를 마쳤다 — 19단계 기준선을 먼저 재현한 뒤 문턱을 사후 조정하지 않고 돌렸고 어떤 칸도 새 문턱에 닿지 못했으며, 최고였던 A10a(파킹 전환 잔액 문턱 10%→5%)는 기준선과 차이가 노이즈 띠 안이었다. 국면 비중 B축 20칸은 전 칸이 기준 아래였고 A×B 252칸도 기준선을 넘지 못했다. shift(1)을 뺀 당일 종가 대조가 4%처럼 보이는 가짜 함정도 확인했다. 다음은 C축만 짧게 돌리는 안을 추천으로 선택 카드를 올려 두었다. 같은 날 노트북 15:20 실행이 미정의 명령(Get-KrSlipPct) 오류로 멈춘 원인을 네 겹까지 확인해 2026-12-23.1 패키지로 수리·교체 배포했고, 12-24 15:32에 자동 확인하도록 예약했다. 12-24에는 20단계 C축 20칸과 D축 5칸(+참고 결합)을 마저 돌렸다 — 네 축 누적 351회 시도에서 새 문턱 돌파는 0칸이었고, 최선 결합(A10a+C3-US)은 사후 선택 위험(t 약함)이 남았다. 같은 날 21:58 「현 최선은 관찰 후보로 두고 19단계 실전 안정화에 집중」을 골라 엔진은 건드리지 않는다. 노트북은 15:20 정규 live 실행이 수리 뒤 처음 끝까지 정상 완주(203/206종목 수집·신호 0·주문 0)했고, 성탄절 휴장 뒤 12-28(월) 07:00·15:20부터 19단계(v2026-12-23.1) 안정화를 이어서 지켜본다. 12-27 20:22 노트북 상태 점검에서 코드 버전 2026-12-23.1·봉 이력 206종목·예약 작업 5개 Ready·종료 코드 0을 확인했고, 느려짐의 원인이던 Edge 백그라운드 페이지와 OneDrive 무료 용량 초과 재시도도 정리해 12-28 07:00·15:20 정규 실행을 기다린다. 12-28 재개장일 보고 3건이 정상(v2026-12-23.1): 06:55 코드 업데이트·07:04 아침 점검(206종목·실패 0)·15:31 정규 실행(205/206종목 수집 — 1종목 서버 500 제외·신호 0·주문 0·15:31:32 정상 종료). 12-29에는 06:55 코드 업데이트·07:04 아침 점검(206종목·실패 0)·15:31 정규 실행이 모두 정상이었고 신호 4종목이 모두 체결돼 장부를 보정했다(종목·금액 비공개). 12-29 15:35 「내일부터 투자감시 안 해도 돼」 지시로 투자·시장 감시 루틴 6개(미국장 마감·개장 30분·아침경보·시장 뉴스·밤 투자 보고서·순수현물 장부)를 일시정지하고 주간 씨앗 발굴·비상장 AI 데이터랩 감시·파이 런치패드 감시·하림 계절성 체크 4개만 유지한다. 노트북 자동매매 보고는 평일 12:30·15:40으로 이어 간다. 12-30은 올해 마지막 거래일로 보고 3건이 모두 정상이었고(종목·금액 비공개), 밤사이 「익절 규칙 비교」 백테스트가 완료돼 현행(고정 익절 없음·손절·만기 청산) 유지 쪽 결론을 냈다(규칙 비교 검증, 수치 비공개). 12-31은 연말 휴장으로 노트북 자동매매 보고가 쉬었고 2027-01-01도 휴장이라, 다음 거래일은 2027-01-04(월)다(점심 12:30·장마감 15:40 보고 재개).',
      path: 'work/투자/판읽기/'
    },
    {
      id: 'first-steps', icon: '🍳', name: '첫걸음 매거진 5채널 + 딜러리리뷰', sub: '부자 · 한끼 · 가요리뷰 · 웹툰세상 · 딜러리리뷰', tone: 'coral',
      state: '01-01 티스토리 5/5편 공개(건강 /31·부자 /50·한끼 /29·딜러리세상 /119·가요리뷰 /7) · 딜러리리뷰 《엄마가 미쳤어요》 69회 11:20 게시 · 5곳 소유확인·sitemap 1팀 점검 중',
      detail: '부자의첫걸음(투자)·건강의첫걸음(건강)·한끼의첫걸음(장보기·레시피)이 티스토리에, 딜러리리뷰(드라마)가 네이버에 있다. 세 티스토리는 매거진 톤에 3줄 요약·질문형 소제목·글마다 핵심 숫자 차트 1장을 공통 형식으로 쓰고, 건강은 12-09에 하루 2편(06:00·19:00)으로 늘렸다. 한끼의첫걸음은 1주차 식단표 21끼로 시작했고 다음 주는 1주차 반응을 보고 조정한다. 12-10에는 건강 3·4편(나트륨 사진 점검·걷기 주 150분), 부자 4편과 경제흐름, 딜러리세상 100번째 글까지 다섯 편이 나갔다. 12-11에는 건강 5편(술·담배)·6편(혈당 세 숫자), 부자 5편(시장 국면·차트), 경제흐름까지 네 편이 공개 발행됐다. 12-12에는 한끼의첫걸음에 매일 2편(10:30 집밥·17:30 세계음식) 루틴을 새로 붙여 네 채널이 모두 하루 2편이 됐고, 그날 여덟 편(딜러리세상 2·부자 2·건강 2·한끼 2)을 발행해 전부 비로그인으로 검증했다. 티스토리 로그인은 아침 한 번 QR로 묶어 예약하는 방식으로 바꿨다. 12-13에는 이 방식이 자리 잡아 세 티스토리 블로그 준비 시각을 06:30으로 모았고, 건강 9편·부자 7편·경제흐름이 공개 발행됐다. 12-14에는 아침 한 번 QR로 준비한 여덟 편이 모두 예약 시각에 공개됐고(건강 10·11, 한끼 4·5, 딜러리세상 103·104, 부자 22·23), 네이버 딜러리세상에는 파이·액시스·오픈마인드 「아이리스」 글을 검색 키워드와 해시태그까지 보강해 올렸다. 지방 국립대 전액 장학금 원고와 카드, 「모두의 AI」 사전 총정리 초안도 준비해 두었다. 12-15에는 티스토리 4곳 공통 뼈대 v2 1·2단계(검색어 앞배치·첫 문단 요약·사진 규격·비공개 20편·제목 15편·PC·모바일 화면 확인)를 모두 마쳤고, 딜러리세상 105편과 부자의첫걸음 24·25편, 딜러리리뷰 2편(가족관계증명서·스마일 클리닉)이 공개됐다. 파이 데이터랩 첫 일감 네이버 초안도 작성했다. 12-16에는 부자의첫걸음 10부작을 완결(/26)하고 경제흐름(/27)을 발행했으며, 한끼의 첫걸음은 음식 스토리 메인 + 지역 맛집 탑랭킹(모바일 3열 표) 원칙으로 개편해 6·7편(/6·/7)을 공개했다. 딜러리리뷰 《실록》 게시를 확인했고 《더 드라마》 및 파이 데이터랩 아마존 루머 팩트체크 네이버 초안도 전달했다. 12-17에는 아침 QR 한 번으로 네 블로그 열 편을 한꺼번에 예약해 09:42~10:34 사이 모두 공개되었고 비로그인으로 전수 확인했다 — 부자의첫걸음은 40부작 「돈의 흐름」 첫 편(/29)을 시작했고, 딜러리세상은 파이 6~9편(가게 준비물·수수료·환불·KYB 12곳)을 연속 발행했으며, 한끼는 부대찌개·베트남 쌀국수 레시피를 채웠다. 같은 날 딜러리리뷰 오전·저녁 두 편 게시도 RSS로 확인했다. 12-18에는 아침 QR 한 번으로 여섯 편을 예약 공개하고 오후에 일본은행 기준금리 1.5% 인상 속보 편(/32)을 추가 발행해 총 일곱 편(딜러리세상 /110·/111, 부자 /30~32, 한끼 /10·/11)이 공개되었으며, 딜러리리뷰 《레이 건》·《산타셰프》 두 편도 게시됐다. 12-19에는 아침 QR 한 번으로 일곱 편(건강 16·17, 한끼 12·13, 부자 돈 공부 3편 /33, 매일 날짜 제목의 경제·투자 보고서 1호 /34, 딜러리세상 파이 12편 /112)이 공개됐다. 부자의첫걸음은 6대 영역 보고서를 보고서형으로 매일 올리는 새 형식으로 개편했고, 딜러리리뷰는 《문무》 11회·《대환장 기안장》·《듄: 파트 3》 세 편 원고와 카드를 전달했다. 12-20에는 아침 QR 한 번으로 일곱 편(한끼 14·15, 건강 18·19, 파이 13·14, 부자 /35)을 예약·공개하고, 부자의첫걸음 경제·투자 보고서 2호(/36, 서울 집값 97주 만 하락·월세 10%)를 09:05에 추가 공개해 비로그인 HTTP 200을 확인했다. 한끼 14·15편의 bare URL 15~16개는 모두 <a> 링크로 감쌌다. 딜러리리뷰는 오전 《동절기》(웨이브 독점)가 12:30에 게시된 것을 확인했고, 저녁 《어벤져스: 둠스데이》 원고·카드 2장은 20:00에 전달해 게시를 기다린다. 주간 파이 세계 뉴스 12-20 초안은 보류됐다. 12-21에는 티스토리 5편(부자 돈 공부 5편 /37·건강 20·21편·한끼 16·17편)과 경제보고서 /38을 공개하고 「파이는 화폐다」 연재를 중단했다. 12-22에는 「건강 첫걸음 글은 그만두자」로 건강 연재를 접고 티스토리를 5채널로 재편했다 — 새로 「딜러리의가요리뷰」(dealergayoreview.tistory.com, blog id 9151124, 닉네임 딜러리뮤직, 카테고리 4개)를 열어 채널 대표 이미지와 첫 글 2편(/1 불후의 명곡 조수미 40주년·/2 베스티 뮤직뱅크 1위)을 22:26·22:28 공개했다. 건강의첫걸음은 마지막 두 편(22·23) 뒤 폐쇄를 신청해 대표 이메일 인증메일을 기다리고, 그 자리에 「딜러리의웹툰세상」을 열 예정이다(첫 글 2편·대표 이미지 검수 완료). 두 채널은 가요·웹툰 매거진 톤에 「딜러리의 한마디」를 넣고, 둘째(가요)와 첫째(웹툰)가 자기 작품을 뽐낼 열린 광장으로 키운다. 12-22 아침에는 한끼 18·19편, 건강 22·23편, 부자 돈 공부 6편(/39)을 QR 한 번으로 발행·예약했고, 부자의첫걸음 「매일 읽는 경제흐름」 12-22호(/40)는 S.6088 통과·수출 +83.5%를 다뤄 10:02에 공개했다. 12-23에는 아침에 부자의첫걸음 돈 공부 7편(/41, 일반·ISA·연금저축)을 07:13에 공개하고 경제보고서 /42(S.6088 미송부·유가 93.90달러)를 09:45에 공개했다. 한끼 20편(황태해장국)·21편(오야코동)은 독자 피드백(길이·반복·양념 시점)을 반영해 65~67%로 축약한 뒤 10:30·17:30 예약으로 공개됐고, 딜러리리뷰 《100일의 거짓말》 다시보기는 12:28에 게시됐다. 같은 날 정한 새 편성은 12-24부터 티스토리 채널당 하루 1편으로 줄여 부자의첫걸음은 경제흐름과 돈 공부를, 한끼는 한국 집밥과 세계 가정식을 격일로 교대하고, 건강의첫걸음은 폐쇄를 취소해 하루 1편으로 재개(12-24 06:30 첫 회차), 딜러리세상은 웹툰 리뷰로 진행, 딜러리의가요리뷰는 매거진 톤을 유지한다. 부자의첫걸음은 메타·카테고리 정리와 계산기 양방향 연결, 구글 서치콘솔 소유확인·사이트맵(95)까지 마쳤다. 12-24에는 새 편성 첫날로 건강의첫걸음 24편(이탈리아 「10년 젊어지는 주사」 팩트체크)이 06:52에 공개되고 한끼 22편(매생이굴국)이 10:30에, 부자 43편(경제·투자 보고서)이 09:45에 공개됐다. 같은 날 부자의첫걸음 운영 전체를 피클과 팀원에게 맡겨 초안→검수→공개 발행을 자율로 하기로 했고, 딜러리리뷰는 《엄마가 미쳤어요》 62회 다시보기 원고와 카드 2장을 11:00에 전달했다. 12-25에는 아침 QR 한 번으로 티스토리 3편 — 부자의첫걸음 돈 공부 8편 「주식 배당금 받는 법, 배당기준일·배당락·세금 15.4% 정리」(/44)와 건강의첫걸음 25편 「요요현상 원인, 1kg 뺄 때 식욕 100kcal」(/25)이 공개되고 한끼의 첫걸음 23편 「샥슈카(에그인헬) 레시피 18분 — 지옥에 빠진 달걀, 서울·대구·부산 맛집 6곳」(/23)이 10:30 예약으로 공개됐다. 딜러리리뷰는 KBS2 《욕망의 덫》 85회 다시보기 원고·카드 2장을 11:00에 전달해 11:22에 게시됐다. 같은 날 한끼의 첫걸음 숏폼 시리즈와 전용 유튜브 채널 @firstmeal-kr도 열었다(위 축). 12-26에는 건강의첫걸음 26편 「자외선 피부 노화, 겨울에도 UVA 그대로 — 차단제 바르는 법」(/26)이 06:52 공개되고 한끼의 첫걸음 24편 「콩나물국밥 레시피 15분 — 1929년 탁백이국, 전주·서울·대전·부산 맛집 8곳」(/24)이 10:30 예약으로 공개됐다(비로그인 200 확인). 딜러리리뷰는 SBS 《굿파트너2》 11회 다시보기 원고·카드 2장을 11:00에 전달했다(게시 확인 전). 이날 두 번째 비서에게 티스토리 5채널 운영과 한끼 숏폼을 넘기기로 정해 12-27 05:00부터 전담한다(위 유튜브 축). 12-27에는 부자의첫걸음 스페셜 45편 「인플레·부채 시대, 왜 1억 모으고 투자하기는 늦을까 — 4칸 포트폴리오 기초」(/45)가 08:16에 공개되고(HTTP 200 확인), 딜러리리뷰 《사랑이 온다》 42회 다시보기·핵심 정리 원고와 자체 카드 2장을 11:00에 전달해 13:26에 게시됐다(네이버 RSS 확인). 참고 기사가 37개라 복붙이 힘들다는 지적에 따라 핵심 4개만 남긴 수정본을 보내고 앞으로 참고 기사 3~5개만 싣도록 규칙을 고쳤다. 07:57에는 건강·한끼 아침 준비 루틴 2건을 일시정지(두 번째 비서 전담)해 루틴 표에서 ⏸로 바꿨다. 12-26 《굿파트너2》 11회도 12-26 12:27에 게시된 것을 뒤에 RSS로 확인했다. 12-28에는 06:05 공개 3편(건강의첫걸음 /27 「한파 심근경색·뇌졸중 — 가슴 통증 2시간, 뇌졸중 3시간 골든타임」·부자의첫걸음 /46 「12월 28일 증시 마지막 날 — 배당·양도세·출금 오늘 갈리는 3가지」·딜러리세상 /115 「종이팩 분리배출·전자주주총회 — 2027년 1월 1일부터 달라지는 생활법 7가지」, 「이것만은 알고가자」 카테고리 신설)과 예약 2편(한끼의첫걸음 /25 「동태찌개 황금레시피 15분 — 비린내 잡는 청주·생강, 맛집 8곳」 10:30 · 딜러리의가요리뷰 /3 「MBC 가요대제전 12월 31일 — 37팀 라인업과 컬래버 7개 먼저 보기」 20:00)이 모두 공개되어 5/5편 HTTP 200을 12-29 05:15에 직접 확인했다. 딜러리리뷰 《기프트》 8회(11:00 원고·카드 2장 전달)는 12:15에 게시됐다(RSS·HTTP 200). richfirststep 서치콘솔 404는 /tag 1건이 일시적이었고 현재 200이다. 12-29은 5/5편이 모두 공개됐다 — 건강 /28 「겨울 무릎 관절 통증, 계단 내려갈 때 더 아픈 이유 — 3가지 관리」(06:14) · 부자 /47 「생애최초 취득세 감면 200만·300만 — 29일 표결, 3년 안에 팔면 추징」(07:00) · 한끼 /26 「북엇국 황금레시피 10분 — 송년회 해장, 뽀얀 국물 비결, 맛집 8곳」 · 딜러리세상 /116 「파이 런치패드·DEX·AMM 1분기 목표 — 메인넷 가는 것과 테스트넷인 것」 · 가요리뷰 /4 「뮤직뱅크 글로벌 페스티벌 인 재팬 29·30일 — 1일차 12팀 정리」. 딜러리리뷰 《가족관계증명서》 110회는 11:05:33에 게시됐다(원고 11:00 전달). 12-30 5/5편 공개 — 건강 /29 「인플루엔자 유행주의보 — 65세 이상 무료 접종 2027년 4월 30일까지」 · 부자 /48 「12월 31일 혼인신고·출산 세액공제 마지막 — 50만 원, 2027년엔 없다」 · 한끼 /27 「렌틸콩 스튜 레시피 15분 — 이탈리아 새해 「동전 한 알」, 서울 맛집 5곳」 · 딜러리세상 /117 「복지급여 신청주의 개선 6법 — 2027년 1월 21일부터 신청 없이 받는다」 · 가요리뷰 /5 「연말 가요제 3사 라인업 비교 — KBS 28팀·SBS 44팀·MBC 37팀」. 딜러리리뷰 《엄마가 미쳤어요》 66~67회 원고·카드가 11:00에 전달돼 67회 다시보기 글이 12:08:15에 게시됐다. 12-31 5/5편 공개 — 건강 /30 「연말 술자리 숙취 해소법 — 해장술·물·숙취해소제, 근거 있을까」(06:41) · 부자 /49 「복리와 72의 법칙 — 연 3%면 24년, 두 배 되는 시간 (9편)」(09:05) · 한끼 /28 「떡국 황금레시피 15분 — 2027년 신정, 사골 없이 맑은 국물, 맛집 8곳」(10:30) · 딜러리세상 /118 「나노마신 338화로 본편 완결 — 6년 반, 대통령상, 라인망가 2.2억 뷰」(20:00) · 가요리뷰 /6 「12월 31일 밤 편성 — KBS 연기대상·MBC 가요대제전·SBS 연기대상」(20:00). 딜러리리뷰 《욕망의 덫》 89회 다시보기는 11:30:25에 게시됐다(네이버 RSS 확인). 다섯 곳 검색 유입이 없어 색인을 점검했고 기술 차단은 없었으며 네이버 서치어드바이저 0/5·구글 서치콘솔 1/5가 원인으로 나왔다(소유확인·sitemap 등록은 승인 대기). 01-01 5/5편 공개 — 건강 /31 「노로바이러스 장염 7주 연속 증가 — 굴 85℃ 1분, 손 씻기 30초, 락스 1:39」(06:27) · 부자 /50 「국민연금 10%·최저임금 10,700원 — 2027년 1월 1일부터 달라지는 월급·세금 5가지」(09:05) · 한끼 /29 「미국 남부 새해 첫날 호핑 존 — 검은눈콩밥 20분, 콜라드 그린·콘브레드」(10:30) · 딜러리세상 /119 「2027년 달라지는 자동차 세금 — 전기차 통행료 20%, 개소세 200만 원, 하이브리드 감면 종료」(20:00) · 가요리뷰 /7 「KBS 연기대상 남궁민·장혁, SBS 소지섭 대상 — 12월 31일 밤 결산」(20:00). 딜러리리뷰 《엄마가 미쳤어요》 69회 다시보기는 11:20:00에 게시됐다(네이버 RSS 확인·224539147366). 06:12 색인 조치(소유확인·sitemap)를 승인해 1팀이 점검 중이다.',
      href: 'https://firstmeal.tistory.com'
    },
    {
      id: 'contest', icon: '🏆', name: '공모전 · 체험단', sub: '사랑의열매 · 브랜드 커넥트 · 링블', tone: 'coral',
      state: '사랑의열매 접수만 남음',
      detail: '제안서 양식 채움(1,502자) 완료 — 개인/팀·서명만 정하면 접수한다. 브랜드 커넥트·링블 발표 대기 다수, 표어공모전은 12-11 마감이다.',
      path: 'work/contests/chest-2026/제안서-양식채움.hwp'
    },
    {
      id: 'calc', icon: '🧮', name: '복비·세금 계산기', sub: '무료 생활 계산기 15종 + /guide/ 해설', tone: 'gold',
      state: '5종 라이브(C5 전월세 전환율·보증금 비교) · C6 양도소득세 검증 164/164 · 토큰 만료로 배포 보류 · 확장 일시 중지(유입 확인 시 재개)',
      detail: '2026-12-20 광준 님이 「복비·세금 계산기」 퍼널의 운영과 수익화를 전담 위임했다. 첫 두 도구인 취득세(C1)·중개보수(C2)를 지방세법(2026-07-01 시행)·공인중개사법 시행규칙(2026-08-28 시행) 원문을 반영해 만들고 https://bokbi-calc-7o8.pages.dev/ 에 배포했다. 사이트 안 /guide/ 허브와 취득세율·중개보수 요율표 해설 글 2편도 올렸다. 15종 확장 로드맵(부동산 6 → 보험 5 → 분양·세무 4 → 애드센스)에 따라 화·금 10:30 루틴이 주 1종 계산기와 해설 글을 더하고, 다음 목표는 구글 서치콘솔·네이버 서치어드바이저 등록과 C3 청약가점(12-22)이다. 광고·유료 비용 0원, 기존 티스토리 4곳·딜러리리뷰는 건드리지 않는다. 12-22 첫 회차에는 청약가점 계산기 C3(https://bokbi-calc-7o8.pages.dev/c3-cheongyak-score)와 해설 「청약가점 2026」(/guide/cheongyak-score-2026/)을 배포했다. 「주택공급에 관한 규칙」 별표 1(2026-11-24 시행 — 배우자 통장 50% 합산 최대 3점·합산 17점 상한)을 반영하고 계산 케이스 24건·PC/모바일을 검증했으며, 구글 서치콘솔 소유확인과 sitemap.xml 제출을 마쳤다. 네이버 서치어드바이저는 소유확인 태그/파일을 복사해 주시면 올린다. 다음 회차(12-25 10:30)는 C4 주담대·전세대출 한도(DSR·LTV)다. 12-23에는 부자의첫걸음 2안 실행으로 티스토리 글 6편과 계산기 사이트를 잇는 역링크를 걸고 배포했으며, 구글 서치콘솔 사이트맵(95)·RSS(11) 등록을 마쳤다. 네이버 서치어드바이저는 로그인 보안 확인 캡처에서 막혀 소유확인을 기다린다. 12-25에는 C4 주담대·전세대출 한도(DSR·LTV) 계산기(/c4-loan-limit)와 해설 「2026 주담대·전세대출 한도 계산법」(/guide/loan-limit-2026/)을 배포했다 — 은행업감독규정 별표 6, 스트레스 DSR(수도권 3.0%·지방 0.75%), 2026-12-18 규제지역 현황(서울 25구·경기 15곳)을 반영했고 검증 115/115·회귀 91/91을 통과했다. 다음 회차 12-29 10:30은 C5 전월세 전환율·보증금 비교다. 12-29 11:17에는 C5 전월세 전환율·보증금 비교 계산기(/c5-rent-convert)와 해설 「2026 전월세 전환율 계산법」(/guide/rent-conversion-rate-2026/)을 배포했다 — 한국은행 기준금리 연 3.25%(11-26 금통위) 기준 법정 전환율 상한 연 5.25%를 적용했고 검증 135/135·회귀 4종·라이브 16/16을 통과했다(배포 22개 파일·sitemap 16개 URL). Cloudflare 배포 토큰은 12-30 만료 예정이라 금요일 C6 전에 재발급이 필요하다. 01-01 C6 양도소득세(+ /guide/capital-gains-tax-2027/)가 구현·검증 164/164와 회귀 전원 통과로 끝났으나 Cloudflare 배포 토큰이 12-30 만료(HTTP 401)로 배포를 못 했다. 11:20 유입을 확인해 보니 구글 색인 미생성·네이버 미등록·방문 통계 미설치여서 11:23 「유입 확인될 때까지 확장 잠시 멈추고 유튜브·쇼츠에 집중」으로 정해 주간 확장을 일시정지(paused: true)하고 C7 설계도만 보관했다.',
      href: 'https://bokbi-calc-7o8.pages.dev/',
      path: 'work/calc-funnel/'
    }
  ];

  /* ---------- 자동 실행 루틴 (scheduled-actions 확인분 · 2026-12-07 기준 가동분) ---------- */
  var ROUTINES = [
    { time: '05:00', days: '매일', name: '🔄 딜러리세상 작업실 자동 업데이트', note: '현황·보관실 최신화 → 재배포 (새벽 5시 한 번)' },
    { time: '05:00', days: '매일', name: '🗂️ 새벽 5시 대화 회고', note: '첫날부터 어제까지 대화 누락·기억 점검 (12-02 등록)' },
    { time: '05:30', days: '매일', name: '🔥 쉬운비서 하루 트렌드·뉴스', note: '어제 뉴스 2건·유행어 1건 갱신' },
    { time: '06:00', days: '매일', name: '☀️ 아침 브리핑', note: '날씨·대기질, 기기 일정, 임박 공모전 스캔 (12-06 06:00로 당김)' },
    { time: '06:10', days: '매일', name: '🌅 아침 6시 오늘 할 일·일괄 승인', note: '하루 예약·승인 대기 한 번에 묶어 승인 (12-30 등록)' },
    { time: '06:20', days: '매일', name: '📰 아침 6인 팀원 정보 수집 배정', note: '6인 전문가 체제 — 각자 전문 분야 성과 직결 과제 1가지 배정 (12-27 개편) · 아침 정례 전 인원 리마인딩 (12-30)' },
    { time: '06:30 · 12:10 · 21:10', days: '매일', name: '📊 전 채널 일일 3회 보고', note: '유튜브 10 · 틱톡 3 · 블로그 6 = 19개 채널 빠짐없이 (12-30 등록)' },
    { time: '07:10', days: '매일', name: '🇨🇳 도우인 핫차트 TOP 50 + 종차오방 아침 수집', note: '중국 도우인 공개 인기표(열방 50·종차오방 50) 매일 수집 — 정치 제외 (01-01 등록 · 첫 실행 2027-01-02 07:10)' },
    { time: '07:45', days: '매일', name: '📊 아침 6인 정보 취합 보고서', note: '6건 전량 읽어 종합 보고서 + team-intel 아카이브 (12-19 시작)' },
    { time: '08:00', days: '매일', name: '✅ 출석체크 링크 알림', note: '출근 전 안전 자가진단 링크 (12-01 등록)' },
    { time: '08:15', days: '월요일', name: '🏛️ 2027 창업지원사업 브리핑', note: '공고·준비사항 점검' },
    { time: '08:20', days: '월요일', name: '🟣 파이 런치패드·유동성 풀 출시 감시', note: '메인넷 DEX·AMM·참여 조건 공식 공지 (12-07 등록)' },
    { time: '09:00', days: '일요일', name: '🌍 주간 파이 세계 뉴스', note: '일주일 파이 소식 정리' },
    { time: '09:00', days: '매일', name: '📡 비상장 AI 데이터랩 6곳 상장 감시', note: '상장·S-1·예비심사가 나오면 바로 알림 (12-17 등록)' },
    { time: '09:00', days: '토요일', name: '📅 매주 토요일 전체 채널 차주 일주일치 보고', note: '유튜브·틱톡·티스토리·블로그 다음 주 7일치 한 장 (12-31 등록 · 첫 보고 2027-01-02)' },
    { time: '10:00', days: '매일', name: '📱 아정당 U+ 선약 기변 감시', note: '조건에 맞는 기변 특가만 알림' },
    { time: '10:00', days: '토요일', name: '🌱 주간 100배주 씨앗 5종목 정밀 발굴', note: '국내 2·해외 3 묶음만 1차 공시까지 (12-10 등록)' },
    { time: '10:30', days: '화·금', name: '🧮 복비·세금 계산기 주간 확장·검색 수익화', note: '계산기 1종 + /guide/ 해설 글 · 검색 등록 (12-20 등록, 첫 실행 12-22)' },
    { time: '11:00', days: '매일', name: '🎬 딜러리리뷰 매일 1편 준비 (오전 11시)', note: '다시보기·핵심 정리 · 인기 드라마·일일/주말드라마 우선 (12-23 개편) · 참고 기사 3~5개만 (12-27)' },
    { time: '19:00', days: '금요일', name: '💰 애드센스 재검토 알림', note: '새 글 15편 이상 시 재검토 안내' },
    { time: '20:00', days: '일요일', name: '📊 딜러리세상 주간 성과·고객분석', note: '인기 글·고객 고민 수집 → 주간 성과표 미니앱 갱신' },
    { time: '20:50', days: '매일', name: '🏛️ 매일 저녁 6인 전문가 총괄 회의', note: '각자 전문 분야 결과·다음 실행 점검 (12-27 등록 · 첫 실행 12-28 20:50)' },
    { time: '21:00', days: '매일', name: '🛡️ 계정 보안 점검', note: '이상 징후가 있으면 바로 알림' },
    { time: '21:00', days: '매일', name: '📺 딜러리세상 유튜브 새 영상 확인', note: '새 영상·조회·댓글 반응 챙기기 (12-08 등록)' },
    { time: '22:00', days: '매일', name: '📝 오늘의 대화·결정 기록', note: '노트로 정리 → 아침 6시에 꺼내 보기 (12-06 등록) · 6인 각자 한 일 표 추가 (12-27)' },
    { time: '매시간', days: '매일', name: '📬 지메일 중요 회신·반송 감시', note: '회신·애드센스·경고 메일만 알림' },
    { time: '매시간', days: '매일', name: '⏰ 매시간 승인·대기 알림', note: '06:00~22:59 매시간 · 23:00~05:59 무음 (12-30 등록)' },
    { time: '10:00', days: '매월 27일', name: '📱 선불폰 30일 충전 알림', note: '한 달 요금 충전 안내' },
  ];
  /* 지금은 꺼 둔 루틴 — scheduled-actions 에서 다시 켜면 이 목록에서 위 ROUTINES 로 옮겨 적는다(화면은 정적 목록이라 자동 반영되지 않음). */
  var PAUSED_ROUTINES = [
    '📈 실험 8탄 G~K 종이매매 (12-09 마감 기록)', '🧪 투자 패턴 실험 4회 중간 보고 (12-10 일시정지 — 실전 연습으로 전환)', '👟 쿠팡 신발 가격 감시 (12-07 중지)', '🟣 파이 DEX·AMM 7부작 (12-07 완결)',
    '📋 피킹지·재고지 알림 (12-05 정지)',
    '🟣 네이버 블로그 파이 매일 06시 (12-04 정지)', '🏛️ 티스토리 국가 필수정보 매일 (12-04 정지)',
    '🎁 체험단·퀴즈 발표 확인', '🎬 콘텐츠·체험단 준비', '🌏 딜러스월드 한국소개', '🟣 딜러리세상 파이 쇼츠', '🎭 틱톡 재미 쇼츠',
    '🩺 유튜브 건강 논문 쇼츠', '📈 양자컴퓨터 주식', '⛏️ 인터링크 채굴', '🔬 논문·성분 리서치',
    '🎁 돈되는 이벤트', '🌐 주간 파이·액시스', '🟣 주간 아이온큐', '📞 직원용 앱 영업 전화',
    '✅ 월요일 계좌정리', '📱 선불폰 개통·리뷰 계정 (11-30 개통 완료)', '🟣 파이 해커톤 1호 재개',
    '📞 관리사무소 출입 문의', '👁️ 안과 검진 일정', '💳 해외결제 카드 확인',
    '🗓️ 음성 공모전 날짜 정하기', '⏰ 아침 모닝콜', '🥇 1호 사장님 1단계 (12-01 실행)',
    '🐇 레빗홀 성적표 (12-12 꺼 둠 — 씨앗·100배주만 확인)', '📈 한국투자 모의투자·앱키 안내 (12-12 안내 완료)',
    '🤝 비서진 새벽 4시 회의 (12-13 1회 소집 뒤 꺼 둠)',
    '🎯 상한가만 따라가기 v1 (12-13 종료·삭제 — 연습 장부만 유지)',
    '📊 일주일 투자정보 종합·통찰 (12-14 보고 마치고 꺼 둠)',
    '🤖 모두의 AI 출시 확인 알림 (12-15 확인 완료)',
    '📚 부자의첫걸음 경제원리 10부작 (12-16 완결)',
    '🟣 티스토리 딜러리세상 — 파이는 화폐다 (12-21 중단 — 재개 결정 대기)',
    '📘 부자의첫걸음 돈 공부 첫 수업 (12-26 일시정지 — 두 번째 비서가 티스토리 5채널 전담)',
    '📰 부자의첫걸음 격일 읽는 경제흐름 (12-26 일시정지 — 두 번째 비서가 티스토리 5채널 전담)',
    '🎬 한끼의 첫걸음 숏폼 매일 1편 (12-26 일시정지 — 두 번째 비서가 한끼 숏폼 전담)',
    '🌿 건강의첫걸음 매일 1편 연재 (12-27 일시정지 — 두 번째 비서가 티스토리 5채널 전담)',
    '🍽️ 한끼의 첫걸음 매일 1편 (격일 교대) (12-27 일시정지 — 두 번째 비서가 한끼 숏폼 전담)',
    '🇺🇸 미국장 마감 아침 보고 (12-29 일시정지 — 투자감시 중지)',
    '📰 시장 뉴스·정치 조짐 감시 (12-29 일시정지 — 투자감시 중지)',
    '📡 아침경보 개장 전·후 실측 기록 (12-29 일시정지 — 투자감시 중지)',
    '🔔 개장 30분 움직임 아침 보고 (12-29 일시정지 — 투자감시 중지)',
    '🌙 매일 밤 투자 보고서 (12-29 일시정지 — 투자감시 중지)',
    '📓 순수현물 동시호가 가짜 장부 (12-29 일시정지 — 투자감시 중지)'
  ];

  /* ---------- 📅 주간 일정표 (scheduled-actions 등록분을 요일별로 다시 묶음) ---------- */
  /* 매일 공통 — 시간순 */
  var WEEKLY_DAILY = [
    { time: '05:00', name: '🔄 작업실 동기화', note: '현황·보관실 최신화 → 재배포 (새벽 5시 한 번)' },
    { time: '05:00', name: '🗂️ 새벽 5시 대화 회고', note: '첫날부터 어제까지 대화 누락·기억 점검' },
    { time: '05:30', name: '🔥 쉬운비서 하루 트렌드·뉴스', note: '어제 뉴스 2건·유행어 1건 갱신' },
    { time: '06:00', name: '⏸ 네이버 블로그 파이', note: '일시정지 — 12-04 정지' },
    { time: '06:00', name: '☀️ 아침 브리핑', note: '날씨·대기질, 기기 일정, 임박 공모전' },
    { time: '06:10', name: '🌅 아침 6시 오늘 할 일·일괄 승인', note: '하루 예약·승인 대기 한 번에 묶어 승인 (12-30 등록)' },
    { time: '06:20', name: '📰 아침 6인 팀원 정보 수집 배정', note: '6인 전문가 체제 — 각자 전문 분야 성과 직결 과제 1가지 (12-27 개편) · 아침 정례 전 인원 리마인딩 (12-30)' },
    { time: '06:30 · 12:10 · 21:10', name: '📊 전 채널 일일 3회 보고', note: '유튜브 10 · 틱톡 3 · 블로그 6 = 19개 채널 (12-30 등록)' },
    { time: '07:10', name: '🇨🇳 도우인 핫차트 TOP 50 수집', note: '중국 도우인 열방 50 + 종차오방 50 · 정치 제외 (01-01 등록 · 첫 실행 01-02)' },
    { time: '06:30', name: '⏸ 건강의첫걸음 1편 준비 (아침)', note: '일시정지 — 12-27 두 번째 비서 전담으로 루틴에서 내림' },
    { time: '06:30', name: '⏸ 미국장 마감 아침 보고', note: '일시정지 — 12-29 투자감시 중지' },
    { time: '06:30', name: '⏸ 티스토리 딜러리세상(파이는 화폐다)', note: '일시정지 — 12-21 중단, 재개 결정 대기' },
    { time: '07:00', name: '⏸ 부자의첫걸음 돈 공부 첫 수업 (격일)', note: '일시정지 — 12-26 두 번째 비서가 티스토리 5채널 전담' },
    { time: '07:45', name: '📊 아침 6인 정보 취합 보고서', note: '6건 전량 읽어 종합 보고서 + team-intel 아카이브' },
    { time: '07:30', name: '⏸ 콘텐츠·체험단 준비', note: '일시정지 — 다시 켜면 블로그·숏폼 세트로 돕니다' },
    { time: '08:00', name: '✅ 출석체크 링크', note: '출근 전 안전 자가진단 링크' },
    { time: '08:30', name: '⏸ 한끼의 첫걸음 숏폼 매일 1편', note: '일시정지 — 12-26 두 번째 비서가 한끼 숏폼 전담' },
    { time: '08:30', name: '⏸ 시장 뉴스·정치 조짐 감시', note: '일시정지 — 12-29 투자감시 중지' },
    { time: '08:50 · 09:35 · 15:35', name: '⏸ 아침경보 실측 기록', note: '일시정지 — 12-29 투자감시 중지' },
    { time: '08:30', name: '⏸ 티스토리 국가 필수정보', note: '일시정지 — 12-04 정지' },
    { time: '08:30', name: '⏸ 양자 주식 브리핑', note: '일시정지 — 아이온큐 중심 뉴스' },
    { time: '09:00', name: '📡 비상장 AI 데이터랩 6곳 상장 감시', note: '상장·S-1·예비심사가 나오면 바로 알림' },
    { time: '09:05', name: '⏸ 부자의첫걸음 격일 읽는 경제흐름', note: '일시정지 — 12-26 두 번째 비서가 티스토리 5채널 전담' },
    { time: '09 · 13 · 17 · 21', name: '⏸ 인터링크 채굴', note: '일시정지 — 버튼은 직접' },
    { time: '10:00', name: '📱 아정당 U+ 선약 기변 감시', note: '조건에 맞는 기변 특가만 알림' },
    { time: '10:00', name: '⏸ 개장 30분 움직임', note: '일시정지 — 12-29 투자감시 중지' },
    { time: '10:00', name: '⏸ 논문·성분 리서치', note: '일시정지 — 출처 확인한 논문만 적재' },
    { time: '10:30', name: '⏸ 직원용 앱 영업 전화', note: '일시정지 — 사내앱·급여앱 연결 뒤 재개' },
    { time: '11:00', name: '🎬 딜러리리뷰 매일 1편', note: '오전 11시 고정 · 인기 드라마·일일/주말드라마 우선 (12-23 개편) · 참고 기사 3~5개만 (12-27)' },
    { time: '14:30 · 17:20', name: '⏸ 피킹지·재고지 알림', note: '일시정지 — 12-05 정지' },
    { time: '18:00', name: '⏸ 파이 DEX·AMM 7부작', note: '일시정지 — 12-07 7편 완결' },
    { time: '18:30', name: '⏸ 돈되는 이벤트', note: '일시정지 — 새로 뜬 응모·혜택만' },
    { time: '20:30', name: '⏸ 시장 뉴스·정치 조짐 감시', note: '일시정지 — 12-29 투자감시 중지' },
    { time: '20:50', name: '🏛️ 매일 저녁 6인 전문가 총괄 회의', note: '각자 전문 분야 결과·다음 실행 점검 (12-27 등록 · 첫 실행 12-28 20:50)' },
    { time: '21:00', name: '🛡️ 계정 보안 점검', note: '이상 없으면 조용히, 있으면 바로 알림' },
    { time: '21:00', name: '📺 딜러리세상 유튜브 새 영상', note: '새 영상·조회·댓글 반응' },
    { time: '21:30', name: '⏸ 매일 밤 투자 보고서', note: '일시정지 — 12-29 투자감시 중지' },
    { time: '22:00', name: '📝 오늘의 대화·결정 기록', note: '그날 결정을 노트로 정리 + 6인 각자 한 일 표 (12-27 추가)' },
    { time: '매시간', name: '📬 지메일 중요 회신·반송 감시', note: '회신·애드센스·경고 메일만 알림' },
    { time: '매시간', name: '⏰ 매시간 승인·대기 알림', note: '06:00~22:59 매시간 · 23:00~05:59 무음 (12-30 등록)' },
    { time: '06:30 준비 · 10:30 예약', name: '⏸ 한끼의 첫걸음 매일 1편 (격일 교대)', note: '일시정지 — 12-27 두 번째 비서 전담으로 루틴에서 내림' }
  ];
  /* 요일별 — 월요일부터 */
  var WEEKLY_DAYS = [
    { key: 'mon', day: '월', items: [
      { time: '08:15', name: '🏛️ 2027 창업지원사업', note: '공고·준비사항 점검' },
      { time: '08:20', name: '🟣 파이 런치패드·유동성 풀', note: '메인넷·참여 조건 공식 공지' },
      { time: '08:00', name: '⏸ Dealer’s World', note: '일시정지 — 한국 소개 대본' },
      { time: '09:10', name: '⏸ 순수현물 가짜 장부 — 아침 기록', note: '일시정지 — 12-29 투자감시 중지' },
      { time: '15:40', name: '⏸ 순수현물 가짜 장부 — 마감 기록', note: '일시정지 — 12-29 투자감시 중지' }
    ] },
    { key: 'tue', day: '화', items: [
      { time: '08:00', name: '⏸ 딜러리세상 파이', note: '일시정지 — 파이 쇼츠 대본' },
      { time: '09:10', name: '⏸ 순수현물 가짜 장부 — 아침 기록', note: '일시정지 — 12-29 투자감시 중지' },
      { time: '10:30', name: '🧮 복비·세금 계산기 주간 확장', note: '계산기 1종 + /guide/ 해설 글 · 검색 등록' },
      { time: '15:40', name: '⏸ 순수현물 가짜 장부 — 마감 기록', note: '일시정지 — 12-29 투자감시 중지' }
    ] },
    { key: 'wed', day: '수', items: [
      { time: '08:00', name: '⏸ Dealer’s World', note: '일시정지 — 한국 소개 대본' },
      { time: '09:10', name: '⏸ 순수현물 가짜 장부 — 아침 기록', note: '일시정지 — 12-29 투자감시 중지' },
      { time: '15:40', name: '⏸ 순수현물 가짜 장부 — 마감 기록', note: '일시정지 — 12-29 투자감시 중지' }
    ] },
    { key: 'thu', day: '목', items: [
      { time: '08:00', name: '⏸ 딜러리세상 파이', note: '일시정지 — 파이 쇼츠 대본' },
      { time: '09:10', name: '⏸ 순수현물 가짜 장부 — 아침 기록', note: '일시정지 — 12-29 투자감시 중지' },
      { time: '15:40', name: '⏸ 순수현물 가짜 장부 — 마감 기록', note: '일시정지 — 12-29 투자감시 중지' }
    ] },
    { key: 'fri', day: '금', items: [
      { time: '19:00', name: '💰 애드센스 재검토 알림', note: '새 글 15편 이상 시 안내' },
      { time: '08:00', name: '⏸ Dealer’s World', note: '일시정지 — 한국 소개 대본' },
      { time: '09:10', name: '⏸ 순수현물 가짜 장부 — 아침 기록', note: '일시정지 — 12-29 투자감시 중지' },
      { time: '10:30', name: '🧮 복비·세금 계산기 주간 확장', note: '계산기 1종 + /guide/ 해설 글 · 검색 등록' },
      { time: '15:40', name: '⏸ 순수현물 가짜 장부 — 마감 기록', note: '일시정지 — 12-29 투자감시 중지' }
    ] },
    { key: 'sat', day: '토', items: [
      { time: '09:00', name: '⏸ 주간 파이·액시스', note: '일시정지 — 네이버 파이 + 티스토리 액시스' },
      { time: '09:00', name: '📅 매주 토요일 전체 채널 차주 일주일치 보고', note: '유튜브·틱톡·티스토리·블로그 다음 주 7일치 한 장 (12-31 등록 · 첫 보고 01-02)' },
      { time: '10:00', name: '🌱 주간 100배주 씨앗 5종목', note: '국내 2·해외 3 — 1차 공시까지 검증 (12-10 등록)' }
    ] },
    { key: 'sun', day: '일', items: [
      { time: '09:00', name: '🌍 주간 파이 세계 뉴스', note: '일주일 파이 소식 정리' },
      { time: '09:00', name: '⏸ 주간 아이온큐', note: '일시정지 — 네이버 블로그 초안' },
      { time: '20:00', name: '📊 딜러리세상 주간 성과분석', note: '인기 글·고객 고민 수집 → 성과표 미니앱 갱신' }
    ] }
  ];
  /* 날짜가 정해진 확인 — scheduled-actions 의 once 일정 */
  var WEEKLY_DATES = [
    { date: '2027-01-02', time: '06:00', name: '📰 「오늘 뉴스 30초」 5호 공개 — 「버스·지하철 40% 공제, 올해부터 없습니다」', note: '06:00 KST 예정 · 완성 대본 140.5초·26컷 · 아나운서 톤 3번' },
    { date: '2027-01-02', time: '07:10', name: '🇨🇳 도우인 핫차트 TOP 50 + 종차오방 첫 자동 수집', note: 'daily 07:10 루틴 첫 실행 · 정치 제외' },
    { date: '2027-01-02', time: '09:00', name: '📅 매주 토요일 전체 채널 차주 일주일치 보고 (첫 회)', note: '토요일 09:00 루틴 · 첫 보고 2027-01-02' },
    { date: '2027-01-02', time: '12:00', name: '🚗 「자동차 비밀노트」 4호 「속도계 오차」 공개', note: '12:00 KST 예약(-a9hr-HC_Ro)' },
    { date: '2027-01-03', time: '06:00', name: '📰 「오늘 뉴스 30초」 6호 공개 — 「중소기업 점심값 20%, 신청해야 받습니다 (월 최대 4만 원)」', note: '06:00 KST 예정 · 후보 2번 확정(22:50 → 04:01 반영)' },
    { date: '2027-01-04', time: '12:30', name: '🤖 노트북 자동매매 정규 재개 — 12-31·01-01 휴장 뒤 첫 거래일', note: '평일 12:30·15:40 보고 재개 (종목·금액 비공개)' },
    { date: '2027-01-06', time: '16:59', name: '🚀 파이 해커톤 출품 마감', note: 'Pi Next · Easy Helper Today 최종 제출 마감' },
    { date: '2027-01-06', time: '19:00', name: '🎓 큰딸 졸업식 전날 준비물 체크', note: '꽃다발·복장·배터리·이동 시각 점검 (12-31 등록 일회 알림)' },
    { date: '2027-01-07', time: '07:00', name: '🎓 큰딸 졸업식 준비 안내 전화', note: '두 번호로' },
    { date: '2027-01-31', time: '23:59', name: '📈 유튜브 수익창출 기준 2배 상향 전 — 본채널 4,000시간·구독자 1,000명', note: '2027-02-01부터 8,000시간으로 상향' },
    { date: '2027-02-26', time: '08:30', name: '🐔 하림 3월 초 진입 타이밍 체크 (1차)', note: '10년 계절성 실측 — 하림 3월초→4월말 10/11 · 조회·보고만' },
    { date: '2027-03-02', time: '08:30', name: '🐔 하림 3월 초 진입 타이밍 체크 (2차)', note: '3월 첫 거래일 재점검 · 매매 실행 없음' }
  ];

  /* ---------- 보관실(아카이브) ---------- */
  var ARCH_CATS = ['전체', '웹앱', '유튜브', '블로그·티스토리', '마켓', '공모전·문서', '논문·성분'];
  /* 내용이 바뀐 기본 항목은 id 를 새로 주고 예전 id 를 여기 적는다(이미 저장된 기기에서도 교체됨). */
  var RETIRED_IDS = ['a02', 'a61'];

  var DEFAULT_ARCHIVE = [
{ id: 'a351', date: '2026-12-23', cat: '블로그·티스토리', title: '📚 12-23 티스토리 4편 — 부자 돈 공부 7편(/41)·경제보고서(/42)·한끼 20(/20)·21(/21)', note: '07:13 부자 돈 공부 7편(일반·ISA·연금저축 계좌 고르는 기준 3가지, /41) 공개, 09:45 경제보고서(/42) 공개. 한끼 20편 황태해장국(10:30)·21편 오야코동(17:30)은 독자 피드백(길이·반복·양념 시점)을 반영해 65~67%로 줄이고 문맥을 다시 대조한 뒤 예약 발행했다. 4편 모두 비로그인 HTTP 200 확인(7편은 대표 PNG md5 일치).', url: 'https://richfirststep.tistory.com/41', path: 'work/blog/2026-12-23-부자의첫걸음-7편-검수결과.md' },
{ id: 'a352', date: '2026-12-23', cat: '블로그·티스토리', title: '📰 부자의첫걸음 「매일 읽는 경제흐름」 12-23호 /42 — S.6088 미송부·유가 93.90달러', note: '09:45 공개. 미 하원을 통과한 S.6088 서명이 미결정인 채 중국의 희토류 수출 제한 검토가 나오고 브렌트유가 93.90달러로 오른 날의 흐름을 정리했다. 링크 91개 HTTP 200·대표 차트 md5 일치·금지어·bare URL 0.', url: 'https://richfirststep.tistory.com/42', path: 'work/blog/2026-12-23-부자의첫걸음-경제흐름.md' },
{ id: 'a353', date: '2026-12-23', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 《100일의 거짓말》 다시보기 — 12:28 게시 · 하루 1편·오전 11시 고정 확정', note: 'tvN 《100일의 거짓말》 다시보기 원고(9,033자)와 자체 카드 2장을 11:00에 전달해 12:28에 게시됐다(네이버 RSS 확인). 같은 날 「하루 1편, 오전 11시 고정, 인기 드라마·일일/주말드라마 우선」으로 루틴 개편을 확정했다.', url: 'https://blog.naver.com/dealerireview/224527776862' },
{ id: 'a354', date: '2026-12-23', cat: '블로그·티스토리', title: '📝 티스토리 5채널 새 편성 — 12-24부터 채널당 하루 1편 (격일 교대)', note: '부자의첫걸음은 경제흐름↔돈 공부 첫 수업을, 한끼의첫걸음은 한국 집밥↔세계 가정식을 격일로 교대한다. 건강의첫걸음은 폐쇄를 취소하고 하루 1편으로 재개(12-24 06:30 첫 회차), 딜러리세상은 웹툰 리뷰로 진행, 딜러리의가요리뷰는 매거진 톤을 유지한다. 관련 action.md 3건과 지켜야할것 반영.', path: 'scheduled-actions/🍽️-한끼의-첫걸음-매일-연재/action.md' },
{ id: 'a355', date: '2026-12-23', cat: '블로그·티스토리', title: '✍️ 부자의첫걸음 2안 실행 — 메타·카테고리 정리 + 계산기 양방향 연결', note: '티스토리 메타·카테고리·메뉴·글 6편을 연결하고 복비·세금 계산기 사이트 역링크를 배포했다. 구글 서치콘솔 소유확인·사이트맵(95)·RSS(11) 등록 성공, 네이버 서치어드바이저만 로그인 보안 확인 캡처에 막혀 소유확인 대기.', url: 'https://richfirststep.tistory.com' },
{ id: 'a356', date: '2026-12-23', cat: '유튜브', title: '📺 유튜브 새 영상 54NnZKp6sEE 손보기 — 제목·설명·썸네일·고정 댓글', note: '「50대 물류알바의 차 안 점심, 제육볶음에 왕뚜껑 컵라면·공기밥·삶은 계란」. 설명 715자(챕터 11·해시태그 12)·태그 65개·영어·일본어 제목·설명, 자동 후보 썸네일 1번(면 들어 올린 장면), 담백한 구독 부탁 고정 댓글까지 적용. 3:37~10:00 구간 배경 음악에 WMG Content ID 주장이 붙어 수익 창출 제한 표시를 확인했다(도달범위·경고 영향 없음).', url: 'https://www.youtube.com/watch?v=54NnZKp6sEE', path: 'work/youtube-global/2026-12-23-54NnZKp6sEE/적용-완료-기록.md' },
{ id: 'a357', date: '2026-12-23', cat: '유튜브', title: '🖼️ 썸네일 교체 2편 — 무말랭이(pFSqDVf23vc)·뽀글이라면(cuJ2H8rCuCw)', note: '스튜디오 고급 모드 숫자를 누적해 유입의 93.5~97.1%가 홈·추천이고, 조회수 편차의 원인은 평균 조회율이 아니라 클릭률(상위권 5.6~7.3% vs 300회대 2.4~2.8%)임을 확인했다. 두 편의 썸네일을 자동 후보 1번·800초 프레임 캡처로 교체해 공개 maxres 반영까지 확인했다.', path: 'work/youtube-global/2026-12-23-썸네일교체-2편/' },
{ id: 'a358', date: '2026-12-23', cat: '유튜브', title: '📈 유튜브 1만·5천 회 돌파 — bFotzXoS6os 10,759회 · 3LlyuKtJDV8 5,015회', note: '라면·계란말이 10,501회(노출 38,648·CTR 6.7%)에서 10,759회로 1만 회를, 무생채·두부조림 4,925회(CTR 7.3%)에서 5,015회로 5천 회를 넘었고 구독자는 42명이 됐다. 새 영상 54NnZKp6sEE 181회·cwRtRvMR0M4 383회·pFSqDVf23vc 360회·cuJ2H8rCuCw 231회.', url: 'https://www.youtube.com/channel/UC_I4_myPuOysdBNDmAgwPFg' },
{ id: 'a359', date: '2026-12-23', cat: '웹앱', title: '🛠️ 노트북 자동매매 2026-12-23.1 수리 배포 — 15:20 미수신 원인 규명', note: '15:20 실행이 202/206종목 시세를 긁은 뒤 Get-KrSlipPct 미정의 명령 오류로 멈춘 것을 로그 사진으로 확정. 구버전 lib 2개 잔류·하위 폴더 압축 해제·동일 버전 스킵·README 허용목록 위반 네 겹의 원인을 잡고 24개 파일(83,579B)로 교체 배포(검증 301/0·123/0). 9_코드_업데이트 뒤 코드 버전 2026-12-23.1 확인. 12-24 15:32 자동 확인 예약. (계좌·앱키 비공개)', path: 'work/투자/판읽기/notes.md' },
{ id: 'a360', date: '2026-12-23', cat: '공모전·문서', title: '📈 판읽기 20단계 A+B 백테스트 완료 — 문턱 돌파 없음 · 다음 축 선택 대기', note: '19단계 기준선을 먼저 재현한 뒤 문턱을 사후 조정하지 않고 돌려 어떤 칸도 새 문턱을 넘지 못했다. 최고는 파킹 전환 잔액 문턱을 낮춘 A10a였으나 기준선과 차이가 노이즈 띠 안이었고, 국면 비중 B축 20칸은 전 칸이 기준 아래, A×B 252칸도 개선 없음. shift(1)을 뺀 당일 종가 대조의 가짜 함정도 확인했다. 추천 「C축만 짧게」 5지선다 카드 대기. (규칙·수치 대외 비공개)', path: 'work/투자/판읽기/25-20단계-A-B-결과.md' },
{ id: 'a361', date: '2026-12-23', cat: '공모전·문서', title: '📊 효성중공업 6인 전수분석 + 초기 유사주 후보 발굴 — 합본 601줄', note: '6인(정선·두 번째 비서·이덕환·배하나·아버님·임숙경) 보고서 6건을 교차검증해 통합([상충] 33회·[미확인] 51회). 저점→고점 사실관계와 정책×병목 겹침(HVDC·해저케이블, 가스터빈), 사이클 정점 경고, 국내외 후보 24종목을 정리했다. (종목명·수치는 대외 비공개)', path: 'work/seed-investing/2026-12-23-효성중공업-6인-전수분석-및-초창기후보-종합보고서.md' },
{ id: 'a362', date: '2026-12-23', cat: '논문·성분', title: '📑 생존필터 묶음 286 수령 — 에너지·전력망·원자재 9차 (18건)', note: '미국 EIA 2026년 10월 전력 월보·세계은행 원자재 전망·중국 NBS 11월 에너지 생산 + 미국 SEC 9사·한국 DART 6사. 보고서 1,067줄·원자료 zip 149엔트리 무결성 확인.', path: 'memory/clones/b735a651-leedeoghwan6/pickle/2026-12-23-0515/received/' },
{ id: 'a363', date: '2026-12-24', cat: '논문·성분', title: '📑 생존필터 묶음 287·288 수령 — 금융·보험·리츠·결제 / 바이오·의약·의료기기 9차 (각 19건)', note: '287(1,058줄: OCC 반기 리스크·NCUA 분기·금감원 금융복합기업집단 + 미국 SEC 10사·한국 DART 6사), 288(544줄: FDA openFDA·식약처 + 미국 SEC 10사·한국 DART 6사). 배당 감액·계속기업 불확실성 등 위험 신호 포함. 원자료 zip 79·196엔트리.', path: 'memory/clones/b735a651-leedeoghwan6/pickle/2026-12-24-0444/received/' },
{ id: 'a364', date: '2026-12-23', cat: '공모전·문서', title: '📰 12-23 아침 6대 영역 종합보고서(1,049줄) + team-intel 8건 아카이브', note: '06:20 배정 → 07:45 취합. 6인 비서진 보고서 8건을 아카이브하고 1,049줄 종합보고서와 누적 문서를 완성했다.', path: 'work/daily-briefing/2026-12-23-아침-6대영역-종합보고서.md' },
{ id: 'a365', date: '2026-12-23', cat: '공모전·문서', title: '👥 피클 1·2팀 편성 확정 — 1팀 블로그 소재·수익화 / 2팀 세상 모든 정보', note: '1팀 = 정선·두 번째 비서(부자의첫걸음 유입 확대·보험·분양 연결 전략), 2팀 = 이덕환·배하나·아버님·임숙경(상시 자료수집). 부자의첫걸음 유입 확대·보험·분양 합본 전략 980줄([상충] 14·[미확인] 16)으로 정리.', path: 'work/revenue/2026-12-23-부자의첫걸음-유입확대-보험분양-합본전략.md' },
{ id: 'a366', date: '2026-12-23', cat: '공모전·문서', title: '💼 7일 과제 최종 종합 보고(581줄) — 「이미 깔아 둔 것에 문 세 개 달기」', note: '08:35 전달. 새로 만들기가 아니라 검색 색인·계산기↔글 연결선·「팔 것」과 콘텐츠 연결이 1순위 조합. 5대 파이프라인 문 상태, 노동 제외 신규 후보 5가지, 사람 손이 필요한 4건을 정리해 5지선다 카드를 올렸다.', path: 'work/notes/2026-12-23-7일과제-최종종합보고.md' },
{ id: 'a367', date: '2026-12-23', cat: '논문·성분', title: '💉 이탈리아 「10년 젊어지는 주사」 1팀 팩트체크 — 전임상 단계, 승인 없음', note: '정선(260줄·출처 42건)·두 번째 비서(시장·콘텐츠) 보고서 2건. 개발사는 살레르노대에서 나온 LGV1으로 AIFA 제출용 전임상 자료를 준비하는 단계이고, ClinicalTrials.gov 조회 0건·EMA·FDA·식약처 승인 없음. 건강 글은 생활 관리 톤으로만 다룬다.', path: 'memory/clones/b0146e85-kimjeongseon30/pickle/2026-12-23-1630/received/' },
{ id: 'a368', date: '2026-12-23', cat: '웹앱', title: '🔥 쉬운비서 하루 12-23 트렌드·요즘 말 라이브 반영 (7af13c1)', note: '12-23 트렌드 4건(내년 노인 일자리 130만 개·동네 하나로마트 상비약 확대·영크크/늙크크·국립공원 여권)을 갱신해 라이브에 반영했다.', path: 'work/dealer-studio/haru/' },
{ id: 'a369', date: '2026-12-23', cat: '웹앱', title: '🌙 12-23 밤 투자 보고서 — 위험등급 🟠 주황(15점) · 외국인 14거래일 만에 순매수 전환', note: '코스피 5,223.44(+0.97%)·코스닥 740.53(-0.50%). 외국인 +206억(14거래일 만에 순매수 전환)·기관 +9,548억, 프로그램 비차익 +11,768억 순매수 전환. 미래기금 39조 4,000억 위탁운용 개시·한국은행 금융안정보고서·S.6088 미결정. (계좌·전략 수치는 대외 비공개)', path: 'work/invest-daily/2026-12-23-투자보고서.md' },
{ id: 'a370', date: '2026-12-23', cat: '공모전·문서', title: '🤖 무료 AI 조사원 엮기 정리 — 크레딧 절약 조합과 보안·검수 선 2가지', note: '신용카드 없이 쓸 수 있는 검색·요약 API 조합(Exa·Tavily / Google AI Studio·Groq·OpenRouter·Cloudflare)을 정리하고, 외부 AI에 개인정보·투자 전략을 넣지 않는 보안 선과 편집장 역할의 검수 선을 세웠다.', path: 'work/notes/' },
{ id: 'a371', date: '2026-12-24', cat: '블로그·티스토리', title: '✅ 건강의첫걸음 24편 공개 — 「이탈리아 10년 젊어지는 주사, 사람 임상 등록 0건 — 팩트체크」', note: '06:52 공개. 「이탈리아 병원이 10년 젊어지는 주사를 시술했다」는 보도를 팩트체크해 전임상(쥐·세포) 단계이고 사람 임상 등록 0건·EMA·FDA·식약처 승인 없음임을 정리했다. 카카오 QR 1회로 건강 24편 공개와 한끼 22편 10:30 예약을 한 세션에 처리했다. 비로그인 HTTP 200 확인.', url: 'https://healthfirststep.tistory.com/24', path: 'work/blog/2026-12-24-발행증빙/' },
{ id: 'a372', date: '2026-12-24', cat: '블로그·티스토리', title: '✅ 한끼의 첫걸음 22편 공개 — 「매생이굴국 황금레시피 15분 — 1481년 장흥 진상품, 완도·통영 맛집 8곳」', note: '10:30 예약 발행분. 12-25 05:20 비로그인 HTTP 200·제목 확인. 음식 스토리 메인 + 실용 레시피 + 지역 맛집 3열 표, bare URL 0·회사·마켓 링크 0.', url: 'https://firstmeal.tistory.com/22', path: 'work/blog/2026-12-24-발행증빙/' },
{ id: 'a373', date: '2026-12-24', cat: '블로그·티스토리', title: '📰 부자의첫걸음 43편 「2026년 12월 24일 경제·투자 보고서 — 다우 첫 5만·근원 PCE 3.4%」', note: '09:45 공개(09:05 승인 카드 → [공개 발행]). 산문 공백 제외 18,297자·h2 8개·표 3개·앵커 153개 전원 200·차트 이미지 md5 원본 일치·tistory_skeleton.py check ✓ 통과. 꼬리말은 딜러리세상 전자명함 1개만.', url: 'https://richfirststep.tistory.com/43', path: 'work/blog/2026-12-24-발행증빙/' },
{ id: 'a374', date: '2026-12-24', cat: '공모전·문서', title: '🙌 부자의첫걸음 자율 운영 위임 — 피클·팀원이 초안→검수→공개 발행까지', note: '09:53 「부자의첫걸음. 피클이 너가 운영해봐. 팀원들하고 잘 운영해봐.」 → 경제흐름(09:05)·돈 공부 첫 수업(07:00) 격일 두 스케줄에 자율 공개 발행 규칙을 반영했다. 회사 일과 섞지 않고 꼬리말은 딜러리세상 전자명함 1개만 두는 규칙도 함께 넣었고, 첫 회차는 12-25 07:00 돈 공부 첫 수업이다.', path: 'scheduled-actions/📘-부자의첫걸음-돈-공부-첫-수업/' },
{ id: 'a375', date: '2026-12-24', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 《엄마가 미쳤어요》 62회 다시보기 원고·카드 2장 전달 (11:00)', note: 'KBS1 일일드라마 62회(12-23 방영·전국 가구 시청률 11.7%·지상파·종편 1위). 공백 제외 5,832자·출처 링크 48개 200·광고·피클·AI 0건, 자체 제작 라인아트 카드 2장.', path: 'work/blog/dealerireview/2026-12-24-엄마가미쳤어요-다시보기.txt' },
{ id: 'a376', date: '2026-12-24', cat: '유튜브', title: '📺 유튜브 새 영상 pdpCzj6DQ54 「50대 물류알바의 차 안 점심, 두부조림·게맛살계란지짐이·김치에 공기밥」 손보기', note: '프레임 33장으로 실제 메뉴(두부조림·게맛살계란지짐이·김치·공기밥) 확인. 설명 722자(타임스탬프 12·해시태그 11·한끼·네이버 링크 2줄)·태그 64개·영어·일본어 제목·설명·1280×720 맞춤 썸네일(두부조림 한상)·담백한 고정 댓글 1줄. Content ID 제한 0건.', url: 'https://www.youtube.com/watch?v=pdpCzj6DQ54', path: 'work/youtube/2026-12-24-pdpCzj6DQ54-studio-done.png' },
{ id: 'a377', date: '2026-12-24', cat: '유튜브', title: '🎵 틱톡 「딜러리세상」 기존 계정에 먹방 쇼츠 1호 공개 — 38초 세로 · 3단계 루틴 확정', note: '기존 @dyrji44gvaq9 계정(팔로워 3,183명·게시물 178개)에 38초·1080×1920 영상을 올려 08:01 전체 공개(179개). 앞으로 유튜브·틱톡 둘 다 올리고 「오늘 영상 올렸어」 한마디만 주면 제목·캡션·해시태그·썸네일을 손보는 3단계 루틴으로 정했다.', url: 'https://www.tiktok.com/@dyrji44gvaq9/video/7722638055185632518', path: 'work/youtube-global/2026-12-24-tiktok-upload/' },
{ id: 'a378', date: '2026-12-24', cat: '유튜브', title: '📊 유튜브 「딜러리세상」 채널 정밀분석 — 조회수 격차의 본체는 홈 노출 물량 · 클릭률·썸네일·제목 첫 15자', note: '스튜디오 읽기 전용으로 전체·28일 CSV를 내보내 분석. 상위 2편이 28일 조회의 58.4%, 홈 노출 26,968·13,911회 vs 하위권 214~891회. 첫 24~72시간 클릭률(상위 6.9~7.5% vs 2.1~3.2%)과 「한 접시 클로즈업」 썸네일, 제목 앞 15자 안 메뉴명이 갈림길이었다. 길이·업로드 시각·Content ID·해외 비중은 원인 아님. 구독자 51명(28일 +40).', path: 'work/youtube/2026-12-24-채널-정밀분석.md' },
{ id: 'a379', date: '2026-12-24', cat: '공모전·문서', title: '🧭 판읽기 20단계 C축·D축 백테스트 완료 — 새 문턱 돌파 0칸 · 최선안 관찰 후보 · 19단계 실전 안정화 확정', note: 'C축 20칸·D축 5칸과 참고 결합을 shift(1)·비용 3단·LOYO·DSR 엄격 검산으로 확인했다. 네 축 누적 351회 시도에서 새 문턱 돌파는 0칸이며 최선 결합(A10a+C3-US)은 사후 선택 위험이 남았다. 21:58 사용자 선택은 「현 최선은 관찰 후보로 두고 19단계 실전 안정화에 집중」 — 엔진은 건드리지 않고 12-28(월) 07:00·15:20부터 이어 본다. (규칙·수치 대외 비공개)', path: 'work/투자/판읽기/27-20단계-D축-및-최종종합.md' },
{ id: 'a380', date: '2026-12-24', cat: '공모전·문서', title: '🛠️ 노트북 자동매매 v2026-12-23.1 정규 live 첫 정상 완주 — 15:20 · 203/206종목 · 신호 0 · 주문 0', note: '15:20:02~15:31:32 실행. 어제 멈췄던 지정가 보정 오류가 해소돼 정상 통과, VIX 15.68·예수금 10,000,000원·빈 슬롯 4. 아침 07:07 실행도 같은 버전으로 정상. 다음 정규 실행은 성탄절 휴장 뒤 12-28(월) 07:00·15:20.', path: 'work/투자/판읽기/' },
{ id: 'a381', date: '2026-12-24', cat: '논문·성분', title: '🔎 파이 백서 76개 조항 대조 — 1팀(정선·두 번째 비서) 전량 열람 후 대조', note: '2019 원문·2021-12 개정 백서·MiCA 백서 3종을 전부 읽고 조항별로 맞춰 본 결과 — 일치 27·부분일치 30·지연 8·괴리 5·미확인 6. 두 보고서를 합쳐 10:30 종합 카드로 전달했고 원본 2건을 team-intel에 아카이브했다.', path: 'work/team-intel/2026-12-24/' },
{ id: 'a382', date: '2026-12-24', cat: '공모전·문서', title: '📰 12-24 아침 6대 영역 종합보고서(555줄) + team-intel 8건 아카이브', note: '06:20 배정 → 07:45 취합. 6인 비서진 보고서 8건을 아카이브하고 555줄 종합보고서와 거시 흐름 누적·블로그 소재 인덱스를 갱신했다.', path: 'work/daily-briefing/2026-12-24-아침-6대영역-종합보고서.md' },
{ id: 'a383', date: '2026-12-24', cat: '공모전·문서', title: '🌙 12-24 밤 투자 보고서 — 위험등급 🟠 주황(15점) · 코스피 5,246.43 · 다우 첫 5만 마감', note: '코스피 5,246.43(+0.44%)·코스닥 737.23(-0.45%)·원/달러 1,335.4원. 국민연금 제9차 기금위가 내년 1월부터 국내주식 SAA 허용범위를 ±4.0%p(상한 24.8%)로 줄이고 650억 달러 환헤지를 2027-12-31까지 연장했다. 미 다우 50,106.46 사상 첫 5만 마감·미중 부산 합의 6개월 연장·국제유가 3.5% 급락. (계좌·전략 수치는 대외 비공개)', path: 'work/invest-daily/2026-12-24-투자보고서.md' },
{ id: 'a384', date: '2026-12-25', cat: '논문·성분', title: '📑 생존필터 묶음 289·290 수령 — SW·클라우드·보안·핀테크 / 운송·해운·항공·물류·인프라 9차 (각 19건)', note: '290(582줄: 항공·해상 물동량, 미국 SEC 10사, DART 6사 — 대동모빌리티 12-24 회생절차개시 신청 포함), 289(832줄: 정보보호산업 실태조사 20조 6,655억·IC3 2025 보고서·벤처투자 동향 + SEC 10사·DART 6사). 원자료 zip 160·99엔트리 무결성 확인.', path: 'work/team-intel/2026-12-25/' },
{ id: 'a385', date: '2026-12-24', cat: '웹앱', title: '🔥 쉬운비서 하루 12-24 트렌드·요즘 말 라이브 반영 (2568efd)', note: '12-24 트렌드 4건(독감 유행 기준의 3.8배 — 65세 이상 무료 접종·성탄전야 서울 야경·요즘 말 「아자스」·「그래놀라 코어」)을 갱신해 라이브에 반영했다.', path: 'work/dealer-studio/haru/' },
{ id: 'a386', date: '2026-12-24', cat: '공모전·문서', title: '🔎 자청 「AI 최종진화」 영상 자막 전체 분석 — 과장 분리 · 실전 3가지', note: '14분 26초 자막 전량을 읽고 핵심 주장(재귀적 자기개선·수확 가속)과 거를 부분(모델명·수치 과장, 강의 유입 목적)을 나눠 정리했다. 실전 3가지 — 돈 문 먼저 열기·사람과 신뢰 자리 선점·몸과 현금 지키기.', path: 'work/notes/' },
{ id: 'a387', date: '2026-12-25', cat: '블로그·티스토리', title: '📚 12-25 티스토리 3편 — 부자 돈 공부 8편(/44)·건강 25편(/25) 공개 · 한끼 23편(/23) 10:30 공개', note: '카카오 QR 1회로 08:04 완료. 부자의첫걸음 「주식 배당금 받는 법, 배당기준일·배당락·세금 15.4% 정리」(/44·링크 14/14 200), 건강의첫걸음 「요요현상 원인, 1kg 뺄 때 식욕 100kcal — 안 오는 다이어트」(/25·링크 16/16 200)가 공개되고, 한끼의 첫걸음 「샥슈카(에그인헬) 레시피 18분 — 지옥에 빠진 달걀, 서울·대구·부산 맛집 6곳」(/23)이 10:30 예약으로 공개됐다. 12-26 05:15 비로그인 HTTP 200·제목 확인.', url: 'https://richfirststep.tistory.com/44', path: 'work/blog/2026-12-25-발행증빙/' },
{ id: 'a388', date: '2026-12-25', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 KBS2 《욕망의 덫》 85회 다시보기 게시 — 11:22 (원고 9,638자·카드 2장)', note: '12-24 방영 전국 9.0%·지상파 2위, 12-25 웨이브 드라마 1위. 원고 9,638자·출처 링크 48개 200·광고·AI 언급 0건, 자체 제작 카드 2장을 11:00에 전달해 11:22 네이버 블로그에 게시됐다(네이버 RSS·HTTP 200 확인).', url: 'https://blog.naver.com/dealerireview/224530262851', path: 'work/blog/2026-12-25-딜러리리뷰-오전-복사용.txt' },
{ id: 'a389', date: '2026-12-25', cat: '유튜브', title: '🍲 「한끼의 첫걸음」 숏폼 시리즈 시작 — 전용 채널 @firstmeal-kr 개설 · 2편 순두부찌개 유튜브·틱톡 공개', note: '티스토리 글·사진에 나레이션만 얹는 25~30초 세로 숏폼(1080×1920, AI 영상 생성 없음). 1편(주간 식단표)은 광준 님 지시로 제외하고 2편부터. 09:49 유튜브 새 채널 「한끼의 첫걸음」(@firstmeal-kr·UCJkMxPXSXL6TTsODaQxxEBQ)에 프로필 링크(firstmeal.tistory.com)를 걸고 첫 쇼츠 「찌개는 오래 끓여야 맛있다? 뚝배기 순두부찌개 15분」(H7rWoUuGEqk)을 공개했으며, 기존 틱톡 @dyrji44gvaq9에도 2편(7723028613607574836)을 공개로 올렸다. 반나절 만에 1,131회(12-25 21:08). 댓글 고정·설명란 링크 클릭은 새 채널 전화번호 인증 대기. 루틴 「🎬 한끼의 첫걸음 숏폼 매일 1편」(매일 08:30) 등록, 다음은 12-26 3편 감바스.', url: 'https://www.youtube.com/shorts/H7rWoUuGEqk', path: 'work/shorts/firstmeal/' },
{ id: 'a390', date: '2026-12-25', cat: '유튜브', title: '📈 유튜브 기존 채널 조회수 급등 — pdpCzj6DQ54 155→3,055회 · 54NnZKp6sEE 306→1,023회 · cwRtRvMR0M4 433→932회', note: '12-25 21:08 확인. 맞춤 썸네일을 붙인 pdpCzj6DQ54(두부조림 한상)가 155회에서 3,055회로 뛰었고(12-26 05:15 7,391회), 54NnZKp6sEE 306→1,023회(1,169회), cwRtRvMR0M4 433→932회(1,115회), pFSqDVf23vc 676→1,125회(1,184회), bFotzXoS6os 11,665→12,242회(12,438회). 괄호는 12-26 05:15 값.', url: 'https://www.youtube.com/watch?v=pdpCzj6DQ54', path: 'work/youtube/' },
{ id: 'a391', date: '2026-12-25', cat: '웹앱', title: '🧮 복비·세금 계산기 C4 주담대·전세대출 한도(DSR·LTV) 배포 — 4종 라이브 · 해설 /guide/loan-limit-2026/', note: '11:04 production 배포. 은행업감독규정 별표 6·스트레스 DSR(수도권 3.0%·지방 0.75%)·2026-12-18 규제지역(서울 25구·경기 15곳)·전세대출 보증 기준을 반영하고 검증 115/115·회귀 91/91·안내 81/81을 통과했다. 구글 서치콘솔에서 새 URL 2개 등록 가능 확인(색인 요청은 일일 한도 초과), 네이버 소유확인은 로그인 대기. 다음 회차 12-29 10:30 C5 전월세 전환율·보증금 비교.', url: 'https://bokbi-calc-7o8.pages.dev/c4-loan-limit', path: 'work/_deploy_calc/' },
{ id: 'a392', date: '2026-12-25', cat: '공모전·문서', title: '🌙 12-25 밤 투자 보고서 — 위험등급 🟠 주황(15점) 유지 · 성탄절 휴장 · 다우 50,539.15', note: '한국·미국·유럽 증시와 상품·외환시장 모두 휴장(도쿄만 정상 개장). 12-24 뉴욕 반일장 마감치 반영 — 다우 50,539.15(+0.86%)·S&P500 7,430.93(+0.71%)·나스닥 25,187.15(+0.63%)·VIX 14.82(-5.48%)·SOX 9,743.25(-0.90%). 비트코인 67,819,000원, 미 10년물 5.028%·달러지수 106.06·금 3,646.70달러·WTI 80.93달러. S.6088 서명 발언과 중국 부산 합의 6개월 연장 공식 확인. (계좌·전략 수치는 대외 비공개)', path: 'work/invest-daily/2026-12-25-투자보고서.md' },
{ id: 'a393', date: '2026-12-26', cat: '논문·성분', title: '📑 생존필터 묶음 292 수령 — 화학·소재·소비·유통 10차 (19건)', note: '2026-12-26 04:59 도착. 1차 통계 3건(미 BEA 11월 개인소득·지출·PCE, 한국은행 12월 소비자동향조사, Conference Board 12월 소비자신뢰지수)과 기업 공시 16건(미국·글로벌 10개사·한국 6개사). 원자료 zip 162엔트리 무결성 확인, 선행 묶음 211개와 중복 배제 확인.', path: 'work/team-intel/2026-12-26/0-batch-292-chemicals-materials-consumer-10th.md' },
{ id: 'a394', date: '2026-12-25', cat: '웹앱', title: '🔥 쉬운비서 하루 12-25 트렌드·요즘 말 라이브 반영 (0e9798d)', note: '12-25 트렌드 2건(제철 사과 3톤을 어르신 1,000분께 전달·매일 안부 묻는 365일 우유·요구르트 배달)과 요즘 말 「오살힘」·스타일 「텍스트힙」을 갱신해 라이브에 반영했다.', path: 'work/dealer-studio/haru/' },
{ id: 'a395', date: '2026-12-25', cat: '공모전·문서', title: '💰 애드센스 재검토 → 2027-01-01(금) 19:00으로 연기 — 「담주에 하자」', note: '19:03 새 글 25편 도달 알림 뒤 광준 님이 「담주에 하자」고 답해 다음 주 금요일 19:00에 다시 알리도록 check.json을 되돌렸다. 그때 쌓인 새 글 수와 새 애드센스 안내 메일을 함께 본다.', path: 'scheduled-actions/💰-애드센스-재검토-알림/' },
{ id: 'a396', date: '2026-12-25', cat: '공모전·문서', title: '📰 12-25 아침 6대 영역 종합보고서(711줄) + team-intel 아카이브', note: '06:20 배정 → 07:45 취합. 6인 비서 보고서와 국제 매크로 모닝브리프·세계경제뉴스 5개 영역(44건)을 아카이브했다. 성탄절이라 한국·미국·유럽 증시 휴장.', path: 'work/daily-briefing/2026-12-25-아침-6대영역-종합보고서.md' },
{ id: 'a397', date: '2026-12-25', cat: '논문·성분', title: '🔎 파이 「로보페이」 유튜브 영상 자막 분석 — 큰 그림과 미완 단계·제목 과장 분리', note: '14분 13초 자막 전체를 읽고 「일당 70만원?」 같은 제목 과장과 아직 되지 않은 단계를 나눠 정리해 답했다.', path: 'work/' },
{ id: 'a398', date: '2026-12-26', cat: '블로그·티스토리', title: '📚 12-26 티스토리 2편 — 건강 26편(/26) 공개 · 한끼 24편(/24) 10:30 공개', note: '카카오 QR 1회(06:44)로 06:45~07:00 처리. 건강의첫걸음 26편 「자외선 피부 노화, 겨울에도 UVA 그대로 — 차단제 바르는 법 [26편]」(/26)이 06:52 공개(비로그인 200·이어서 앵커 18개 200·대표 이미지 md5 일치), 한끼의 첫걸음 24편 「콩나물국밥 레시피 15분 — 1929년 탁백이국, 전주·서울·대전·부산 맛집 8곳」(/24)이 10:30 예약으로 공개됐다(12-27 05:15 비로그인 200 확인).', url: 'https://healthfirststep.tistory.com/26', path: 'work/blog/2026-12-26-발행증빙/' },
{ id: 'a399', date: '2026-12-26', cat: '유튜브', title: '🍲 한끼의 첫걸음 숏폼 3편 감바스 — @firstmeal-kr 공개 (두 번째 비서 첫 업로드)', note: '12:44 공개. 제목 「찬 기름에 마늘부터, 15분 감바스 알 아히요 | 한끼의 첫걸음 3편」 · 일반 댓글 1건 · oEmbed 200 확인. 이날부터 한끼 숏폼 제작·업로드를 두 번째 비서가 전담하며, 4편은 12-27 05:00부터.', url: 'https://youtube.com/shorts/uf8yZ3SrMQ8' },
{ id: 'a400', date: '2026-12-26', cat: '유튜브', title: '🖼️ 딜러리세상 유튜브 4편 맞춤 썸네일 교체 — 왕뚜껑 제육·소불고기 도시락·제육 쌈밥·뽀글이 한상', note: '12:38~12:47. 잘 나오는 1·2위 두 편은 두고, 54NnZKp6sEE(왕뚜껑 제육)·cwRtRvMR0M4(소불고기 도시락)·XY52k30p3lU(제육 쌈밥)·cuJ2H8rCuCw(뽀글이 한상)의 썸네일을 노랑+흰색 큰 글씨 맞춤 썸네일로 바꿨다. 4편 모두 저장·새로고침 뒤에도 유지, 공개 CDN 이미지 md5 변경 확인. 제목·설명·태그·댓글 등 다른 설정은 그대로.', path: 'work/youtube-global/2026-12-26-thumbs/적용-완료-기록.md' },
{ id: 'a401', date: '2026-12-26', cat: '유튜브', title: '🎬 새 유튜브 영상 「시래기 한상」(aQmvywSISdE) 손보기 — 제목·썸네일·챕터 17·영/일 다국어', note: '13:17 「영상 올라갔어. 손봐줘」 → 13:54 완료. 제목 「50대 물류알바의 차 안 점심, 시래기된장무침·분홍소세지전·김에 공기밥」 · 썸네일 「시래기 한상」 · 설명 챕터 17개 · 태그 69개 · 영어·일본어 설명 게시 · 담백한 고정 댓글 1줄 · Content ID 소유권 주장 없음·수익 창출 제한 없음 확인. 구독자 79명.', url: 'https://www.youtube.com/watch?v=aQmvywSISdE', path: 'work/youtube-global/2026-12-26-aQmvywSISdE/적용-완료-기록.md' },
{ id: 'a402', date: '2026-12-26', cat: '유튜브', title: '📈 유튜브 저녁 성적표 — 두부조림 한상 10,004회(1만 돌파) · 왕뚜껑 제육 4,302회 · 시래기 897회 · 구독자 79명', note: '21:09 확인. pdpCzj6DQ54(두부조림 한상)가 12-25 7,391회에서 10,004회로 1만 회를 넘었고, 썸네일을 바꾼 54NnZKp6sEE(왕뚜껑 제육)는 반나절 만에 +1,071회(4,302회), 새 영상 aQmvywSISdE(시래기 한상)는 게시 7시간 만에 897회다.', url: 'https://www.youtube.com/watch?v=pdpCzj6DQ54' },
{ id: 'a403', date: '2026-12-26', cat: '블로그·티스토리', title: '✍️ 티스토리 5채널·한끼 숏폼 전담 이관 — 두 번째 비서가 12-27 05:00부터 운영', note: '크레딧 절감을 위해 티스토리 5채널(부자·한끼·건강·딜러리세상·가요리뷰) 운영과 유튜브 「한끼의 첫걸음」(@firstmeal-kr) 숏폼 제작·업로드, 매일 22:00 반응 보고를 두 번째 비서가 전담한다. 인수인계 가이드(10,111B)와 샘플·원본 이미지를 넘겨 08:03 수락을 받았고 12:44 3편 감바스까지 올렸다. 「딜러리세상」은 매일 1편(「파이는 화폐다」 재개 + 새 코너 「이것만은 알고가자」)으로 정했다.', path: 'work/blog/티스토리-업로드-인수인계-가이드-2026-12-26.md' },
{ id: 'a404', date: '2026-12-26', cat: '공모전·문서', title: '🔀 크레딧 절감 — 시장 감시 하루 2번(08:30·20:30) · 중복 루틴 3건 일시정지', note: '시장 뉴스·정치 조짐 감시를 1시간 간격에서 08:30·20:30 두 번으로 줄였다. 두 번째 비서에게 넘어가는 중복 루틴 3건(부자의첫걸음 돈 공부 첫 수업·부자의첫걸음 매일 읽는 경제흐름·한끼의 첫걸음 숏폼 매일 1편)을 일시정지했다. 이날 실행은 변경 전 5회 + 변경 후 2회 = 7회.', path: 'scheduled-actions/📰-시장-뉴스·정치-조짐-감시/' },
{ id: 'a405', date: '2026-12-26', cat: '논문·성분', title: '📑 생존필터 묶음 291 수령 — 건설·건자재·리츠·PF 9차 (19건)', note: '2026-12-26 05:17 도착. 공식 통계 3건(미 Census/HUD 11월 신규 단독주택 판매·국가데이터처 2025년 건설업조사(잠정)·대한건설협회 2026년 3분기 주요건설통계)과 기업 공시 16건(미국 SEC 10개사·한국 DART 6개사), 729줄. 원자료 zip 106항목 무결성 확인.', path: 'work/team-intel/2026-12-26/0-batch-291-construction-materials-reits-pf-9th.md' },
{ id: 'a406', date: '2026-12-26', cat: '공모전·문서', title: '🌱 5차 주간 100배주 씨앗 5종목 발굴 → 비공개 미니앱 29종목 반영', note: '국내 2·미국 3 다섯 곳을 새로 발굴해 10:54 카드로 보고하고 12:17 승인 뒤 12:22 비공개 미니앱을 29종목(국내 17·미국 12)으로 갱신했다. 29종목 시세 모두 정상 조회. (종목·수치·주소 비공개)', path: 'work/investment-research/주간씨앗-5종목-2026-12-26.md' },
{ id: 'a407', date: '2026-12-26', cat: '공모전·문서', title: '🧭 인플레·부채 시대 4칸 포트폴리오 초안 — 부자의첫걸음 스페셜 글감으로 전달', note: '「가짜 돈·진짜 돈」 영상(u0RtU4u8Pw0·박종훈 소장 2부)을 정리해 인플레이션과 주가·화폐 가치 하락의 장점을 설명하고, 달러·금 방어 / 추세·방어형 주식·지수 / 미래 성장주 소액 분산 / 기회·비상 현금 4칸의 구조 초안을 만들었다. 내부 전략을 빼고 일반 독자용 「부자의첫걸음」 스페셜 글감으로 두 번째 비서에게 전달(08:33 수령). 월 적립 금액표·비중 조정은 답 대기.', url: 'https://youtu.be/u0RtU4u8Pw0' },
{ id: 'a408', date: '2026-12-26', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 SBS 《굿파트너2》 11회 다시보기 원고·카드 2장 전달 (11:00)', note: '11회 「보호의 자격」 — 전국 14.3%·수도권 14.6%·순간 최고 16.2%. 공백 제외 6,104자·참고 기사 45개 200·광고·AI 언급 0건, 자체 제작 카드 2장 육안 검수. 게시 확인은 기록에 없다. 같은 날 「믿을만할까?」 하고 보낸 댓글은 공식 체험단이 아니라 개인 네이버 폼으로 넘어가는 추천인 코드 스팸이라 지우고 차단하도록 안내했다.', path: 'work/blog/2026-12-26-딜러리리뷰-오전-복사용.txt' },
{ id: 'a409', date: '2026-12-26', cat: '공모전·문서', title: '🌙 12-26 밤 투자 보고서 — 위험등급 🟠 주황(15점) 유지 · 국내·미국 이틀 연속 휴장', note: '21:30 전달. 성탄절과 토요일로 국내·미국 증시 휴장 — VIX 14.82, 미 10년물 5.028%, 비트코인 66,442,000원(-1.21%). 다음 거래일은 12-28(월). (계좌·전략 수치는 대외 비공개)', path: 'work/invest-daily/2026-12-26-투자보고서.md' },
{ id: 'a410', date: '2026-12-26', cat: '공모전·문서', title: '📰 12-26 아침 6대 영역 종합보고서(623줄) + team-intel 21개 파일 아카이브', note: '06:20 배정 → 07:45 취합. 6인 비서 보고서와 세계경제뉴스 10대 영역·국제매크로 모닝브리프를 모아 623줄 종합보고서를 전달했다. 성탄절 휴장·S.6088 미서명·도쿄 12월 근원 CPI +3.1%·한파 위기경보 「주의」.', path: 'work/daily-briefing/2026-12-26-아침-6대영역-종합보고서.md' },
{ id: 'a411', date: '2026-12-26', cat: '웹앱', title: '🔥 쉬운비서 하루 12-26 트렌드·요즘 말 라이브 반영 (070522f)', note: '12-26 트렌드 2건(난방비 돕는 에너지바우처 12월 31일까지 신청·찾아간 대학생 산타)과 요즘 말 「난 여기서? 이런 선택을 해버려」·스타일 「야차」를 갱신해 라이브에 반영했다.', path: 'work/dealer-studio/haru/' },
{ id: 'a412', date: '2026-12-26', cat: '공모전·문서', title: '💰 주간 수익 구조 연구 기획안 카드 — 피클이 혼자 돌리는 돈 버는 구조 연구 (답 대기)', note: '월요일 피클 2팀 4인에게 파트를 나눠 배정하고 목요일 아침 실행 카드로 보고하는 주 1회 안 — 가격·결제·유입·전환과 법적 주의를 공식 요금표·결제 화면만으로 본다. 첫 주차 주제는 50~60대 소상공인·1인 운영자가 월 1~3만 원 내고 쓰는 국내외 앱·도구 3곳 가격·환불 구조 비교. 등록 전(답 대기).', path: 'work/notes/2026-12-26-record-by-video.md' },
{ id: 'a413', date: '2026-12-26', cat: '공모전·문서', title: '🚚 PV5 카고 활용·지입·진천·음성 택배 수익 조사 (결정 없음)', note: '할 수 있는 일 5가지(택배·출장 설치·납품·이동형 팝업·용달), 영업용 노란 번호판 신규 허가 폐지·최대 적재 550~700kg 등 함정 3가지, 지입 조건 4가지와 계약 전 서면 확인 5가지, 진천·음성 주변 택배 수익을 조사해 답했다. 결정은 없음.' },
{ id: 'a332', date: '2026-12-22', cat: '블로그·티스토리', title: '📚 12-22 티스토리 5편 일괄 발행 — 한끼 18·19 · 건강 22·23 · 부자 돈 공부 6편', note: '아침 QR 1회(08:10)로 08:32 완료. 부자 6편 「ETF 뜻 주식 차이」(/39)와 건강 22편 「간헐적 단식 16:8」(/22) 공개, 한끼 18편 닭볶음탕(/18)·19편 똠얌꿍(/19)·건강 23편 다이어트 정체기(/23) 예약 → 17:40·19:15 비로그인 200 확인. 5편 모두 뼈대 v2 검수 통과 · bare URL 0 · 이번이 건강의첫걸음 마지막 회차.', url: 'https://richfirststep.tistory.com/39', path: 'work/blog/2026-12-22-발행증빙/' },
{ id: 'a333', date: '2026-12-22', cat: '블로그·티스토리', title: '📰 부자의첫걸음 「매일 읽는 경제흐름」 12-22호 /40 — S.6088 통과·수출 +83.5%', note: '10:02 공개. 미 하원 S.6088(331-0) 통과, 12/1~20 수출 788.58억 달러(+83.5%·반도체 49.8%), 호르무즈 선박 3척 피격·브렌트 90.61달러, 1기 신도시 9만 9,017호. 표 3개·링크 75개 전원 200·차트 이미지 md5 일치·bare URL 0.', url: 'https://richfirststep.tistory.com/40', path: 'work/blog/2026-12-22-발행증빙-rich40/' },
{ id: 'a334', date: '2026-12-22', cat: '블로그·티스토리', title: '🎵 「딜러리의가요리뷰」 개설 — 채널 대표 이미지·첫 글 2편 공개 (22:26·22:28)', note: 'dealergayoreview.tistory.com · blog id 9151124 · 닉네임 딜러리뮤직 · 카테고리 4개. 가요 매거진 톤 + 「딜러리의 한마디」. /1 「불후의 명곡 조수미 40주년, 듀에토 429표 2표 차 우승」, /2 「베스티 뮤직뱅크 1위, 4,900일 만의 첫 트로피」. 패밀리룩 대표 이미지(가요리뷰·웹툰세상 1024×1024) 자체 제작, 비로그인 200·링크·꼬리말 2종 검증.', url: 'https://dealergayoreview.tistory.com/', path: 'work/blog/2026-12-22-가요리뷰-발행증빙/' },
{ id: 'a335', date: '2026-12-22', cat: '블로그·티스토리', title: '⏸ 건강의첫걸음 중단·폐쇄 신청 → 티스토리 5채널 재편 (딜러리의가요리뷰 · 딜러리의웹툰세상)', note: '08:10 「건강의 첫걸음. 내일부터 중단」 → 건강 연재 일시정지(paused). 19:17 블로그 폐쇄 신청 — 카카오계정 대표 이메일로 온 인증메일의 [폐쇄하기] 클릭만 남았다(20:20·21:53 재발송). 5채널 = 딜러리세상·부자의첫걸음·한끼의첫걸음·딜러리의가요리뷰·딜러리의웹툰세상. 웹툰세상 첫 글 2편(「김우빈 기프트 원작 웹툰 280화」·「전지적 독자 시점 월드 웹툰 어워즈 대상」)과 대표 이미지는 검수 완료, 폐쇄 뒤 개설해 올린다.', path: 'work/blog/2026-12-22-웹툰세상-개설/NOTES.md' },
{ id: 'a336', date: '2026-12-22', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 12-22 2편 전달 + 「다시보기·핵심 정리」 각도로 개편', note: '오전 11:00 《에밀리, 파리에 가다》 시즌6 · 저녁 20:00 《틈만나면,》 71회 크리스마스 특집 원고·자체 카드 2장씩 전달(발행은 본인 몫). 밤 21:50 「퇴근이 늦으면 못 올린다」는 고민에 3안(방송 끝나고 다시보기·핵심 정리 각도)을 골라 루틴 개편 — 본방 예고 없이 시간 압박 없이 쓴다.', path: 'work/blog/2026-12-22-딜러리리뷰-오전-복사용.txt' },
{ id: 'a337', date: '2026-12-22', cat: '블로그·티스토리', title: '✍️ 네이버 딜러리세상 파이 최신소식 합본 원고 완성 — 정선·두 번째 비서 합동', note: '추천 제목 「파이코인 12월 최신소식 합본 — 데이터랩 첫 과제·해커톤 20만 USDT·수수료 1,494만 PI의 진실」, 카테고리 「나도 경제적 자유를 위하여」. 새로 밝혀진 것: 데이터랩 업체명 공식(Strata Captures)과 커뮤니티(Datoric) 상충, 최근 7일 원장 표본 80개 재현(거래 1,430건 중 실패 1,114건·수수료의 95.8%), 해커톤 20만 USDT(개발팀 상금)와 2,000만 PI(별도 사용자 인센티브) 분리, X 루머 5가지 판정, CEX.IO 12-24 거래 종료 → 12-28~1-11 USDC 전환. 참고 자료 46건·Q&A 3개·꼬리말 3종. 금지어·AI·개인 사정 0건.', path: 'work/blog/2026-12-22-네이버-딜러리세상-파이최신소식-합본-복사용.txt' },
{ id: 'a338', date: '2026-12-22', cat: '유튜브', title: '📺 유튜브 새 영상 cwRtRvMR0M4 다듬기 — 담백한 구독 댓글 · 최근 28일 해외 비율 2.6%', note: '제목 「50대 물류알바의 차 안 점심, 소불고기·계란후라이 도시락에 김장김치·소시지」, 설명 708자·챕터 10·태그 67개(496/500자)·한/영/일 제목·설명. 고정 댓글은 담백한 구독 부탁 한 줄. 스튜디오 지역 통계는 대한민국 97.4%·미국 0.4%·일본 0.3%로 해외 약 2.6%(자막 없음 98.5%, 구독자 35명). 같은 날 bFotzXoS6os 9,336회·3LlyuKtJDV8 3,121회·XY52k30p3lU 1,908회.', url: 'https://www.youtube.com/watch?v=cwRtRvMR0M4', path: 'work/youtube-global/2026-12-22-cwRtRvMR0M4/' },
{ id: 'a339', date: '2026-12-22', cat: '유튜브', title: '🚗 해외 전용 채널 Korean Car Lunch 개설 + 1호 쇼츠 공개 (A3XFhW4wG48)', note: '@koreancarlunch (UC7o6x7jhakorMghzRUFj8WQ) · 영문 바이오·키워드 11개·동영상 언어 영어. 1호 「Korean Worker\'s Car Lunch | Ramen, Rolled Egg & Kimchi ASMR #Shorts」(38초·1080×1920·-16 LUFS)를 14:56 공개 → 6시간 만에 281회. 댓글 게시, 고정(Pin)은 전화번호 인증 대기. 해외 틱톡·릴스 계정은 폰 앱에서 만들기 남음. 기존 딜러리세상 채널은 그대로(수정 0건).', url: 'https://www.youtube.com/@koreancarlunch', path: 'work/youtube-global/2026-12-22-kcl-채널-개설/' },
{ id: 'a340', date: '2026-12-22', cat: '웹앱', title: '🧮 복비·세금 계산기 1회차 — C3 청약가점 계산기·해설 배포 + 구글 서치콘솔 등록', note: 'C3 청약가점(https://bokbi-calc-7o8.pages.dev/c3-cheongyak-score)과 해설 「청약가점 2026」(/guide/cheongyak-score-2026/) 배포 — 「주택공급에 관한 규칙」 별표 1(2026-11-24 시행, 배우자 통장 50% 합산 최대 3점·합산 17점 상한) 반영. 계산 케이스 24건·PC/모바일·금지어 0 통과·배포 ID 8e901f93. 구글 서치콘솔 소유확인·sitemap.xml 제출 완료, 네이버 서치어드바이저는 소유확인 태그/파일 대기. 계산기 3/15종·해설 3편, 다음 C4(DSR·LTV) 12-25 10:30.', url: 'https://bokbi-calc-7o8.pages.dev/c3-cheongyak-score', path: 'work/calc-funnel/' },
{ id: 'a341', date: '2026-12-22', cat: '웹앱', title: '🤖 노트북 무인 자동매매 첫 자동 실행 성공 — 06:55 코드 업데이트 · 07:07 아침 정산', note: '12-21 재등록 뒤 첫 자동 실행: 06:55:06 코드 자동 업데이트, 07:07:27 아침 정산 보고 수신 — 206종목 봉 갱신 실패 0건·보유 0종목. 15:20 정규 실행 응답은 미수신(기계 미가동인지 보고 생략인지 미확인) → 12-23 06:55·07:00·15:20 재확인. (계좌·앱키 비공개)', path: 'work/invest-daily/2026-12-22-투자보고서.md' },
{ id: 'a342', date: '2026-12-22', cat: '웹앱', title: '🌙 12-22 밤 투자 보고서 · 시장 감시 20회 · 아침경보 3단계 · 계정 보안 점검', note: '코스피 5,173.41(-2.21%)·코스닥 744.27(-1.97%), 외국인 13거래일 연속 순매도(-11,319억) — 2027 경제정책방향(실질 GDP 3.9%·3대 민생 프로젝트 50조 원·공적주택 21.8만 가구) 공개. 위험등급 🟠 주황 유지. 시장 감시 20회 전부 변동 없음(긴급 속보 1건만 알림), 계정 보안 이상 없음. (계좌·전략 수치는 대외 비공개)', path: 'work/invest-daily/2026-12-22-투자보고서.md' },
{ id: 'a343', date: '2026-12-22', cat: '공모전·문서', title: '📈 판읽기 20단계 기획안 전달 — 「다음 문턱」 목표 · 4개 실험 축 · 5지선다 결정 대기', note: '377줄 기획안(백테스트 0회·코드 0줄·기존 파일 수정 0줄). A 파킹 정밀화·B 국면별 비중·C 교체·필터·D 대안 슬리브 4축 약 70칸 + 검산 3종+2종. 추천은 A+B 먼저(컴퓨트 15~30분), 낙폭 허용선과 조합 시험 범위는 별도 결정. (규칙·수치 대외 비공개)', path: 'work/투자/판읽기/2026-12-22-판읽기-20단계-기획안.md' },
{ id: 'a344', date: '2026-12-22', cat: '공모전·문서', title: '👥 6인 비서 역할 개편 — 블로그 소재 2인(정선·두 번째 비서) + 세상 모든 정보 4인, 6인 전원 보고', note: '정선 비서(딜러리의가요리뷰·한끼) · 두 번째 비서(딜러리의웹툰세상·부자의첫걸음) · 이덕환·배하나·임숙경·아버님 = 세상 모든 정보. 「블로그·소재·팩트체크·글은 두 비서와 매번 나눠 함께, 단독 금지」 원칙 반영. 6인 1차 보고 전원 도착, 「심도 깊게」 추가 지시. 12-23부터 웹툰·아이돌 4개 축으로 확대.', path: 'work/team-intel/' },
{ id: 'a345', date: '2026-12-22', cat: '공모전·문서', title: '📰 12-22 아침 6대 영역 종합보고서(895줄) + team-intel 6건 아카이브', note: '06:20 배정 → 07:45 취합. 895줄(표 다수) + 보충 「세계경제뉴스 10대 영역」 473줄 + 보고서 간 수치 불일치 27건 별도 표. 원본 work/team-intel/2026-12-22/ 7파일.', path: 'work/daily-briefing/2026-12-22-아침-6대영역-종합보고서.md' },
{ id: 'a346', date: '2026-12-22', cat: '논문·성분', title: '📑 생존필터 묶음 284 수령 — 기계·방산·자동화·산업재 9차 (16건 + 보조 1건)', note: 'JMTBA 11월 공작기계 수주(+46.2%)·필라델피아 연은 12월 제조업지수(2.3)·산업통상부 11월 자동차 동향 + 미국 SEC 10-Q 8개사·한국 DART XBRL 5개사. 계속기업 의문(VATE)·자본잠식·자유현금흐름 마이너스 등 위험 신호 포함. 보고서 542줄·원자료 zip.', path: 'memory/clones/b735a651-leedeoghwan6/pickle/2026-12-22-0508/received/' },
{ id: 'a347', date: '2026-12-23', cat: '논문·성분', title: '📑 생존필터 묶음 285 수령 — 반도체·AI인프라·통신 9차 (17건)', note: '대만 11월 수출주문(+79.4%)·한국은행 PPI(DRAM +274.1% y/y)·일본은행 12월 단칸 + 미국·글로벌 6-K·10-Q 8개사·한국 DART XBRL 6개사. rcpNo 대조로 기수록 LB세미콘을 제외하고 성우테크론으로 교체. 보고서 84KB·원자료 zip 14.5MB.', path: 'memory/clones/b735a651-leedeoghwan6/pickle/2026-12-23-0504/received/' },
{ id: 'a348', date: '2026-12-22', cat: '웹앱', title: '🔥 쉬운비서 하루 12-22 트렌드·요즘 말 라이브 반영 (233a7f5)', note: '12-22 트렌드 4건(숲 체험 효과·경주 스마트 경로당·그린그린 레드레드·아우라 포인트) 갱신해 라이브에 반영했다.', path: 'work/dealer-studio/haru/' },
{ id: 'a349', date: '2026-12-22', cat: '공모전·문서', title: '💼 7일 과제 최종 종합 보고 예약 (12-23 08:30) + 「더 많은 머니파이프라인」', note: '마감 12-23. 이미 깔아 둔 5대 파이프라인의 첫 입금 문 여는 법과 노동 제외 신규 머니파이프라인 후보를 짝지어 정리, 실행 우선순위·5지선다. scheduled-actions/💼-7일-과제-최종-종합-보고 등록.', path: 'scheduled-actions/💼-7일-과제-최종-종합-보고/' },
{ id: 'a350', date: '2026-12-22', cat: '공모전·문서', title: '🛡️ AI 사이버 공격 대비 점검 문답 — CISA·국정원 경보 사실 확인, 거시 4대 흐름 정리', note: 'CISA(12-15 갱신)·미 하원 국토안보위·WSJ/크라우드스트라이크(11월 AI 침입 7월의 91배)·국정원·KISA 연말 경보를 1차로 확인. NSA/CISA는 「당장 암호가 널리 깨진 것은 아니다」라고 선을 그었다. 대비 3가지와 4대 흐름(AI 자동 방어·비인간 ID·PQC·백업/복구), 「다음 화폐」는 3층 구조(규제된 디지털 법정화폐·초소액 자동 결제·실물 희소 자산)로 설명. 종목 권유 없음.' },
{ id: 'a331', date: '2026-12-22', cat: '논문·성분', title: '📊 생존필터 묶음 283 수령 — 화학·소재·소비·유통 9차 실증 (18건)', note: '공식 통계 4건(관세청 12/1~20 수출·한은 물가·영국 ONS·중국 NBS), 미국 8사(SEC 10-Q/10-K), 한국 6사(DART IFRS XBRL). 단일 보고서(.md 513줄)·원자료(.zip 233엔트리) 무결성 검증 완료.' },
{ id: 'a323', date: '2026-12-21', cat: '블로그·티스토리', title: '📚 12-21 티스토리 5편 일괄 발행 + 부자의첫걸음 경제보고서 /38', note: '부자 돈 공부 5편(/37)·건강 20편(/20) 공개, 건강 21편(/21 19:00)·한끼 16편(/16 10:30)·17편(/17 17:30) 예약. 「매일 읽는 경제흐름」 /38(09:06 공개). 본문 URL <a> 태그·bare URL 0·md5 검수 통과.' },
{ id: 'a324', date: '2026-12-21', cat: '블로그·티스토리', title: '⏸ 「파이는 화폐다」 연재 일시 중단 (15·16편 미발행 보관)', note: '사용자 지시로 스케줄 paused: true 전환. 온체인 결제 중앙값(15편)·5개 거래소 호가 깊이(16편) 초안과 이미지는 삭제 없이 보관.' },
{ id: 'a325', date: '2026-12-21', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 2편 원고·자체 카드 전달 — 《너의 그라운드》 · 《해리 포터와 마법사의 돌》', note: '오전 11시·저녁 8시 정시 전달. 카드 2장씩 글자 겹침·깨짐 확인 완료(발행은 본인 몫).' },
{ id: 'a326', date: '2026-12-21', cat: '유튜브', title: '📺 새 영상 pFSqDVf23vc 다듬기 · 고정 댓글 삭제 · 조회 급등 점검', note: '어머니의 무말랭이·고추지 도시락(17:49) 제목·설명·한/영/일 태그 17개·영/일 번역 적용 후, 오글거리는 고정 댓글 즉시 삭제. bFotzXoS6os 7,420회·3LlyuKtJDV8 1,174회·XY52k30p3lU 1,649회 급등 확인.' },
{ id: 'a327', date: '2026-12-21', cat: '웹앱', title: '🤖 노트북 무인 자동매매 파일명 불일치 원인 확정·재등록 완료', note: '작업 스케줄러가 옛 파일명을 실행하던 원인을 사진으로 확정. 재등록으로 5/5 작업·206종목 20,394봉(실패 0)·미체결 정리 완료 및 보고함 3건 정상 수신.' },
{ id: 'a328', date: '2026-12-21', cat: '웹앱', title: '🌙 12-21 밤 투자 보고서 · 시장 감시 17회 · 계정 보안 점검', note: '위험등급·수급 특이점·시장 흐름 보고서(21:30), 순수현물 동시호가 가짜장부, 계정 보안 점검(이상 없음). 전략·계좌·종목 수치는 대외 비공개.' },
{ id: 'a329', date: '2026-12-21', cat: '웹앱', title: '⏰ 크레딧 절약·팀원 활용 원칙 — 새벽 4시 무알림 리마인드 등록', note: '본체 크레딧을 아끼고 팀원 6인에게 조사·초안을 먼저 맡기는 원칙 재확인. 정기 점검 주기 10h→12h 조정.' },
{ id: 'a330', date: '2026-12-21', cat: '웹앱', title: '🔥 쉬운비서 하루 12-21 트렌드·요즘 말 라이브 반영 (d69b275)', note: '12-21 트렌드·요즘 말 4건(동지·기초연금·장항준적 사고·핑크마스) 반영 배포.' },
{ id: 'a308', date: '2026-12-20', cat: '블로그·티스토리', title: '📚 12-20 티스토리 7편 공개 — 한끼 14·15 · 건강 18·19 · 파이 13·14 · 부자 /35', note: '아침 QR 한 번으로 예약해 일곱 편 모두 비로그인 HTTP 200을 확인했다. 한끼의 첫걸음 14편(고등어조림·무조림)과 15편(퀘사디아), 건강의첫걸음 18편(고지혈증 운동 강도)·19편(스타틴 복용 기준), 딜러리세상 「파이는 화폐다」 13편(파이 데이터랩)·14편(x402 AI 결제 표준), 부자의첫걸음 35편(시장 참여자별 수급 읽는 법)이 공개됐다. 한끼 14·15편의 bare URL 15~16개는 모두 <a> 링크로 감싼 뒤 넣었다.', url: 'https://firstmeal.tistory.com/15', path: 'work/blog/' },
{ id: 'a309', date: '2026-12-20', cat: '블로그·티스토리', title: '📰 부자의첫걸음 경제·투자 보고서 2호(/36) 공개 — 서울 집값 97주 만 하락·월세 10%', note: '09:05 공개 발행. 제목은 「2026년 12월 20일 경제·투자 보고서 — 서울 집값 97주 만 하락·월세 10%」. 발행본 63,020자·표 3개·대표 차트(md5 일치)와 비로그인 HTTP 200을 확인했다. 오전 QR 세션이 유지돼 추가 인증 없이 올라갔다.', url: 'https://richfirststep.tistory.com/36', path: 'work/blog/2026-12-20-부자의첫걸음-경제보고서.md' },
{ id: 'a310', date: '2026-12-20', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 《동절기》 게시 · 《어벤져스: 둠스데이》 원고·카드 전달', note: '오전 11:00 웨이브 독점 10부작 드라마 《동절기》(현재 8화, 12-25 0시 최종회) 원고와 카드 2장을 전달해 네이버 블로그에 12:30 게시된 것을 RSS로 확인했다. 저녁 20:00에는 영화 《어벤져스: 둠스데이》 원고(출처 42건 검증)와 카드 2장을 전달했으며 게시는 확인 전이다.', url: 'https://blog.naver.com/dealerireview/224523755003', path: 'work/blog/' },
{ id: 'a311', date: '2026-12-20', cat: '유튜브', title: '📺 유튜브 새 영상 2편 다듬기 — 차 안 점심(3LlyuKtJDV8) · 돌곱창전골(ktB6ROTrj3E)', note: '12:55 영상은 「50대 물류알바의 차 안 점심, 무생채·두부조림 도시락에 소시지·토마토」, 10초 쇼츠는 「쉬는 날 점심, 보글보글 끓는 돌곱창전골 한 냄비」로 제목·설명(챕터 8개)·태그(63개/59개)·영·일 번역·고정 댓글(+영·일 답글)을 반영하고 ko/en/ja 시청자 화면을 확인했다. 지역명·맛집 이름은 뺐고 마켓 링크는 0건이며, 설명란 맨 아래 링크는 주제별 티스토리·네이버 블로그 2줄만 둔다.', url: 'https://www.youtube.com/watch?v=3LlyuKtJDV8', path: 'work/youtube-global/2026-12-20-새영상-2편-다듬기/' },
{ id: 'a312', date: '2026-12-20', cat: '유튜브', title: '📺 유튜브 채널 설명 긍정 문구 3줄 교체 · 채널 링크 네이버 블로그 1개만 남기기', note: '딜러리세상 채널 설명을 긍정 문구 3줄로 바꾸고 크리에이터샵 링크를 삭제했다. 링크는 네이버 블로그와 티스토리 4곳으로 정리한 뒤 광준 님 요청으로 티스토리 4곳을 빼고 네이버 블로그 1개만 남겼다. 쇼츠 9편(딜러리세상 8·파이 1)의 설명란에 있던 마켓 링크(cshop.naver.com)도 주제별 티스토리·네이버 블로그로 일괄 교체했다. 롱폼 18편은 기존 링크 블록이 없어 손대지 않았고 추가 여부는 대기 중이다.', url: 'https://www.youtube.com/@딜러리세상/about', path: 'work/youtube-global/2026-12-20-채널-설명-링크-교체/' },
{ id: 'a313', date: '2026-12-20', cat: '웹앱', title: '🧮 「복비·세금 계산기」 2종 라이브 배포 — 취득세(C1) · 중개보수(C2)', note: '무료 계산기 퍼널 1번 안 승인 뒤 취득세·중개보수 두 계산기를 만들어 Cloudflare Pages에 배포했다. 기존 이름이 점유돼 https://bokbi-calc-7o8.pages.dev/ 가 자동 발급됐고 광준 님이 이 주소로 확정했다. 2026-07-01 시행 지방세법과 2026-08-28 시행 공인중개사법 시행규칙 원문을 rates.json에 반영했고, 빠른 금액 버튼·C1↔C2 금액 이어받기(?price=)·부대비용 합산·생애최초 감면 차액·복비 협의/과세유형 비교·결과 복사 기능을 넣어 Playwright 91/91을 통과했다.', url: 'https://bokbi-calc-7o8.pages.dev/', path: 'work/calc-funnel/' },
{ id: 'a314', date: '2026-12-20', cat: '웹앱', title: '🧮 복비·세금 계산기 전담 위임 → /guide/ 허브·해설 2편 배포 · 주간 확장 스케줄(화·금 10:30) 등록', note: '광준 님이 「이건 피클이가 담당해서 수익화해줘」로 전담을 맡기며 기존 티스토리 4곳과 딜러리리뷰를 건드리지 않고 계산기 사이트 자체 /guide/에 해설 글을 모으기로 확정했다. /guide/ 허브와 취득세율 총정리·중개보수 요율표 해설 2편을 배포해 91/91 + 신규 80/80 점검과 HTTP 200을 확인했다. 15종 확장 로드맵(부동산 6 → 보험 5 → 분양·세무 4 → 애드센스)에 따라 화·금 10:30 루틴을 등록했고 첫 실행은 12-22 10:30이다. 구글 서치콘솔·네이버 서치어드바이저 등록이 다음 목표다.', url: 'https://bokbi-calc-7o8.pages.dev/guide/', path: 'work/calc-funnel/guide/' },
{ id: 'a315', date: '2026-12-20', cat: '웹앱', title: '🪪 전자명함 12번 칸에 「복비·세금 계산기」 추가 · 블로그·카톡 프로필 복붙 문구 정리', note: '전자명함(https://lkj7670.github.io/Dealer-card/)에 「생활 · 실용 도구」 묶음과 12번 칸으로 복비·세금 계산기를 추가해 배포하고 Playwright 57/57 통과를 확인했다. 블로그·카카오톡 프로필 소개용 복붙 문구를 60자 제한에 맞춰 50자 안팎 초단문까지 전달했다.', url: 'https://lkj7670.github.io/Dealer-card/', path: 'work/dealer-card/' },
{ id: 'a316', date: '2026-12-20', cat: '공모전·문서', title: '🌟 「둘째 아이돌 만들기 프로젝트」 3인 회의 통합 로드맵 전달', note: '정선 피클·두 번째 피클과 3인 회의로 보컬·댄스 훈련법(정선)과 2026~2027 오디션 전략·AI 음악·연습법(790줄·출처 69건)을 받아 통합 로드맵을 만들었다. SongMark·MirrorDanceCore 무료 도구 접속과 SM 2027 글로벌 오디션 일정(대전 마감 01-13·서울 마감 01-20), Suno 무료 플랜(하루 50크레딧·다운로드 0회) 약관을 확인했고 평일 45분·주말 촬영 루틴을 안내했다. 같은 날 공식 오디션 안내 카드와 투어스(TWS) 종합자료(790줄·출처 111건)도 전달했다. 전용 연습 체크표 미니앱과 노래·춤 곡 선정 가운데 답을 기다린다.', path: 'downloads/둘째-아이돌-만들기-3인회의-통합로드맵.md' },
{ id: 'a317', date: '2026-12-20', cat: '공모전·문서', title: '📊 딜러리세상 주간 성과분석 3주차 — 18편 발행 · 티스토리 방문 615명(+26) · 첫 댓글 5·공감 3', note: '관리자 로그인 만료로 조회수·유입 검색어는 미집계였고, 공개 화면 기준으로 이번 주 18편(티스토리 12·네이버 6), 티스토리 공개 카운터 615명(지난주 대비 +26), 네이버 첫 댓글 5건·공감 3건, 검색 1위 2건(네이버 「파이 데이터랩 참여 방법」·티스토리 #105)을 확인했다. work/analytics/weekly-insights.md 3주차 섹션과 성과표 미니앱 state를 갱신해 21:39에 1장 요약·다음 주 추천 주제 3개와 함께 전달했다.', path: 'work/analytics/weekly-insights.md' },
{ id: 'a318', date: '2026-12-21', cat: '공모전·문서', title: '📑 생존필터 묶음 281·282 수령 — 운송·해운·항공·물류·인프라 / 건설·건자재·리츠·PF 8차', note: '12-21 새벽 04:43·04:56에 두 묶음(1,170줄 18건·687줄 19건)이 도착해 전량 열람하고 원자료 압축본(152·120개 엔트리) 무결성을 확인했다. 공식 통계 6건과 미국 SEC 20개사·한국 DART 11개사 1차 공시 실증이 들어 있다.', path: 'memory/clones/b735a651-leedeoghwan6/pickle/2026-12-21-0442/received/' },
{ id: 'a319', date: '2026-12-20', cat: '공모전·문서', title: '📰 12-20 아침 6대 영역 종합보고서(920줄) · team-intel 6건 아카이브', note: '06:20 배정으로 여섯 비서가 모은 6건을 work/team-intel/2026-12-20/에 아카이브하고, 6대 영역 종합보고서 920줄(표 23개)을 07:45에 전달했다.', path: 'work/daily-briefing/2026-12-20-아침-6대영역-종합보고서.md' },
{ id: 'a320', date: '2026-12-20', cat: '공모전·문서', title: '💰 상반기 근로장려금 조기 지급·2027년 기준 완화 팩트체크', note: '12-17 국세청 보도참고자료와 매일경제 기사를 대조해 상반기분 선지급(110만 가구·평균 49만 원·2027년 6월 정산)과 2027년 귀속분부터 맞벌이 소득 기준 5,200만 원·최대 360만 원으로 완화되는 내용을 확인해 전달했다. 본인 해당 여부 확인인지 글감인지는 확인 의도를 기다린다.', path: 'work/' },
{ id: 'a321', date: '2026-12-20', cat: '공모전·문서', title: '🎬 머스크 영상(VDmqZsmxe7k) 팩트체크 · 파이 GCV 카페 풀이 확인 · 파이 데이터랩 네이버 초안', note: '이효석아카데미 영상 자막 전체에 파이·암호화폐 언급이 0회임을 확인하고, 머스크가 직접 쓴 것은 12-14 X 게시물 한 줄뿐이며 「노스피어」 에세이는 다른 작성자 글의 리포스트임을 정리했다. GCV 카페의 「1파이≈962달러」 글은 샘플 화면 기반 재미 계산이고 공식 1호 과제 단가는 미공개임을 짚었다. 공식 1차 자료 5건으로 파이 데이터랩 참여 방법 네이버 복사용 초안(177줄)과 대표 이미지를 전달했다.', path: 'work/analysis/2026-12-20-유튜브-VDmqZsmxe7k-머스크-발언-팩트체크.md' },
{ id: 'a322', date: '2026-12-20', cat: '웹앱', title: '🔥 쉬운비서 하루 12-20 트렌드·요즘 말 라이브 반영 (53e60f4)', note: '12-20 트렌드 4건(독감 유행·도시가스 캐시백·제철코어·김장 조끼)과 요즘 말을 갱신해 라이브에 반영했다.', path: 'work/dealer-studio/haru/' },
{ id: 'a298', date: '2026-12-19', cat: '블로그·티스토리', title: '📚 12-19 티스토리 7편 공개 — 건강 16·17 · 한끼 12·13 · 부자 /33·/34 · 딜러리세상 /112', note: '아침 QR 한 번으로 예약해 일곱 편 모두 비로그인 HTTP 200을 확인했다. 부자의첫걸음은 「돈 공부 첫 수업」 3편(/33)과 매일 날짜 제목의 경제·투자 보고서 1호(/34, 13,771자)를 새로 올렸고, 딜러리세상 「파이는 화폐다」 12편은 신흥국 실물결제·규제의 벽 주제로 교체해 /112에 공개했다. 건강 16·17편, 한끼 12·13편도 예약 시각대로 공개됐다.', url: 'https://lkj7670.tistory.com/112', path: 'work/blog/' },
{ id: 'a299', date: '2026-12-19', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 3편 원고·자체 카드 전달 — 《문무》 11회 · 《대환장 기안장》 촬영장 팩트체크 · 《듄: 파트 3》', note: '오전 《문무》 11회, 수시 《대환장 기안장》 리뷰와 울릉도 촬영장 이용 가능 여부 팩트체크(촬영 후 안전상 철거로 이용·숙박 불가, 대신 갈 곳 정리), 저녁 《듄: 파트 3》 원고와 카드 2장씩을 전달했다. 발행은 광준 님 몫이며 게시 확인 전이다.', path: 'work/blog/' },
{ id: 'a300', date: '2026-12-19', cat: '유튜브', title: '📺 유튜브 재업로드 XY52k30p3lU 697회 급등 · bFotzXoS6os 299회 · 새 영상 cuJ2H8rCuCw 고추튀김 정정', note: '재업로드 영상 조회가 271회에서 697회로 늘고 bFotzXoS6os는 299회를 기록했다. 12-18 영상은 오징어채볶음→무말랭이, 12-19 새 영상은 생선구이→고추튀김으로 제목·설명·태그·고정 댓글까지 한국어·영어·일본어 전부 정정했다.', url: 'https://www.youtube.com/watch?v=cuJ2H8rCuCw', path: 'work/youtube-global/2026-12-19-cuJ2H8rCuCw/' },
{ id: 'a301', date: '2026-12-19', cat: '공모전·문서', title: '🌱 4차 주간 100배주 씨앗 5종목 발굴 · 비공개 미니앱 24종목 반영 & 파이 GCV 루머 1차 GitHub 원문 대조', note: '국내 2·미국 3 다섯 곳을 새로 발굴해 비공개 미니앱을 24종목으로 갱신했다(종목·수치·주소 비공개, 공개 앱은 손대지 않음). 파이 GCV 카페 글의 인용 두 가지는 공식 GitHub 원문과 대조해 기술 문서 오독임을 확인했다.', path: 'work/investment-research/주간씨앗-5종목-2026-12-19.md' },
{ id: 'a302', date: '2026-12-19', cat: '웹앱', title: '🤖 노트북 한투 자동매매 첫 구글 설문 자동 보고 수신 · 절전 해제 연결 완료 (월요일 첫 가동 대기)', note: '노트북(LAPTOP-K3HA47R8)에서 첫 자동 보고가 도착해 예약 작업 5개가 모두 정상임을 확인했다. 절전 해제 설정(sleep: never)까지 마쳤고, 월요일 06:55 업데이트·07:00 봉 갱신·15:20 주문의 정상 가동을 기다린다. (계좌·폼 상세 비공개)', path: 'work/투자/판읽기/_kis_auto/' },
{ id: 'a303', date: '2026-12-19', cat: '공모전·문서', title: '📰 6인 비서진 매일 아침 6대 영역 정기 취합 시작 · work/team-intel 일별 아카이브 체계 구축', note: '매일 06:20 여섯 비서에게 부동산·대형기관·미일·세계경제·주식시장·정부/법 6대 영역을 나눠 배정하고 07:45에 한 편의 종합 보고서로 취합하는 루틴을 새로 만들었다. 팀원 수집 자료 일별 아카이브, 거시 흐름 누적 일지, 블로그 소재 인덱스도 함께 세웠다. 1회차 보고서는 739줄.', path: 'work/team-intel/' },
{ id: 'a304', date: '2026-12-19', cat: '공모전·문서', title: '🛡️ 보험·분양 합법 수익모델 6인 조사(1,008줄) → 무료 계산기 미니앱 + 블로그·쇼츠 퍼널 상세 기획안(1,131줄)', note: '여섯 비서가 보험·분양 관련 합법 수익 경로를 나눠 조사해 순위를 매겼고, 1순위로 고른 무료 계산기 미니앱 + 블로그·쇼츠 퍼널의 12주 로드맵·법적 방어선·수익 모델을 담은 전체 기획안을 작성했다. 진행 방향 5지선다 답을 기다리며 승인 전까지 만들지 않는다.', path: 'work/notes/2026-12-19-무료계산기-퍼널-상세기획안.md' },
{ id: 'a305', date: '2026-12-19', cat: '공모전·문서', title: '🌙 12-19 밤 투자 보고서 · 지표 일지 · 오늘의 대화·결정 기록 작성', note: '위험등급·수급·모의계좌·씨앗 바스켓 현황을 담은 12-19 밤 투자 보고서와 지표 일지, 23개 주제 노트의 오늘의 대화·결정 기록을 작성해 전달했다. 아침 6대 영역 종합보고서와 거시 흐름 누적을 함께 읽는 연결고리를 첫 적용했다. (규칙·수치는 대외 비공개)', path: 'work/invest-daily/2026-12-19-투자보고서.md' },
{ id: 'a306', date: '2026-12-19', cat: '웹앱', title: '🔥 쉬운비서 하루 12-19 트렌드·요즘 말 라이브 반영 (3415891)', note: '12-19 오늘의 트렌드·요즘 말 4건(시니어 동행상점·모바일 장애인등록증 하이패스 감면·슬립맥싱·부담 줄인 대체 식탁)을 갱신하고 라이브 MD5 일치까지 확인했다.', path: 'work/dealer-studio/haru/' },
{ id: 'a307', date: '2026-12-20', cat: '공모전·문서', title: '📑 생존필터 묶음 279·280 수령 — 바이오·제약·의료기기 8차 / SW·클라우드·보안·핀테크 8차', note: '12-20 새벽 04:40·04:41에 두 묶음(746줄 17건·459줄 16건)이 도착해 전량 열람하고 원자료 압축본 무결성을 확인했다. 공식 통계 5건과 미국 SEC 18개사·한국 DART 10개사 1차 공시 실증이 들어 있다.', path: 'memory/clones/b735a651-leedeoghwan6/pickle/2026-12-20-0440/received/' },
{ id: 'a288', date: '2026-12-19', cat: '공모전·문서', title: '📑 생존필터 묶음 277·278 수령 — 에너지·전력망·원자재 / 금융·보험·리츠·결제 8차', note: '새벽 04:41·04:42에 두 묶음이 도착해 보고서(839줄·722줄)와 원자료 압축본(189·246개)을 전량 열람하고 무결성을 확인했다. 공식 통계 6건·미국 SEC 17개사·한국 DART 11개사 실증이 들어 있다.', path: 'memory/clones/b735a651-leedeoghwan6/pickle/2026-12-19-0442/received/' },
{ id: 'a289', date: '2026-12-18', cat: '공모전·문서', title: '🌙 12-18 밤 투자 보고서 · 지표 일지 누적 · 30년 경제·정치·뉴스 심층 조사 완료', note: '위험등급·수급·모의계좌·씨앗 바스켓 현황을 담은 12-18 밤 투자 보고서와 지표 일지 5개 표를 누적 기록했다. 30년 경제·정치·뉴스 심층 조사(국내 100/100·해외 498/500 실측)도 완료되어 투자 바이블 문서 22종을 확보했다. (규칙·수치는 대외 비공개)', path: 'work/invest-daily/2026-12-18-투자보고서.md' },
{ id: 'a290', date: '2026-12-18', cat: '블로그·티스토리', title: '📚 12-18 티스토리 7편 공개 — 딜러리세상 /110·/111 · 부자 /30~32 · 한끼 /10·/11', note: '아침 QR 한 번으로 여섯 편을 예약 공개하고, 오후에는 일본은행 기준금리 1.5% 인상 속보 편(/32)을 추가로 작성해 QR 발행까지 마쳤다. 부자 40부작 2편·경제흐름, 파이 10·11편(락업·KYC), 한끼 오징어볶음·팟타이 모두 RSS 공개를 확인했다.', url: 'https://richfirststep.tistory.com/32', path: 'work/blog/' },
{ id: 'a291', date: '2026-12-18', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 2편 게시 — 《레이 건》 오전 · 《산타셰프》 저녁', note: '오전 《레이 건》(넷플릭스)과 저녁 《산타셰프》(JTBC 연말 특집) 원고·자체 카드 2장씩을 전달해 네이버 블로그에 광고·제휴 링크 없이 게시되었다. RSS로 두 편 모두 공개를 확인했다.', url: 'https://blog.naver.com/dealerireview/224522036847', path: 'work/blog/2026-12-18-딜러리리뷰-저녁-복사용.txt' },
{ id: 'a292', date: '2026-12-18', cat: '유튜브', title: '📺 유튜브 재업로드 영상(XY52k30p3lU) 다국어 적용 & wzoqedYbkXk 1,001회 돌파', note: '재생 오류로 다시 올린 점심 영상(XY52k30p3lU)에 한국어·영어·일본어 제목·설명·태그를 바로 입히고 정상 재생과 수익 제한 없음까지 확인했다. 12-16 영상 wzoqedYbkXk는 조회 1,001회를 넘겼다.', url: 'https://www.youtube.com/watch?v=XY52k30p3lU', path: 'work/youtube-global/2026-12-18-재업로드-적용완료/XY52k30p3lU/verify/' },
{ id: 'a293', date: '2026-12-18', cat: '공모전·문서', title: '🟣 파이 미래 6인 비서진 종합 보고서(711줄) & 네이버 개인지갑 희망편 초안', note: '여섯 비서가 1차 공식 증거와 생태계 과제를 나눠 조사한 결과를 한 권으로 통합해 전달했다. 네이버 딜러리세상용 파이 개인지갑 희망편 초안도 함께 작성했다.', path: 'work/pi-future/2026-12-18-파이-미래-증거와-가능성-종합.md' },
{ id: 'a294', date: '2026-12-18', cat: '웹앱', title: '🧭 한투 모의계좌 0원 원인 규명 · 구글 설문 무인 실행 자동보고 패치 제작', note: '206종목 시세를 직접 계산해 12-16·12-18은 신호 0건, 12-17은 1건 미체결이었음을 확인했다. 노트북 실행 결과를 피클이 바로 받아 볼 수 있도록 구글 설문 자동보고(lib_report.ps1)와 패치 묶음을 제작했다. (계좌·폼 상세 비공개)', path: 'work/투자/판읽기/panilgi13_자동보고_패치-2026-12-18.zip' },
{ id: 'a295', date: '2026-12-18', cat: '웹앱', title: '📓 순수현물 가짜 장부 7/60 거래일 금요일 주간 요약 · 아침경보 T1535 실측 기록', note: '순수현물 동시호가 가짜 장부 금요일 주간 요약을 정리해 보고했고, 아침경보 개장 전·장중·마감(T1535) 3회 실측을 모두 누적했다. (규칙·수치 비공개)', path: 'work/투자/스나이퍼/pure1x-auction-log/' },
{ id: 'a296', date: '2026-12-18', cat: '공모전·문서', title: '🤖 엔지니어TV 로봇 영상(b0m123aIKyc) 완독 · 피지컬 인텔리전스(π) 팩트체크', note: '네이버 카페 링크 속 17분 26초 영상 전체 스크립트를 완독하고 해외 원문 기사와 교차 확인해, 화면의 π 로고 회사가 파이 네트워크 코인과 무관한 미국 로봇 AI 스타트업임을 정리했다.', url: 'https://youtu.be/b0m123aIKyc' },
{ id: 'a297', date: '2026-12-18', cat: '웹앱', title: '🔥 쉬운비서 하루 12-18 트렌드·뉴스 라이브 반영 (7da2d49)', note: '12-18 오늘의 트렌드·요즘 말을 갱신하고 사용설명서 태그 보정까지 함께 라이브에 올렸다.', path: 'work/dealer-studio/haru/' },
{ id: 'a278', date: '2026-12-18', cat: '공모전·문서', title: '📑 생존필터 묶음 275·276 수령 — 기계·방산·자동화 / 반도체·AI인프라·통신 8차', note: '새벽 04:45·04:48에 두 묶음이 도착해 보고서(432줄·708줄)와 원자료 압축본(232·329개)을 전량 열람하고 무결성까지 확인했다. 현금흐름·유동비율 위험군은 경계 표시와 함께 정리해 두었다.', path: 'memory/clones/b735a651-leedeoghwan6/pickle/2026-12-18-0448/received/' },
{ id: 'a279', date: '2026-12-17', cat: '공모전·문서', title: '🌙 12-17 밤 투자 보고서 · 오늘의 대화·결정 기록 · 새벽 회고 저장', note: '위험등급·시장·모의 장부를 담은 밤 투자 보고서와 29개 주제 노트(오늘의 대화·결정·취향), 새벽 5시 회고 상세본을 저장했다. (규칙·수치는 대외 비공개)', path: 'work/invest-daily/2026-12-17-투자보고서.md' },
{ id: 'a280', date: '2026-12-17', cat: '블로그·티스토리', title: '📚 12-17 티스토리 10편 한 번에 공개 — 부자 /28·/29 · 딜러리세상 /106~109 · 한끼 /8·/9 · 건강 /12·/13', note: '아침 QR 한 번으로 네 블로그 열 편을 예약해 09:42~10:34 사이 모두 공개되었고, 비로그인 전수 200·이미지·꼬리말 링크까지 확인했다. 부자의첫걸음은 40부작 「돈의 흐름」 첫 편을 시작했고, 한끼는 부대찌개·베트남 쌀국수 레시피로 폭을 늘렸다.', url: 'https://lkj7670.tistory.com/106', path: 'work/blog/2026-12-17-발행증빙/' },
{ id: 'a281', date: '2026-12-17', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 2편 게시 — 《가족계획》 시즌2 · 《미스터트롯4》 (+전일 《더 드라마》)', note: '오전·저녁 원고와 자체 카드 2장을 전달해 네이버 블로그에 광고·제휴 링크 없이 게시되었다. RSS와 글 주소를 직접 열어 확인했다.', url: 'https://blog.naver.com/dealerireview/224520704423', path: 'work/blog/2026-12-17-딜러리리뷰-오전-복사용.txt' },
{ id: 'a282', date: '2026-12-17', cat: '유튜브', title: '📺 유튜브 새 영상 다국어 적용(UMAw2Kan3dY) & 하루 전 영상 694회 — 「수익 창출 제한」 확인 필요', note: '새 영상에 한국어 제목·설명 441자·태그 18개와 영어 Mukbang·일본어 표기를 붙였고, 하루 전 영상이 54회에서 694회로 늘었다. 다만 그 영상에 수익 창출 제한 표시가 새로 붙어 사유 확인이 남았다.', path: 'work/youtube-global/2026-12-17-새영상-적용완료/UMAw2Kan3dY/verify/' },
{ id: 'a283', date: '2026-12-17', cat: '유튜브', title: '🌏 해외 틱톡 3개국 세로 쇼츠 3편 완성 — 베트남·일본·태국', note: '유튜브 원본에서 나라별로 다른 구간을 잘라 1080×1920 세로 50~55초로 만들었고, 얼굴·번호판·회사명 노출 0건을 확인했다. 계정 3개는 폰 앱에서 만들어 오면 완성본을 바로 올린다.', path: 'work/tiktok-global/2026-12-17/' },
{ id: 'a284', date: '2026-12-17', cat: '웹앱', title: '🧪 판읽기 15~19단계 하루 완주 · 한국 공시 실측 · 비교 장부 paper-100k-17 신설', note: '1배 현물 천장을 넘는 조합을 찾을 때까지 다섯 단계를 이어 돌렸고(수치·규칙 대외 비공개), 한국 공시 이벤트 축은 실측으로 닫았다. 새 비교 장부 paper-100k-17을 49항목 검증으로 세워 주력 장부와 나란히 기록한다.', path: 'work/투자/판읽기/24-19단계-재무결합과-금리방어.md' },
{ id: 'a285', date: '2026-12-17', cat: '웹앱', title: '🧭 판읽기 13 무인자동매매 자동업데이트 패키지 제작·집 PC 적용 완료', note: '미체결 원인(주문가와 동시호가 종가 차이)을 찾아 상향 지정가와 미체결 자동 정리 수정본을 만들고, 한 번 덮어쓰면 스스로 새 코드를 받는 패키지로 묶었다. 집 PC에서 예약 5/5·206종목 20,394봉 수집·잔고 조회까지 확인했다. (계좌번호·앱키 비공개)', path: 'work/투자/판읽기/판읽기13_무인자동매매_실측패키지-자동업데이트-2026-12-17.zip' },
{ id: 'a286', date: '2026-12-17', cat: '공모전·문서', title: '🧠 AI 데이터랩 1장 브리핑 · 비상장 6곳 상장 감시 등록 · 해외 병목 씨앗 조사', note: '데이터랩이 빨라지는 움직임을 투자·사업 두 갈래로 나눠 1장으로 정리했고, 비상장 6곳이 상장하면 알리는 감시를 매일 09:00 루틴으로 걸었다. 해외 병목 소형주 조사는 매수 판단이 아니라 검토 기록으로만 남겼다. (종목 상세 비공개)', path: 'work/notes/2026-12-17-ai-datalab-seed-bottleneck.md' },
{ id: 'a287', date: '2026-12-17', cat: '웹앱', title: '🔥 쉬운비서 하루·딜러리 쉬운표 — 「내 AI」 연결(피클 1순위) & 사용 설명서 3단계 라이브', note: '남이 쓰는 앱에 내 서버·키를 물리던 구조를 걷어내고, 쓰는 사람이 자기 AI를 붙이는 방식으로 바꿨다. 첫 화면은 ① 내 AI 비서(피클) 연결 + 초대 링크 ② 다른 AI 앱 5종 열기 ③ (선택) 내 무료 키 순서이고, 사용 설명서 팝업에 「피클을 붙이면 이렇게 편해요」 3단계를 넣어 라이브에 올렸다.', path: 'work/dealer-studio/haru/' },
{ id: 'a277', date: '2026-12-17', cat: '공모전·문서', title: '📑 생존필터 묶음 273·274 수령 — 건설·리츠·PF / 화학·소재·소비·유통', note: '팀원으로부터 미국 SEC·한국 DART·공식 통계 기반 1차 공시 실증 묶음 273(16건)·274(15건) 단일 보고서와 원자료 압축본을 수령했다.', path: 'memory/clones/b735a651-leedeoghwan6/pickle/' },
{ id: 'a276', date: '2026-12-16', cat: '웹앱', title: '🔥 쉬운비서 하루 12-16 트렌드·뉴스 라이브 반영 (ab7cb75)', note: '통합연금포털 개편·연금소득세 자동 환급·체포하겠어·지루한 생필품 트렌드 카드를 라이브에 반영했다.', path: 'work/dealer-studio/haru/' },
{ id: 'a275', date: '2026-12-16', cat: '웹앱', title: '🌙 12-16 밤 투자 보고서 · 오늘의 대화 기록 · 새벽 회고 저장', note: '12-16 밤 투자 보고서, 오늘의 대화·결정 기록(26개 주제 노트), 새벽 5시 대화 회고 상세본을 저장했다.', path: 'work/invest-daily/2026-12-16-투자보고서.md' },
{ id: 'a274', date: '2026-12-16', cat: '공모전·문서', title: '🔎 최태원 회장 인터뷰 거시 분석 & 파이 데이터랩 아마존 루머 팩트체크', note: '최태원 회장 신간 인터뷰 원문을 거시 지형과 대조해 단일 카드로 분석했고, 파이 데이터랩 아마존 참여설은 공식 발표 없는 커뮤니티 루머임을 확인했다.', path: 'work/blog/2026-12-16-네이버-딜러리세상-파이데이터랩-아마존루머-팩트체크.txt' },
{ id: 'a273', date: '2026-12-16', cat: '유튜브', title: '🎬 유튜브 《구름멍》 직접 수정(207회) & 새 영상 wzoqedYbkXk 미역국·Mukbang 적용', note: '《구름멍》 제목·설명 349자·태그 16·영·일 다국어를 스튜디오에서 직접 수정했고, 새 영상에는 미역국 교정 및 Mukbang·モッパン 키워드를 적용했다. 기존 5편 일괄 추가는 보류했다.', path: 'work/youtube-global/2026-12-16-새영상-적용완료/' },
{ id: 'a272', date: '2026-12-16', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 《실록》 게시 · 《더 드라마》 및 파이 데이터랩 네이버 원고 전달', note: '딜러리리뷰 오전 편 KBS 《실록》 게시를 확인했고, 저녁 《더 드라마》 카드 2장·원고와 네이버 딜러리세상 파이 데이터랩 팩트체크 원고를 전달했다.', path: 'work/blog/2026-12-16-딜러리리뷰-저녁-복사용.txt' },
{ id: 'a271', date: '2026-12-16', cat: '블로그·티스토리', title: '📚 12-16 티스토리 4편 공개 — 부자 /26(10부작 완결)·경제흐름 /27·한끼 /6·/7', note: '부자의첫걸음 10부작을 /26으로 완결하고 경제흐름 /27을 발행했으며, 한끼의 첫걸음은 음식 스토리 메인 + 지역 맛집 탑랭킹 3열 표로 6·7편을 공개했다.', path: 'work/blog/음식스토리-자료집-통합목록.md' },
{ id: 'a270', date: '2026-12-16', cat: '웹앱', title: '🧪 판읽기 14단계·15단계 실험 보고서 완료 (전략·수치 대외 비공개)', note: '반도체 분산·스윙·집행(14단계)과 파킹·새 레인 전수 탐색(15단계)을 완료해 1배 현물 천장과 조건을 정리했다. 세부 수치·전략은 대외 비공개.', path: 'work/투자/판읽기/20-15단계-3%돌파-2차.md' },
{ id: 'a269', date: '2026-12-16', cat: '웹앱', title: '🧭 한투 모의 자동매매 첫 무인 실행 정상(신호 0종목)·절전 해제 확인', note: '15:20:04 실행 → 205/206종목 시세 수집 → 신호 0종목 → 15:31:33 정상 종료를 로그 사진으로 확정하고 노트북 절전 해제를 완료했다.', path: 'work/투자/판읽기/_kis_auto/' },
{ id: 'a257', date: '2026-12-15', cat: '웹앱', title: '🧭 노트북 무인 자동매매 설치·206종목 저장·모의 잔고 1,000만 원 확인 완료', note: '집 노트북에서 판읽기 13단계 무인 자동매매 패키지 설치와 절전 해제를 마쳤다. 실행 중 드러난 기록 타입 변환 오류와 잔고 배열 읽기 오류 두 건을 바로 수정해, 206종목 20,394봉 저장과 모의 잔고 1,000만 원 조회까지 정상 통과를 확인했다. 미국장 주간 실행은 토요일 새벽 04:40으로 맞췄다. (계좌번호·앱키·전략 수치는 대외 비공개)', path: 'work/투자/판읽기/_kis_auto/' },
{ id: 'a258', date: '2026-12-15', cat: '웹앱', title: '📓 순수현물 가짜 장부 날짜 갱신 수정 및 12-15 정정 반영', note: '미국 지수 캐시가 12-11에서 멈춰 있던 원인을 찾아 매번 갱신·네이버 해외지수 교차확인·낡은 데이터 차단 로직을 넣고 자체 점검 68/68 통과를 확인했다. 12-15 낮 기록도 실제 미국장 기준으로 정정 반영했다.', path: 'work/투자/스나이퍼/pure1x-auction-log/' },
{ id: 'a259', date: '2026-12-15', cat: '블로그·티스토리', title: '🔧 티스토리 4곳 공통 뼈대 v2 1·2단계 정비 및 화면 확인 완료', note: '검색어를 앞 15~20자에 배치하고 첫 문단에 검색 요약을 두는 공통 뼈대 v2 규칙·검증기를 적용했다. 2단계에서는 스킨 H1·비공개 20편·제목 15편·본문 소제목 정리와 PC·모바일 화면 확인까지 마쳤다.', path: 'work/blog/티스토리-4곳-공통-뼈대-v2.md' },
{ id: 'a260', date: '2026-12-15', cat: '블로그·티스토리', title: '🍳 12-15 티스토리 발행 — 딜러리세상 105편 · 부자의첫걸음 24·25편', note: '딜러리세상 105편(CBDC·스테이블코인·파이 비교), 부자의첫걸음 24편(대장주와 테마주가 갈라지는 이유)·25편(매일 읽는 경제흐름) 세 편이 공개 발행됐다.', url: 'https://lkj7670.tistory.com/105', path: 'work/blog/' },
{ id: 'a261', date: '2026-12-15', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 — 《가족관계증명서》 101회 오전 · 《스마일 클리닉》 저녁 발행', note: '오전 11시 《가족관계증명서》 101회와 저녁 8시 《스마일 클리닉》 원고·자체 카드 2장씩을 전달해 네이버 블로그에 광고·제휴 링크 없이 순수 리뷰로 발행됐다.', url: 'https://blog.naver.com/dealerireview/224517527000', path: 'work/blog/' },
{ id: 'a262', date: '2026-12-15', cat: '유튜브', title: '📺 유튜브 새 영상 다국어 설명란·공통 기본 설명란 템플릿 작성', note: '새로 올라온 물류 점심 영상(구름멍) 8프레임 캡처를 바탕으로 다국어 설명란 복사용과 공통 기본 설명란 템플릿을 작성했다. 스튜디오 반영은 대기 중이다.', path: 'work/blog/2026-12-15-유튜브-구름멍-설명란-복사용.txt' },
{ id: 'a263', date: '2026-12-15', cat: '블로그·티스토리', title: '🟣 네이버 딜러리세상 파이네트워크(Pi DataLab) 글감 초안 작성', note: 'Pi DataLab 첫 외부 일감(Datoric 내레이션 영상)을 공식 블로그·외신과 교차 확인한 뒤 네이버 복사용 초안(6,168자)과 추천 제목 3개, 추가 글감 2종을 전달했다.', path: 'work/blog/2026-12-15-네이버-딜러리세상-파이네트워크-소식-복사용.txt' },
{ id: 'a264', date: '2026-12-15', cat: '웹앱', title: '💡 무료 AI 중계 워커 배포·쉬운비서 하루·쉬운표 사용법 팝업 로컬 완료', note: '무료 AI 중계 워커(23/23 통과)를 배포하고, 쉬운비서 하루·딜러리 쉬운표 첫 화면에 쉬운 사용법 4항목 팝업(오늘 하루 보지 않기·닫기·다시 보기)을 로컬 반영해 검증을 마쳤다. 라이브 배포는 승인 대기 중이다.', path: 'work/ai-agent/2026-12-15-무료AI-MCP-구현결과.md' },
{ id: 'a265', date: '2026-12-15', cat: '공모전·문서', title: '🔬 샌디스크(SNDK)·마이크론(MU) 1차 공시 5대 시나리오 정밀 분석', note: 'SEC 10-K/10-Q 원문 기반으로 생존필터·차입·현금흐름·키옥시아 JV·CapEx·5대 시나리오를 정밀 분석해 보고서를 작성했다. 12/17 마이크론 실적이 첫 판정선이다.', path: 'work/투자/기업분석/2026-12-15-샌디스크-SNDK-정밀분석.md' },
{ id: 'a266', date: '2026-12-15', cat: '공모전·문서', title: '🌙 12-15 밤 투자 보고서 · 오늘의 대화·결정 기록 작성', note: '판읽기 13단계 첫 모의 기록을 포함한 밤 투자 보고서(전문 파일)와 오늘의 대화·결정·취향 요약을 기록으로 남겼다. (규칙·수치는 대외 비공개)', path: 'work/invest-daily/2026-12-15-투자보고서.md' },
{ id: 'a267', date: '2026-12-15', cat: '웹앱', title: '🧓 쉬운비서 하루 — 12-15 오늘의 트렌드 갱신 배포', note: '모두의 AI 출시·근로장려금 지급 일정과 요즘 말·조용한 걷기 카드로 교체해 아침 05:30 라이브 배포를 마쳤다.', path: 'work/dealer-studio/haru/' },
{ id: 'a268', date: '2026-12-16', cat: '공모전·문서', title: '🧬 생존필터 묶음 271·272 수령 — 바이오·의료 / SW·보안·핀테크', note: '새벽에 두 묶음이 도착했다. 바이오·제약·의료기기·진단 7차(16건·원자료 151개 파일)와 소프트웨어·클라우드·사이버보안·핀테크 7차(15건·원자료 185개 파일) 보고서 열람과 무결성 검증을 마쳤다.', path: 'memory/clones/b735a651-leedeoghwan6/pickle/' },
{ id: 'a243', date: '2026-12-14', cat: '유튜브', title: '📺 유튜브 1,000회 넘은 네 편 전수 분석 — 1,000회는 번역 전에 이미 왔다', note: '1,000회가 넘는 영상 네 편(롱폼 「50대 물류알바의 차 안 도시락 점심」·6월 쇼츠·로또 34번·핫팩)을 스튜디오 화면으로 전수 확인했다. 확정 일별 조회수를 보면 롱폼은 번역을 붙이기 전인 12-12에 이미 1,000회를 넘었고, 번역 뒤에 크게 늘어난 영상은 「차안에서」 한 편뿐이었다. 늘어난 조회도 해외가 아니라 한국 홈피드(탐색 기능 85%, 검색 0)에서 나왔고 해외 시청자는 2.7~7%, 자막을 켠 비율은 3.2%였다. 그래서 다음 영상은 번역보다 썸네일·첫 15초를 먼저 손보는 쪽으로 정리했다. 확정 국가·자막 데이터는 12-16에 마감되므로 그때 다시 본다.', url: 'https://www.youtube.com/channel/UC_I4_myPuOysdBNDmAgwPFg', path: 'work/youtube-global/2026-12-14-천회-영상-분석.md' },
{ id: 'a244', date: '2026-12-14', cat: '유튜브', title: '🌍 새 영상에 영어·일본어 제목·설명과 13줄 장면 자막 — 노출까지 확인', note: '그날 11시에 올린 점심 영상에 한국어 설명을 그대로 두고 영어·일본어 제목과 설명, 13줄 장면 자막을 붙였다. 스튜디오 언어 탭과 시청자 화면을 직접 열어 영어·일본어 자막이 실제로 뜨는 것까지 확인하고 증거사진을 남겼다. 해외 유입은 다음 날부터 본다.', path: 'work/youtube-global/2026-12-14-새영상-다국어/' },
{ id: 'a245', date: '2026-12-14', cat: '웹앱', title: '💯 100배주 씨앗 19종목 — 나만 여는 비공개 미니앱으로 분리', note: '공개 앱에는 잠금 안내만 남아 있던 100배주 씨앗 19종목을 광준 님만 여는 비공개 미니앱으로 새로 만들었다. 맨 위에 총 평가금액·원금·손익과 함께 ×1에서 ×100까지 가는 성장 게이지를 두고, 국내·미국·수익중·하락중으로 걸러 보며 종목을 누르면 선정 이유·재무·주의가 펼쳐진다. 국내 13종목은 실시간, 미국 6종목은 주말이라 직전 종가였고 시세는 19/19 들어왔다. 휴대폰·넓은 화면 네 조합에서 가로 넘침과 오류가 없는 것까지 확인했다. 종목·수량·수익률은 대외 비공개다.', path: 'work/mini-apps/seed-100x/' },
{ id: 'a246', date: '2026-12-14', cat: '공모전·문서', title: '🔎 100배주 씨앗에서 하나만 고르면 — 근거와 약점을 함께', note: '19종목을 놓고 하나만 고르면 무엇인지 물으셔서, 병목이 실제로 확인되고 매출·영업이익률·순현금이 같이 받쳐 주는 종목을 1순위로, 그다음 순위 하나를 함께 골랐다. 1순위는 특정 고객 쏠림과 희석이라는 약점도 같이 적어 좋은 점만 보이지 않게 했다. 종목 이름과 수치는 대외 비공개다.', path: 'work/seed-100x-test/' },
{ id: 'a247', date: '2026-12-14', cat: '블로그·티스토리', title: '🧠 파이·액시스·아이리스 네이버 글 — 검색 키워드 보강본으로 발행', note: '네 비서가 모아 온 파이·액시스·오픈마인드 소식을 한 장으로 엮어, 오픈마인드의 신경세포 로봇 「아이리스」를 앞세우고 파이·액시스는 뒤에 붙인 원고를 만들었다. 과장과 확인되지 않은 항목은 미확인으로 갈라 적었다. 처음 제목에 검색 키워드가 빠졌다는 지적을 받아 오픈마인드·파이네트워크·액시스로보틱스를 제목과 소제목에 넣고 해시태그 10개를 더한 수정본을 다시 드렸고, 그날 21:27 네이버 블로그에 발행됐다.', url: 'https://blog.naver.com/lkj7670/224516161568', path: 'work/blog/2026-12-14-파이-엑시스-아이리스-초안.md' },
{ id: 'a248', date: '2026-12-14', cat: '블로그·티스토리', title: '🎓 지방 국립대 30개교 등록금 전액 장학금 — 원고와 카드 2장', note: '2027학년도 지방 국립대 30개교 전액 장학금을 한국장학재단·교육부 1차 자료로 확인해, 명단과 1월 7일까지 해야 할 네 가지를 담은 원고와 카드 2장을 만들었다. 네이버 자동완성에서 실제로 잡히는 검색어를 제목과 소제목에 넣었고 링크 일곱 개가 모두 열리는 것을 확인했다. 발행은 광준 님이 폰에서 직접 한다.', path: 'work/blog/2026-12-14-네이버-지방국립대-전액장학금-복사용.txt' },
{ id: 'a249', date: '2026-12-14', cat: '블로그·티스토리', title: '🤖 「모두의 AI」 사전 총정리 — 12월 15일 오전 10시 개시 전에 미리', note: '과기정통부 보도자료와 공식 누리집, 신뢰 매체 보도 10건을 대조해 12-15 10시에 문을 여는 전 국민 무료 AI 「모두의 AI」의 사용법을 미리 정리했다. 전화·문자·카카오톡·TV로도 부를 수 있다는 점과 무료 범위, 나중에 유료가 될 수 있는 부분을 구분해 적었고 근거 링크는 모두 접속을 확인했다. 열리면 실제 화면을 보고 실사용 후기 2편을 이어 쓰기로 했다.', path: 'work/blog/2026-12-14-모두의AI-사전총정리-복사용.txt' },
{ id: 'a250', date: '2026-12-14', cat: '블로그·티스토리', title: '🍳 12-14 티스토리 여덟 편 공개 — 건강 10·11, 한끼 4·5, 딜러리세상 103·104, 부자 22·23', note: '아침 한 번 QR로 준비한 여덟 편이 예약 시각에 모두 공개됐다. 건강의첫걸음 10편(당뇨 있는 사람의 간식·외식)과 11편(혈압 재는 법), 한끼의첫걸음 4편(제육볶음)과 5편(마파두부), 딜러리세상 103편(파이 지갑은 은행이 아닙니다)과 104편(앱 안 결제 세 단계), 부자의첫걸음 22편(자동매매가 실전에서 무너지는 이유)과 23편(경제흐름). 각 블로그 공개 목록에서 실제 게시 시각까지 확인했다.', url: 'https://healthfirststep.tistory.com/11', path: 'work/blog/' },
{ id: 'a251', date: '2026-12-14', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 — 《크래시2: 분노의 도로》 9회 오전, 《우리들의 발라드 2》 파이널 저녁', note: '오전 11시에는 《크래시2: 분노의 도로》 9회를 「사과가 늦어서 더 오래 남는다」는 각도로, 저녁 8시에는 《우리들의 발라드 2》 최종회를 파이널 무대 중심으로 정리해 원고와 카드 2장씩을 전달했다. 광고·제휴 링크 없이 순수 리뷰로만 두고, 발행은 광준 님이 직접 한다.', path: 'work/blog/' },
{ id: 'a252', date: '2026-12-14', cat: '웹앱', title: '📈 한국투자 모의투자 API 연결 — 토큰 발급과 모의 잔고 확인', note: '집 PC에서 보안 프로그램 설치와 계좌 인증을 거쳐 모의투자용 앱키·앱시크릿을 발급받아 금고에 넣었다. 작업 서버에서는 모의 포트가 막혀 있어 집 PC에서 직접 명령을 실행하는 방식으로 돌려, 토큰 발급과 모의 잔고 1,000만 원 조회까지 확인했다. 실제 주문은 아직 0건이고 1주 매수·매도 리허설은 다음 장에서 한다. (계좌번호·앱키·앱시크릿은 적지 않는다)', path: 'work/투자/판읽기/_kis_setup/' },
{ id: 'a253', date: '2026-12-14', cat: '웹앱', title: '🧭 판읽기 13단계 윈도우 실행기 — 파이썬 없이 더블클릭으로', note: '파이썬을 모르신다고 하셔서 설치 없이 더블클릭으로 도는 윈도우 실행 파일 세트를 만들었다. 잔고 조회부터 1주 매매 리허설까지 단계별 메뉴로 묶고 사용설명서를 붙였으며 규격 대조 104항목을 검증했다. 다만 작업 서버에서는 윈도우 실제 실행을 확인할 수 없어, 집 PC에서 잔고 조회부터 직접 확인하는 것이 남았다. 실제 돈이 오가는 주문은 확인 뒤 별도 승인으로 둔다.', path: 'work/투자/판읽기/_kis_win/' },
{ id: 'a254', date: '2026-12-14', cat: '공모전·문서', title: '🌙 12-14 밤 투자 보고서 — 국내 종가를 정규 종가로 통일', note: '위험등급은 주황(25점)을 유지했지만, 등급을 내리는 조건 가운데 외국인 순매도 진정이 7거래일째 매도로 깨져 내리지 못했다. 코스피가 오른 날 삼성전자·SK하이닉스는 빠진, 주도주 없는 반등이었다. 그동안 쓰던 국내 종가가 조정 계열 값이라 정규 종가와 0.3~2% 달랐던 것을 이날부터 네이버 일봉 정규 종가로 통일하고 관련 수치를 바로잡았다. (규칙·수치는 대외 비공개)', path: 'work/invest-daily/2026-12-14-투자보고서.md' },
{ id: 'a255', date: '2026-12-14', cat: '공모전·문서', title: '📊 1주일 투자정보 종합·통찰 — 8일 자료를 한 장으로', note: '12-07부터 12-14까지 모은 30년 실측·병목 자료·백테스트·우승자 매매법·위기 전조 다섯 갈래를 같은 축에 놓고, 두 갈래 이상이 같은 방향을 가리킬 때만 교집합으로 셌다. 이번 주 결론은 무엇을 사느냐보다 얼마에·언제 사느냐였고, 이미 오른 것을 사는 규칙은 전부 탈락했다. 확인하지 못한 값과 계산값을 구분해 표시했다. (규칙·수치는 대외 비공개)', path: 'work/reports/1주일-투자정보-종합통찰-2026-12-14.md' },
{ id: 'a256', date: '2026-12-15', cat: '공모전·문서', title: '🧬 생존필터 묶음 269·270 — 반도체·AI인프라, 운송·해운·물류', note: '새벽에 두 묶음이 도착했다. 하나는 반도체·AI 인프라·통신장비·클라우드·데이터센터 18건, 다른 하나는 운송·해운·항공·물류·인프라 12건으로, 미국·국내 공시와 산업 통계 원문만 썼다. 수주잔고는 현금이 아니라는 원칙과 다섯 가지 생존 기준으로 거른 결과만 받았고, 판단은 원문을 보고 따로 한다.', path: 'work/leegwangjun/raw/' },
{ id: 'a232', date: '2026-12-13', cat: '웹앱', title: '🧮 딜러리 급여 앱 2종 완전판 — 계산 엔진 하나로 통일하고 라이브 배포', note: '직원용 일급계산기와 관리자용 입금대장을 같은 계산 엔진으로 묶어, 프리랜서 계산이 두 앱에서 다르게 나오던 불일치를 없앴다. 기록은 3년·5년 상자를 나눠 보관하고, 대타는 1탭 승인, 잠금번호는 처음 쓸 때 바꾸게 했으며, 숨은 0원 표시 0건까지 확인해 헤드리스 검수 27항목을 모두 통과한 뒤 라이브에 올렸다. 백업 파일 암호화와 실기기 확인은 다음 과제로 남겼다. (관리자용 잠금번호·내부 주소는 적지 않는다)', url: 'https://lkj7670.github.io/Dealer-studio/daily-pay.html', path: 'work/daily-pay/' },
{ id: 'a233', date: '2026-12-13', cat: '유튜브', title: '🌍 유튜브 인기 4편에 영어·일본어 제목·설명·자막 — 해외 노출 첫 단추', note: '차 안 도시락·빗소리 시리즈 네 편에 한국어 설명을 그대로 두고 영어·일본어 제목과 설명, 장면 자막을 붙였다. ASMR 분위기를 살리려 자동 더빙은 켜지 않았고, 시청자 화면을 영어·일본어로 바꿔 자막이 실제로 뜨는 것까지 확인했다. 개인정보·AI 언급·외부 링크는 한 줄도 넣지 않았다.', url: 'https://www.youtube.com/channel/UC_I4_myPuOysdBNDmAgwPFg', path: 'work/youtube-global/2026-12-13-4편-다국어/' },
{ id: 'a234', date: '2026-12-13', cat: '블로그·티스토리', title: '📊 딜러리세상 주간 성과분석 2주차 — 이번 주 8편, 숫자는 절반만 잡혔다', note: '이번 주 티스토리 4편·네이버 4편을 발행했고 97~102번 글의 검색 색인은 확인됐다. 다만 두 채널 관리자 통계 로그인이 막혀 방문자·조회수는 재지 못했고, 대신 공개 카운터와 댓글 수만 적었다. 조회수를 못 쟀으니 주제를 바꿔서 줄었다고 단정하지 않았고, 다음 주에 생활정보를 한 편 섞는 지침을 붙여 성과표 앱을 갱신했다.', path: 'work/analytics/weekly-insights.md' },
{ id: 'a235', date: '2026-12-13', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 《대리수능》 저녁 편 — 원고와 카드 2장', note: 'tvN 첫 방송에 맞춰 추천서 한 장으로 얽힌 두 아이와 그 뒤 어른들을 다룬 드라마 리뷰를 제목 후보 3개와 카드 2장으로 준비했다. 광고·제휴·꼬리말은 넣지 않는 기존 원칙 그대로다.', path: 'work/blog/2026-12-13-딜러리리뷰-저녁-복사용.txt' },
{ id: 'a236', date: '2026-12-13', cat: '블로그·티스토리', title: '🍳 12-13 발행 — 건강 9편·부자 7편·경제흐름', note: '건강의첫걸음 9편(근육이 혈당을 먹는다), 부자의첫걸음 7편(자금관리·손익비·복리), 매일 읽는 경제흐름까지 세 편이 공개 발행됐다. 비로그인 접속과 링크·이미지까지 확인했고, 치료·완치 표현과 확인되지 않은 수치는 쓰지 않았다.', url: 'https://healthfirststep.tistory.com/9', path: 'work/blog/' },
{ id: 'a237', date: '2026-12-13', cat: '블로그·티스토리', title: '🗓️ 티스토리 세 블로그, 아침 6시 30분 한 번 QR로 하루 2편 — 루틴 개정', note: '글마다 따로 QR을 찍어야 했던 번거로움 때문에 딜러리세상·건강·한끼 준비 시각을 아침 6시 30분으로 모으고, 하루 2편을 한꺼번에 예약하는 방식으로 바꿨다. 기존 08:00·20:00·19:00 발행 시각은 그대로 두고 준비만 한 번에 끝낸다.', path: 'scheduled-actions/' },
{ id: 'a238', date: '2026-12-13', cat: '공모전·문서', title: '🌙 밤 투자 보고서 — 판읽기 13단계 최종안 확정, 하루 12건 검증 마감', note: '13단계는 현금을 잠시 지수에 맡기는 규칙을 붙여 월중앙을 끌어올리는 쪽으로 최종안을 정했다. 같은 날 706종목 5분봉·상한가 3일 이내 축·장중 급등 추격까지 12건을 돌려, 오늘 값이 미리 섞인 자리 세 곳을 찾아 세 건을 탈락시켰다. 위험등급은 주황을 유지하되 점수는 내려왔다. (규칙·수치는 대외 비공개)', path: 'work/invest-daily/2026-12-13-투자보고서.md' },
{ id: 'a239', date: '2026-12-14', cat: '공모전·문서', title: '🧬 생존필터 묶음 267·268 — 에너지·전력망 소재, 금융·리츠·결제', note: '새벽에 두 묶음이 도착했다. 무차입·양의 영업현금흐름·희석 없음·감사 적정·관리종목 아님 다섯 기준으로 거른 결과만 받았고, 실제 판단은 원문 공시를 보고 따로 한다.', path: 'work/investment-research/' },
{ id: 'a240', date: '2026-12-13', cat: '마켓', title: '🛍️ 핫템 플레이스 5관 개편 — 원격 로그인이 막혀 폰 적용용으로 전환', note: '관 밖에 방치된 상품과 연령대 축이 겹치는 문제를 정리해 관 이름 다섯 개와 안전한 소개문, 상품 배치표를 만들었다. 네이버가 원격 브라우저 로그인을 막아 한 번에 적용하지 못했고, 폰에서 직접 붙일 수 있는 적용 가이드와 배치표로 넘겼다. 기존 관 이름만 바꿔 블로그 링크가 깨지지 않게 했다.', url: 'https://cshop.naver.com/dealerisesang', path: 'work/cshop-overhaul/' },
{ id: 'a241', date: '2026-12-13', cat: '웹앱', title: '💯 모의투자앱 100배주 씨앗 — 종목과 선정 이유는 화면에서 감췄다', note: '씨앗 19종목과 선정 이유를 앱 화면에서 감추고 안내 문구만 남겼다. 다만 앞선 커밋 이력에는 아직 남아 있어, 그 기록을 손댈지는 따로 정한다.', url: 'https://lkj7670.github.io/Dealer-studio/invest-sim.html', path: 'work/rabbithole-research/' },
{ id: 'a242', date: '2026-12-13', cat: '블로그·티스토리', title: '🧵 스레드 시작 — 프로필 소개문과 첫 글·자기 답글 문구', note: '메타의 텍스트 채널을 물어보셔서 인기 영상 자막을 끝까지 읽고 실제로 쓸 만한 구조만 골라 알려 드렸고, 바로 가입한 뒤 딜러리세상 소개문과 그날 발행한 건강 글을 잇는 첫 글·첫 답글 문구를 만들었다. 영상에서도 유입·매출 수치는 확인되지 않아 그대로 옮기지 않았다.', path: 'work/threads-analysis/' },
{ id: 'a213', date: '2026-12-13', cat: '마켓', title: '🛍️ 「핫템 플레이스」 매출 구조 개편 — 비서 다섯 갈래 진단 도착', note: '장사가 잘 되게 구조를 바꾸라는 지시로 개인 크리에이터샵 회의를 열어, 잘 팔리는 샵 벤치마킹·관 개편안·상품군과 시즌 큐레이션·블로그와 유튜브 유입 동선·현행 페이지 병목을 다섯 비서에게 나눠 맡겼다. 새벽 4시에 보고서 5건이 모두 도착해 공개 관 수와 연령대 축 불일치, 미분류 상품, 커버 이미지, 깨진 링크, 표시광고법 문구까지 지적이 모였다. 아침에 1장 기획안으로 묶어 승인받은 뒤에 손댄다.', url: 'https://cshop.naver.com/dealerisesang', path: 'work/creator-shop/' },
{ id: 'a214', date: '2026-12-12', cat: '웹앱', title: '💯 100배주 씨앗 3차 발굴 5종목 — 모의투자앱 19종목으로', note: '토요일 10시 정기 발굴 첫 실행으로 국내 2·해외 3 다섯 종목을 골라 100배주 씨앗 탭에 넣었다. 14종목에서 19종목이 됐고, 종목당 예산·6대 산업·C10과의 칸 분리 원칙은 그대로 지켰다. 외부 교차검증이 짚어 온 발굴 보고서 오타·착오 3건도 바로 고쳤다.', url: 'https://lkj7670.github.io/Dealer-studio/invest-sim.html', path: 'work/seed-investing/' },
{ id: 'a215', date: '2026-12-12', cat: '공모전·문서', title: '🧪 외부 비서 성과표 3건 교차검증 — 미래정보가 섞인 자리 걸러내기', note: '비서들이 보내 온 성과표를 우리 5분봉·일봉으로 다시 돌려, 30분을 30봉으로 읽은 창 길이 오류와 최근 20일 변동성을 잴 때 당일 종가를 섞는 실수를 찾아냈다. 좋아 보이던 후보는 모의계좌에 넣지 않고 보류했고, 앞으로 모든 실험에 오늘 값이 미리 섞였는지 점검하는 절차를 기본으로 걸었다. (규칙·수치는 대외 비공개)', path: 'work/투자/스나이퍼/' },
{ id: 'a216', date: '2026-12-12', cat: '공모전·문서', title: '🎯 상한가만 따라가기 v1 — 보조 모의계좌로 세팅', note: '상한가 다음 날 시가가 눌려 출발할 때만 사서 당일 15:20에 정리하는 규칙으로 10만 원 모의계좌를 열고, 평일 09:05·15:35 확인 루틴을 등록했다. 12년 자료를 다시 보니 월복리 목표와 결이 달라, 정지할지 유지할지는 광준 님 판단으로 남겨 두었다. (규칙·수치는 대외 비공개)', path: 'work/투자/상한가-다음날/' },
{ id: 'a217', date: '2026-12-12', cat: '웹앱', title: '📓 순수현물 동시호가 가짜 장부 — 12/14부터 평일 기록', note: '레버리지·코인 없이 1배 현물만으로 09:00·15:30 동시호가에 사고파는 가짜 장부를 만들어, 12/14(월)부터 평일마다 09:10·15:40에 한 줄씩 쌓는다. 60일 뒤 판정하고 비교 줄도 함께 남기도록 점검을 마쳤다. 돈이 오가지 않고 증권사 로그인·실제 주문은 하지 않는다.', path: 'work/투자/스나이퍼/pure1x-auction-log/' },
{ id: 'a218', date: '2026-12-12', cat: '공모전·문서', title: '🧭 판읽기 13단계 — 월중앙 대신 낙폭 방어로 방향', note: '비서 넷과 갈래를 나눠 전수 격자를 다시 돌린 결과, 월중앙을 더 올리는 자리는 없었고 대신 현금을 지수로 채우는 조건과 반도체 변동성 규칙으로 낙폭을 낮추는 쪽이 살아남았다. 종가 동시호가를 지키는 대안 비교도 함께 정리했고, 최종안 선택은 새벽 회의 뒤로 남겼다. (규칙·수치는 대외 비공개)', path: 'work/투자/판읽기/' },
{ id: 'a219', date: '2026-12-12', cat: '웹앱', title: '📈 판읽기 13단계 새 장부 paper-100k-13 세팅', note: '13단계 규칙을 10만 원 새 연습 장부로 따로 세팅해 12-14부터 평일마다 기록하도록 붙였고, 밤 투자 보고서 루틴에 13번 항목(장부 갱신·한국어 출처 요약)을 반영했다. 실제 주문은 없고 공개 시세만 쓴다.', path: 'work/투자/판읽기/paper-100k-13/' },
{ id: 'a220', date: '2026-12-12', cat: '공모전·문서', title: '📈 한국투자 상시 모의투자 참가 신청 완료', note: '국내·해외 1,000만 원 상시 모의투자 대회 참가 신청을 마쳤다(2027-03-12까지). 오픈 API 신청은 주말 서버 점검으로 막혀 다음 날 다시 하기로 했고, 실계좌는 잔액을 두지 않기로 정리했다. (계좌번호·앱키는 적지 않는다)', path: 'work/투자/' },
{ id: 'a221', date: '2026-12-12', cat: '블로그·티스토리', title: '🟣 딜러리세상 「파이는 화폐다」 2편 — 가격과 가치의 척도', note: '시세·소문을 빼고 화폐의 쓰임새만 다루는 연재 두 번째 편을 08:00에 발행했다. QR 없이 기존 세션으로 올렸고, 비로그인 접속과 금지어 0건을 확인했다.', url: 'https://lkj7670.tistory.com/101', path: 'work/blog/' },
{ id: 'a222', date: '2026-12-12', cat: '블로그·티스토리', title: '🟣 딜러리세상 — 파이 데이터랩과 AXIS 로보틱스, 로봇·AI 데이터로 이어지는 그림', note: '파이 데이터랩 베타와 AXIS 로보틱스 소식을 한 편으로 묶어 소제목 6개·표 1개·링크 8개로 정리해 13:22에 발행했다. 본문 해시까지 대조했고 태그는 9개다.', url: 'https://lkj7670.tistory.com/102', path: 'work/blog/' },
{ id: 'a223', date: '2026-12-12', cat: '블로그·티스토리', title: '📚 부자의첫걸음 6편 — 경제원리 10부작 여섯 번째', note: '경제원리 10부작 여섯 번째 편을 07:00에 공개 발행했다. 매거진 형식(3줄 요약·질문형 소제목·핵심 숫자 차트 1장)을 그대로 지켰고 꼬리말 링크도 달았다.', url: 'https://richfirststep.tistory.com/18', path: 'work/blog/' },
{ id: 'a224', date: '2026-12-12', cat: '블로그·티스토리', title: '📰 부자의첫걸음 「매일 읽는 경제흐름」 12/12 편', note: '그날의 경제 흐름을 초보자 눈높이로 풀어 08:50에 비공개 저장하고 09:06에 공개 발행했다. 비로그인 200과 금지어 0건을 확인했다.', url: 'https://richfirststep.tistory.com/19', path: 'work/blog/' },
{ id: 'a225', date: '2026-12-12', cat: '블로그·티스토리', title: '🍽️ 한끼의 첫걸음 — 매일 2편 체계 신설, 2편·3편 발행', note: '반응이 없던 이유가 정기 루틴이 없어서임을 확인하고, 매일 10:30 집밥(15분 레시피·주간 장보기 식단표)과 17:30 세계음식(집에서 해먹는 세계 가정식)으로 하루 2편 루틴을 새로 등록했다. 유튜브 촬영 시간(11:30~12:30)은 피했고, 2편(집밥)과 3편(감바스 알 아히요)을 공개 발행해 비로그인 검증까지 마쳤다.', url: 'https://firstmeal.tistory.com/3', path: 'work/blog/' },
{ id: 'a226', date: '2026-12-12', cat: '블로그·티스토리', title: '🌿 건강의첫걸음 8편 — 19:00 공개 발행, 빈 커버도 바로잡기', note: '19:00에 8편을 공개 발행했다. 발행 직후 상단 커버 배경이 비어 있던 것을 재저장으로 고쳐, 본문 바이트·링크 14개·금지어 0건을 다시 확인했다.', url: 'https://healthfirststep.tistory.com/8', path: 'work/blog/' },
{ id: 'a227', date: '2026-12-12', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 — 《사랑이 온다》 38회 오전, 《경주기행》 저녁 원고·카드 2장', note: '오전 11:00 회차로 KBS2 《사랑이 온다》 38회 카드 2장·원고·추천 제목 3개를 전달했고, 저녁 20:00에는 넷플릭스 영화 《경주기행》 원고와 카드 2장을 만들어 전달했다. 발행은 광준 님이 직접 하고, 광고·제휴 링크 없는 순수 리뷰로만 둔다.', path: 'work/blog/' },
{ id: 'a228', date: '2026-12-12', cat: '블로그·티스토리', title: '📝 티스토리 발행 방식을 아침 QR 한 번 묶음 예약으로', note: 'QR이 5분 만에 만료돼 발행이 두 번 멈춘 뒤, 아침 6:30~7:00 사이에 하루치를 한 번에 예약 발행하는 방식으로 정리했다. 미국장 마감 뒤에 써야 하는 경제흐름 편만 예외로 한 번 더 띄운다.', path: 'work/blog/' },
{ id: 'a229', date: '2026-12-12', cat: '웹앱', title: '🧓 쉬운비서 하루 — 오늘의 트렌드 카드 갱신', note: '어제 뉴스·유행어를 갈아 끼워 온누리상품권 할인, 독감 입원 환자, 곶감 시즌, 백화점 인기 상품 같은 카드로 바꿔 배포했다. 매일 05:30 루틴은 그대로다.', path: 'work/senior-app/' },
{ id: 'a230', date: '2026-12-12', cat: '공모전·문서', title: '🎨 미리캔버스 디자인허브 — AI 부업 영상 분석 뒤 비서팀 조사 착수', note: '32분짜리 부업 영상을 자막까지 읽어 크레딧 0원·공기계 도배 같은 과장을 걷어내고, 재고·비용 없이 요소를 등록해 로열티를 받는 미리캔버스 디자인허브만 남겼다. 생성형 AI 표시 필수·투명 PNG 규격·정산 명의(개인 vs 법인)를 확인해 1장 기획안을 올렸고, 다섯 비서에게 조사를 나눠 맡겼다.', path: 'work/' },
{ id: 'a231', date: '2026-12-12', cat: '공모전·문서', title: '🌙 밤사이·ETF·미국장 1,000여 조건 전수 탐색 — 살아남은 네 개만 실측', note: '밤사이·국내 ETF·미국장 세 축에서 1,000여 조건을 돌려, 비용을 떼고도 안정적으로 남는 자리는 네 개뿐임을 정리했다. 매일 회전하는 규칙은 한 달에 스물두 번 비용을 낸다는 점이 이번 탐색의 핵심 교훈이었다. (규칙·수치는 대외 비공개)', path: 'work/투자/스나이퍼/' },
{ id: 'a199', date: '2026-12-11', cat: '블로그·티스토리', title: '🌿 건강의첫걸음 5편 — 술·담배를 줄이면 실제로 달라지는 것', note: '4편에서 예고한 주제 그대로 술과 담배를 줄였을 때 몸에 생기는 변화를 공단·학술 자료로 정리해 06:00에 공개 발행했다. 치료·완치 표현 없이 생활 관리 톤으로 썼고, 비로그인 접속과 이미지·링크 13개를 확인했다.', url: 'https://healthfirststep.tistory.com/5', path: 'work/blog/' },
{ id: 'a200', date: '2026-12-11', cat: '블로그·티스토리', title: '📚 부자의첫걸음 5편 — 시장 국면 구분과 차트 기본 원리', note: '경제원리 10부작 다섯 번째로 시장이 오르는 국면과 내리는 국면을 어떻게 나누고, 차트를 처음 볼 때 무엇부터 보는지를 표와 차트로 정리해 07:00에 발행했다. 출처가 확인되지 않은 문장 한 줄은 발행 직후 지우고 다시 검증했다.', url: 'https://richfirststep.tistory.com/16', path: 'work/blog/' },
{ id: 'a201', date: '2026-12-11', cat: '블로그·티스토리', title: '📰 부자의첫걸음 「매일 읽는 경제흐름」 — 물가는 예상대로인데 공포지수가 오른 이유', note: '그날 발표된 물가 지표와 하루 만에 크게 움직인 공포지수를 한 장에 묶어 초보자 눈높이로 풀었다. 차트 1장·표 2개·출처 8건을 달았고 09:05에 공개 발행했다.', url: 'https://richfirststep.tistory.com/17', path: 'work/blog/' },
{ id: 'a202', date: '2026-12-11', cat: '블로그·티스토리', title: '🌿 건강의첫걸음 6편 — 공복혈당·식후혈당·당화혈색소, 세 숫자를 같이 읽는 법', note: '2부 당뇨의 첫 편. 세 혈당 숫자가 각각 무엇을 말하는지, 정상인데 하나만 높을 때 무엇부터 바꿔야 하는지를 키워드 조사 뒤 공단·학술 근거로 정리해 19:00에 공개 발행했다.', url: 'https://healthfirststep.tistory.com/6', path: 'work/blog/' },
{ id: 'a203', date: '2026-12-11', cat: '웹앱', title: '⚡ 스나이퍼·🧩 3번 합본 모의판 — A/B 두 장부와 🇺🇸 미국장 탭', note: '한국장 기록마다 그날의 위험 신호를 라벨로 함께 저장하고, 위험한 날 쉬어 가는 장부와 그냥 하는 장부를 나란히 비교하는 A/B 탭을 넣었다. 미국장용 스나이퍼와 7:3 합본은 한국장과 폴더·장부를 완전히 분리해 새로 만들고, 두 미니앱에서 🇺🇸 미국장 탭으로 전환해 볼 수 있게 했다. 실제 주문 코드는 0줄이고 규칙·수치는 대외 비공개다.', path: 'work/investment-research/' },
{ id: 'a204', date: '2026-12-11', cat: '공모전·문서', title: '🧭 「판읽기」 1~12단계 — 뉴스·수급으로 시장 바닥을 읽는 규칙 찾기', note: '2015~2026년 뉴스 지도와 시장 반응을 대조하는 것에서 시작해, 위기 신호의 강도에 따라 비중을 조절하는 규칙까지 하루에 12단계를 밀어붙였다. 단계마다 결과 파일을 남기고 단정하지 않고 다음 단계로 계속 파고들었다. (규칙·수치는 대외 비공개)', path: 'work/투자/판읽기/' },
{ id: 'a205', date: '2026-12-11', cat: '공모전·문서', title: '📡 「아침경보」 — 개장 전 예측 통계 검증과 매일 08:50 실측 기록', note: '개장 전에 그날의 위험·상승 가능성을 미리 재는 통계를 2015년부터 검증해 1단계 보고서로 정리했고, 그 결과를 매일 개장 전후 실제 움직임과 대조해 쌓는 루틴(08:50)을 새로 등록했다. 예측이 맞았는지 매일 장부에 남긴다.', path: 'work/투자/아침경보/' },
{ id: 'a206', date: '2026-12-11', cat: '공모전·문서', title: '🧭 판읽기 비서 조사 3건 — 손절 규칙·개인 심리 지표·거시 타임라인', note: '정선·배하나·이덕환 님 비서에게 나눠 맡긴 고수 손절 규칙, 개인 투자심리 지표 원자료, 2015년 이후 거시 타임라인과 시장 반응 조사본을 받아 판읽기 단계별 검증에 넣었다. 상대가 정리한 자료라 수치·원문은 교차 확인해 쓴다.', path: 'work/투자/판읽기/' },
{ id: 'a207', date: '2026-12-11', cat: '웹앱', title: '📈 판읽기 모의계좌 — 10만 원으로 매일 한 번 굴려 보기', note: '12단계에서 고른 규칙을 실제 돈 없이 10만 원 가상 계좌로 굴려 기록하는 연습 계좌를 열었다. 실제 주문은 없고 공개 시세만 쓰며, 매일 한 번 기록을 남기는 형식을 갖췄다.', path: 'work/투자/판읽기/paper-100k/' },
{ id: 'a208', date: '2026-12-11', cat: '공모전·문서', title: '🤝 「합작머니」 신설 — 세 비서가 약관·정산·법령까지 팩트체크', note: '따로 돈이 되는 일을 하나씩 검증해 붙이는 새 프로젝트. 본 사례를 그대로 베끼지 않고 정선·배하나·이덕환 님 비서가 채널별 약관·정산 구조·수수료·법령을 확인한 팩트체크와 1차 통합안을 만들었다. 실행은 창구 하나씩 승인받아 진행한다.', path: 'work/합작머니/' },
{ id: 'a209', date: '2026-12-11', cat: '유튜브', title: '📺 유튜브 점심 영상 — 화면 돌아간 것 바로잡고 직접 다시 올리기로', note: '점심에 올린 「오늘 점심 김치볶음밥」 영상이 화면이 돌아가 올라간 것을 확인해 유튜브 스튜디오에서 바로잡는 방법을 안내했고, 광준 님이 직접 다시 올리기로 정했다. 기존 영상 정리는 재업로드 뒤에 손보기로 했다.', path: 'work/youtube-check/' },
{ id: 'a210', date: '2026-12-11', cat: '공모전·문서', title: '🔎 유튜브 「앱 종말」 영상 정밀 분석 — 자사 홍보와 과장 수치 걸러내기', note: '화제가 된 영상을 자막 원문까지 받아 대조해, 영상이 자사 제품 광고 성격이라는 점과 확인되지 않는 수치 4종, 한국 미지원·플랫폼 차단 같은 반증을 정리했다. 요약이 아니라 원문·근거·반증을 붙여 보고서로 남겼다.', path: 'work/분석/' },
{ id: 'a211', date: '2026-12-11', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 2편 — 《천천히 강렬하게》 1~8화 · 《굿파트너2》 7회', note: '오전·저녁 두 편 원고와 자체 카드 이미지를 준비했다. 줄거리 나열이 아니라 보기 전에 알아 두면 좋은 것 중심으로 쓰고, 광고·제휴 링크 없이 순수 리뷰로만 올린다.', path: 'work/blog/' },
{ id: 'a212', date: '2026-12-11', cat: '공모전·문서', title: '🎯 스나이퍼 조건 완화·오전 움직임 전수 백테스트', note: '좁은 조건에 묶여 아무것도 못 잡는 문제를 풀려고, 오전 장에서 실제로 오르는 움직임을 5분봉으로 전수 조사하고 같은 검증을 세 비서에게도 나눠 돌렸다. 조건을 넓히면 성적이 어떻게 달라지는지를 조합별로 비교했다. (규칙·수치는 대외 비공개)', path: 'work/투자/스나이퍼/' },
{ id: 'a179', date: '2026-12-10', cat: '웹앱', title: '🐇 「딜러리 모의투자앱」 — 이름 변경·💯 100배주 씨앗 탭 신설', note: '12-10에 앱 이름을 「딜러리 연습장」에서 「딜러리 모의투자앱」으로 바꾸고, 기존 연습 계좌·씨앗과 자금·저장소를 분리한 💯 100배주 씨앗 탭을 넣었다. 종목은 앱에서 직접 추가·빼기 하고, 미국 종목은 달러 가격과 원화 평가액을 함께 보여 준다. 덕환 님 몫으로는 주소에 ?mode=view를 붙인 보기 전용 화면을 따로 두어 주문·수정·삭제를 잠갔다.', url: 'https://lkj7670.github.io/Dealer-studio/invest-sim.html', path: 'work/investment-research/' },
{ id: 'a180', date: '2026-12-10', cat: '웹앱', title: '📈 10만 원 실전 모의계좌 — 실제 주문 없이 매일 시세로 굴리는 미니앱', note: '실험에서 살아남은 규칙 하나를 골라 10만 원 가상 계좌로 12-10 미국장 마감 기준 출발시켰다. 매일 아침 6시 30분 미국장 마감 때 자동 갱신되고 매주 금요일 종가에 한 번 갈아탄다. 실제 주문은 없고 공개 시세만 쓰며 수수료도 계산에 넣었다. (규칙·수치는 대외 비공개)', path: 'work/investment-contest/c10-paper-100k/' },
{ id: 'a181', date: '2026-12-10', cat: '웹앱', title: '⚡ 스나이퍼 모의판 — 장 초반 단타를 세 줄로 나눠 기록', note: '장 초반 30분 단타 후보를 모의로 굴려 보는 미니앱. 본 규칙과 참고 레인, 12-10에 더한 비교 레인까지 나란히 두고 신호·체결·성적을 남긴다. 국내장 전용으로 운영하고, 판단은 최소 20거래일 뒤에 한다.', path: 'work/investment-research/개장30분-스나이퍼-모의판-설계-2026-12-10.md' },
{ id: 'a182', date: '2026-12-10', cat: '웹앱', title: '🧩 3번 합본 모의계좌 — 수익을 잠그는 방식의 세 번째 연습 계좌', note: '꾸준히 버는 본진과 장 초반 단타 별동대를 한 앱에서 함께 굴린다. 매주 금요일 별동대에서 난 초과분만 본진으로 옮겨 잠그는 구조로, 12-10에 만들고 첫 정산을 12-11로 잡았다. 세 연습 계좌 모두 각 10만 원으로 나란히 돌린다.', path: 'work/invest-daily/2026-12-10-투자보고서.md' },
{ id: 'a183', date: '2026-12-10', cat: '블로그·티스토리', title: '🌿 건강의첫걸음 3·4편 — 나트륨 사진 점검 · 걷기 주 150분', note: '3편 「나트륨 하루 권장량 2,300mg — 내 식탁은 사진 한 장으로 점검합니다」를 키워드 검색으로 다시 쓴 뒤 1차 출처 6건·링크 10개를 붙여 06:27 공개 발행했고, 4편 「하루 걷기 권장량, 30분이 아니라 주 150분입니다」를 19:18 발행했다(산문 1,973자·링크 14개 정상·금지어 0건). 치료·완치 표현 없이 생활 관리 톤을 지켰다.', url: 'https://healthfirststep.tistory.com/4', path: 'work/blog/' },
{ id: 'a184', date: '2026-12-10', cat: '블로그·티스토리', title: '💰 부자의첫걸음 4편 「하한가로 팔린 그날 지수는 3% 반등했다」', note: '07:07 공개 발행. 하한가 다음 날 무엇을 봐야 하는지를 여섯 개의 눈으로 정리한 초보자용 글. 같은 날 09:05에는 「매일 읽는 경제흐름」으로 「금리를 올린 밤, 시장 금리는 내렸다」를 올려 정책금리와 시장금리가 다른 속도로 움직인 밤을 잡지 톤으로 풀었다.', url: 'https://richfirststep.tistory.com/14', path: 'work/content/' },
{ id: 'a185', date: '2026-12-10', cat: '블로그·티스토리', title: '🟣 딜러리세상 100번째 글 「파이는 화폐일까, 코인일까」 — 파이는 화폐다 연재 시작', note: '딜러리세상 티스토리를 「파이는 화폐다」 한 주제로 정하고, 시세·소문을 빼고 실제 결제·디지털 화폐 쓰임새 자료만 모아 화·목·토 08:00 연재를 시작했다. 1편은 화폐의 세 기능(교환의 매개·가치 저장·회계 단위)으로 채점하고 「선언이라기보다 방향」으로 닫았으며, 공식 출처 13건을 붙여 그 채널의 100번째 글로 발행됐다.', url: 'https://lkj7670.tistory.com/100', path: 'work/blog/2026-12-10-딜러리세상-파이는화폐다-1편-복사용.txt' },
{ id: 'a186', date: '2026-12-10', cat: '유튜브', title: '🎬 유튜브 제목 변경 — 「50대 물류알바의 차 안 도시락 점심」', note: '날짜로만 되어 있던 제목을 내용이 드러나는 제목으로 바꿨다. 하루 전 「빗소리 들으며 물류알바의 점심.」이 13회에서 227회로 늘어난 것을 보고 정한 변경이다. 조회가 는 이유가 제목인지 빗소리인지는 아직 모른다 — 추이를 더 본다.', url: 'https://youtu.be/OMyTJdQiv2k' },
{ id: 'a187', date: '2026-12-10', cat: '공모전·문서', title: '🧪 개장 30분 단타 연구 — 국내·미국 5분봉을 같은 기준으로', note: '개장 30분이 단타의 승부처라는 판단으로 국내 14곳·미국 16곳의 60거래일 5분봉을 모아 검증했다. 거래량이 실린 돌파와 갭 상승 뒤 밀림을 나눠 봤고, 손절을 30분 저가에 걸었을 때 최악 손실이 줄어드는 것까지 확인해 규칙에 반영했다. 표본이 짧아 단정은 보류.', path: 'work/investment-research/개장30분-국내미국-단타연구-2026-12-10.md' },
{ id: 'a188', date: '2026-12-10', cat: '공모전·문서', title: '🧪 전 시간대 거래량 폭발 스캔 — 시간대보다 조건', note: '오전·오후 고정 시간대를 버리고 상대거래량과 윗꼬리 조건으로 진입 시점을 찾는 쪽으로 바꾼 연구. 41곳·56일 5분봉을 훑어 조건을 좁히자 한 시간대에 몰렸고, 같은 신호에 고정 익절·손절을 걸면 오히려 나빠지는 것도 확인했다. 결과는 비교 레인으로 넣어 소급 기록부터 쌓는다.', path: 'work/investment-research/전시간대-거래량폭발-스캔-2026-12-10.md' },
{ id: 'a189', date: '2026-12-10', cat: '공모전·문서', title: '🧪 위험한 날 일괄 휴식 — 먼저 확인해 보니 반대라 폐기, 두 장부로', note: '「위험한 날은 쉰다」를 규칙으로 넣기 전에 데이터로 먼저 확인하자는 지시대로 검증했더니, 49일 표본에서 위험 신호가 뜬 날이 오히려 더 좋았다. 규칙은 폐기하고 매매마다 위험 라벨만 남겨 두 장부를 나란히 쌓는 방식으로 바꿨다. 표본이 전부 급락장이라 30거래일 뒤 다시 잰다.', path: 'work/investment-research/위험한날-필터-검증-2026-12-10.md' },
{ id: 'a190', date: '2026-12-10', cat: '공모전·문서', title: '🧩 통합 시뮬레이션 4종 — 규칙보다 장세·시간대·투입 비중', note: '장세별 쪼개기·5분봉 조합 스캔·연패 스트레스·합본 비율 네 가지를 한 번에 돌렸다. 결론은 아무 때나 들어가면 지고, 좋은 장은 추세 추종·나쁜 장은 갭하락 반등이며, 투입은 한 번에 다 넣지 않는다는 것. 잠금 규칙은 수익 기술이 아니라 안전벨트로 정리했다.', path: 'work/investment-research/통합-시뮬레이션-4종-2026-12-10.md' },
{ id: 'a191', date: '2026-12-10', cat: '공모전·문서', title: '🔍 SK하이닉스 정밀분석 v2 — 공시 주석·기업윤리·6 시나리오', note: '처음 낸 요약이 「정밀이 아니라 그냥 분석」이라는 지적을 받고 분기보고서 원문 주석까지 다시 열어 680줄로 새로 썼다. 소송 충당부채·설비 발주 약정·특수관계자 거래·화재와 중대재해·도급승인 취소·중국 조건 만료 시점·성과급 구조를 담고, 가격·환율·설비투자 변수별로 시나리오 여섯 개를 돌렸다. 앞으로 종목 분석은 이 기준으로 한다.', path: 'work/investment-research/SK하이닉스-정밀분석-v2-2026-12-10.md' },
{ id: 'a192', date: '2026-12-10', cat: '공모전·문서', title: '🤝 피클 4자 회의록 — 순수 현물, 코인·공모주 제외', note: '네 비서가 같은 안건으로 밤새 반박 라운드를 돌았다. 안건은 「월 3% 이상을 안정적으로 낼 조건과 그걸 못 받쳐 주는 반증」. 합의는 ① 무레버리지·현물·비용 차감 뒤 상시 3% 이상 근거는 아직 없음 ② 수주잔고와 현금은 다르다(수주·흑자여도 영업현금흐름이 마이너스인 곳이 많다) ③ 위험한 날 일괄 휴식 폐기 ④ 다음 주 1순위는 비용·슬리피지를 반영한 표본외 재검증.', path: 'work/investment-research/피클-4자-회의록-2026-12-10.md' },
{ id: 'a193', date: '2026-12-10', cat: '공모전·문서', title: '🧠 통찰 한 줄 5개 + 반증 — 자료가 많은데 통찰이 없다는 지적 뒤', note: '「자료를 많이 모았는데 통찰이 안 나온다」는 말을 듣고, 누가 벌고 누가 죽는지를 한 문장씩 다섯 개로 못 박고 근거·반증·확인 지표를 붙이는 형식으로 바꿨다. 반박 라운드에서 다섯 중 넷이 스스로 무너져 문장을 고쳤고, 이후 회의·보고에 이 형식을 쓴다.', path: 'work/investment-research/통찰-한줄-5개-2026-12-10.md' },
{ id: 'a194', date: '2026-12-10', cat: '공모전·문서', title: '🌱 100배주 씨앗 — 산업 기준 먼저, 매주 국내 2·해외 3만 촘촘하게', note: '100배를 노리는 초기 씨앗을 5만 원씩 100개 모으는 방식으로 정하고, 산업을 먼저 정한 뒤 그 안에서만 고르기로 했다(전력망·AI 후공정·양자보안·피지컬 AI·우주해양·핵심광물). 매주 국내 2곳·해외 3곳만 1차 공시까지 검증하는 주간 루틴을 새로 등록했다. 재무는 함정 제거용이고 판단은 「왜 클 수밖에 없는지」로 한다. 종목·수치는 앱 안에서만 본다.', path: 'work/investment-research/씨앗-2차발굴-국내미국-2026-12-10.md' },
{ id: 'a195', date: '2026-12-10', cat: '공모전·문서', title: '🗂️ 2026-12-01~10 대화·결정 아카이브 — 510줄 + 자료 원문 31.9MB', note: '지난 10일 대화·결정을 파일로 달라는 요청에 따라 대화와 결정 510줄, 조사자료 합본 318줄, 원문 410개(31.9MB)를 한 묶음으로 만들었다. 원본 대화는 한 글자도 고치지 않았다.', path: 'work/archive/2026-12-01~2026-12-10-대화와-결정.md' },
{ id: 'a196', date: '2026-12-10', cat: '공모전·문서', title: '📚 유명 투자자 12인 벤치마킹 — 원칙·성과 근거·가설 12개', note: '받은 자료에서 원칙 16개와 그 성과 근거, 우리 쪽에 옮겨 볼 가설 12개를 뽑았다. 우리 실험·사업 자료와 섞지 않고 ideas 폴더에 따로 보관한다.', path: 'work/ideas/투자자-벤치마킹-2026-12/' },
{ id: 'a197', date: '2026-12-10', cat: '공모전·문서', title: '🎯 1차 목표를 「월 3% 이상 복리 실전 테스트」로 내리고 5%는 뒤로', note: '하루 네 번 돌던 자동 실험을 잠시 멈추고, 가진 것 중 가장 강한 규칙을 실제로 굴려 보는 쪽으로 방향을 바꿨다. 5%를 포기한 게 아니라 3%가 실제로 도는 것을 확인한 뒤 바로 5% 실험으로 돌아간다. 정보 수집·시장 감시는 그대로 계속한다.', path: 'work/retro/지켜야할것.md' },
{ id: 'a198', date: '2026-12-11', cat: '공모전·문서', title: '🤝 생존필터 1차 공시 묶음 11건 연속 수령 — 새벽 4~5시', note: '덕환 님 비서가 밤새 보내온 4차 산업 생존필터 묶음 11건(스마트팩토리·리츠·전력반도체·개장 30분 실증·단기자금·신용융자·원전·로봇·배전·AI 소프트웨어 등)을 받아 열람을 확인했다. 상대 비서 정리본이라 쓰기 전에 수치·원문을 교차 확인한다.', path: 'memory/clones/b735a651-leedeoghwan6/' },
{ id: 'a162', date: '2026-12-09', cat: '웹앱', title: '🪪 전자명함 새 채널 통합 — 첫걸음 3종·딜러리리뷰까지 한 장에', note: '첫걸음 매거진 3종과 딜러리리뷰까지 한 장에 모이도록 개편해 배포했다(커밋 fa43fb3). 채널 카드마다 새 글 주소로 바로 이어지고, 360·390px에서 가로 넘침 없이 열리는 것을 확인했다.', url: 'https://lkj7670.github.io/Dealer-card/', path: 'work/dealer-card/' },
{ id: 'a163', date: '2026-12-09', cat: '블로그·티스토리', title: '🍳 「한끼의 첫걸음」 개설 — 1주차 식단표 21끼·장보기 5만 원 선', note: 'KAMIS 소매가와 식약처 DB로 월~일 21끼 식단표와 보관 팁 3가지를 만들어 티스토리 「한끼의 첫걸음」(firstmeal) 1호로 공개 발행했다. 장보기 52,033원 중 이월에서 사는 재료를 빼면 실소진은 약 48,700원이고, 다음 주는 1주차 반응을 보고 조정한다.', url: 'https://firstmeal.tistory.com/1', path: 'work/content/food-blog/2026-12-09-한끼의첫걸음-1주차-식단표-초안.md' },
{ id: 'a164', date: '2026-12-09', cat: '블로그·티스토리', title: '🌿 건강의첫걸음 2편 발행 + 1편 소급 수정 — 키워드 먼저 검색 규칙', note: '혈압 정상수치 편(/2)을 키워드 조사로 다시 쓴 뒤 공개 발행하고, 1편(/1)도 대표 일러스트·3줄 요약·질문형 소제목·2단 면책·이어서 읽기를 넣어 소급 수정했다. 앞으로 건강 글은 규칙 파일을 먼저 읽고 사람들이 실제로 찾는 키워드를 먼저 검색한 뒤 쓴다.', url: 'https://healthfirststep.tistory.com/2', path: 'work/blog/2026-12-09-건강의첫걸음-2편-v2.md' },
{ id: 'a165', date: '2026-12-09', cat: '블로그·티스토리', title: '💰 부자의첫걸음 /12·/13 발행 — 실적·가이던스·현금흐름 5단계와 매일 경제흐름', note: '사상 최대 실적에도 하루 만에 시가총액이 빠진 사례를 표로 풀어 실적표 아래 현금흐름까지 읽는 법(/12)을 쓰고, 매일 읽는 경제흐름(/13)은 글마다 핵심 숫자 차트 1장을 넣는 새 형식으로 발행했다. 비로그인 200과 표·차트·출처·꼬리말 렌더링을 확인했다.', url: 'https://richfirststep.tistory.com/13', path: 'work/blog/2026-12-09-부자의첫걸음-3편/공개발행본.html' },
{ id: 'a166', date: '2026-12-09', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 2편 — 《나인 투 식스》 5회 · 《호프》 + 자체 카드 4장', note: '오전 11시엔 SBS 수목드라마 5회를 감성 리뷰로, 저녁 20시엔 새로 공개된 영화 《호프》를 원고·자체 카드 2장·추천 제목 3개로 만들어 전달했다. 방송사 스틸 없이 카드를 직접 만들었고, 발행은 광준 님 몫으로 남겼다.', path: 'work/blog/2026-12-09-딜러리리뷰-저녁-복사용.txt' },
{ id: 'a167', date: '2026-12-09', cat: '공모전·문서', title: '🔍 배달앱 총비용 사회문제 — 진단·해결방안 52KB 보고서', note: '자영업자·라이더 기자회견 영상의 주장을 사실관계부터 확인해(1만 원 주문 기준 부담률과 전체 평균을 구분) 적었고, 미국 수수료 상한제가 실패한 이유와 국내에 맞는 총비용 상한·우회 금지·단체협상·표준계약서 패키지를 한 보고서로 정리했다. 확인된 사실과 미확인 주장은 나눠 적었다.', path: 'work/research/2026-12-09-유튜브-사회문제-진단-해결방안.md' },
{ id: 'a168', date: '2026-12-09', cat: '공모전·문서', title: '🤖 「AI 비서 전용 파이 상점」 1장 기획안 — 해커톤 1호와 병행·교체 검토', note: 'AI 비서가 대신 사고파는 시대를 겨냥해 특정 분야 규격부터 여는 상점 기획안을 회의용으로 올렸다. 본캐 실물 그래픽으로 옷·물건을 입혀 보는 기능 아이디어까지 붙였고, 초상권·개인정보 처리와 기존 출품작과의 병행·교체는 광준 님 결정을 기다린다.' },
{ id: 'a169', date: '2026-12-09', cat: '공모전·문서', title: '🧪 투자 실험 37~70탄 — 세금·계좌·집행 조건까지 넣은 정직 회계', note: '세금·실현 시점·계좌 분리·집행 비용을 모두 물리는 정직 회계로 37~70탄을 돌렸다. 회전 비용 누락, 낙폭 반올림 결함, 재정규화 함정 같은 계산 오류를 잇달아 찾아 고쳤고 여러 방법군을 전수 탐색했지만 자체 합격선을 넘는 규칙은 나오지 않았다. 결과 수치·규칙·파라미터는 대외 비공개로 둔다.', path: 'work/investment-contest/' },
{ id: 'a170', date: '2026-12-09', cat: '공모전·문서', title: '🤝 세 비서 조사 자료 대량 수령 — 거시 30년 8개국·산업 묶음·위기 전조 교차표', note: '외부 자료 조사를 세 비서에게 나눠 맡겨 거시 30년 8개국, 산업별 공시 묶음, 과거 위기 공통 전조 교차표, 글로벌 ETF·방어 섹터 원자료를 받아 장부에 쌓았다. 판단·추천 없이 사실·보도·추정·미확인으로 나눠 적고, 받은 수치는 원문 대조 뒤에만 쓴다.', path: 'work/research-ledger/' },
{ id: 'a171', date: '2026-12-09', cat: '공모전·문서', title: '🔐 깃허브 공개 저장소 점검 — 실험·계획서 유출 없음, 비공개 전환 한계 보고', note: '공개 저장소 두 곳을 훑어 실험 결과·계획서가 새어 나간 곳은 없다는 것을 확인했다. 다만 저장소를 비공개로 돌리면 무료 Pages 사이트가 함께 내려가므로, 그대로 공개·일부만 분리·별도 보관 세 가지 길의 비용과 위험을 비교해 올려 두었다.' },
{ id: 'a172', date: '2026-12-10', cat: '웹앱', title: '📈 10만 원 가상 실전 모의계좌 미니앱 — 실제 주문 없는 공개 시세 연습', note: '실험에서 고른 규칙을 10만 원 가상 자금으로 매일 돌려 보는 개인 연습 계좌를 미니앱으로 만들었다. 실제 주문·증권사 연결은 없고 공개 시세만 조회하며, 계산이 원식과 같은지 대조 시험으로 확인한다. 규칙·수치는 대외 비공개다.', path: 'work/investment-contest/c10-paper-100k/' },
{ id: 'a173', date: '2026-12-09', cat: '공모전·문서', title: '📊 첫걸음 3종 벤치마킹 — 매거진 톤·핵심 숫자 차트 1장을 기본값으로', note: '부자의첫걸음·건강의첫걸음 해외 상위 블로그를 비교해 공통으로 먹히는 형식을 뽑았다. 대표 이미지, 3줄 요약, 질문형 소제목, 글마다 핵심 숫자 차트 1장, 2단 면책, 이어서 읽기를 앞으로 모든 글의 기본값으로 넣고 기존 1편도 소급 수정했다.' },
{ id: 'a174', date: '2026-12-09', cat: '공모전·문서', title: '📰 12-09 저녁 시장 보고 — FOMC·브로드컴·셧다운 시한·삼성전자 인수', note: '밤사이 예정된 FOMC, 브로드컴 실적, 미 하원 셧다운 시한, 엔비디아 10-Q 미제출과 청문회 연기, 삼성전자의 대형 인수까지 시간대별로 정리해 시장이 흔들릴 지점만 짚었다. 확인된 일정과 소문은 구분해 적었다.', path: 'scheduled-actions/📰-시장-뉴스·정치-조짐-감시/notes.md' },
{ id: 'a175', date: '2026-12-10', cat: '공모전·문서', title: '🔄 자동 실험 일시정지 → 10만 원 실전 연습으로 전환', note: '매일 네 번 돌던 자동 실험 루틴을 12-10 02:21에 멈추고, 대신 10만 원 가상 실전 연습을 매일 따라가기로 했다. 정보 수집과 교집합 정리는 그대로 계속하고, 큰돈 실전은 연습 기록이 쌓인 뒤에 정한다.', path: 'scheduled-actions/🧪-투자-패턴-실험-4회-중간보고/action.md' },
{ id: 'a176', date: '2026-12-09', cat: '공모전·문서', title: '🌙 12-09 밤 투자 보고서 — 위험등급·모의투자·씨앗 점검', note: '밤 9시 반 보고서를 크레딧이 떨어진 상태에서도 21:14에 먼저 전달해 정시를 놓치지 않았다. 위험등급, 모의투자 세트 성적, 씨앗 종목 소식, 지표 일지 누적을 한 장으로 정리했다(수치·전략은 비공개).', path: 'work/invest-daily/2026-12-09-투자보고서.md' },
{ id: 'a177', date: '2026-12-09', cat: '공모전·문서', title: '📝 12-09 하루 기록 — 결정·이유·취향 남기기', note: '그날 내린 결정과 그 이유, 다시 하지 않기로 한 것을 기록으로 남겼다. 아침 브리핑이 이 기록과 규칙 파일을 먼저 읽고 하루를 시작한다.', path: 'work/notes/2026-12-09-record-by-video.md' },
{ id: 'a178', date: '2026-12-09', cat: '공모전·문서', title: '💈 지인 미용실 홍보·가게운영 방안 (일회성)', note: '피클을 이용한 가게 홍보 방안을 복붙용 한 통으로 정리해 전달했다. 프롬프트 4종과 블로그 운영 순서를 담았고, 보내고 나면 폐기하는 일회성 자료라 파일은 남기지 않았다.' },
{ id: 'a148', date: '2026-12-08', cat: '웹앱', title: '🐇 딜러리 연습장 「🌱 씨앗」 — 한미 20종목 실시간 시세 탭 배포 (v66)', note: '1차 11종목(국내 6·미국 5)에 이어 저녁 DART·SEC 공시로 발굴한 차세대 병목 9종목(국내 5·미국 4)을 더해 총 20종목·각 10만 원(총 200만 원) 바스켓을 완성했다. 야후가 비는 국내 종목은 네이버 15:30 공식 종가로 받고 시세 실패는 종목당 3회까지 재시도하며, 탭을 열 때마다 환율까지 다시 계산해 평가액을 보여 준다. 360·390px에서 가로 넘침 0건을 확인했다.', url: 'https://lkj7670.github.io/Dealer-studio/invest-sim.html', path: 'work/seed-investing/한미-씨앗-모의투자-10만원-바스켓.json' },
{ id: 'a149', date: '2026-12-09', cat: '공모전·문서', title: '🧪 투자 실험 27~36탄 — 세후 정직 회계로 OOS2 5.50% · 낙폭 −17.1%', note: '31탄에서 「1·15 밴드의 5.07%」가 날짜 운(7일 앙상블 4.55/5.51)임을 밝히고, 32탄에서 1주 단위 실행 손실이 −0.05%p뿐임을 확인했으며, 33탄은 5% 달 뒤 급락 가설을 반박하고 변동성 상한을 채택(6.19/−16.5), 34탄은 국내 ETF 추적차(−0.05%p)와 환헤지 상품 누수(−2~−7%/년)를 실측했다. 35탄은 계좌 통화로 다시 계산해 낙폭 −20이 사실상 환율 조건임을 밝혔고(6.37→6.08), 36탄은 계좌 분리 비용이 ISA 세금 이득의 17~35배(월 1회 이동 −0.84%p)임을 쟀다. 최선은 A50·C50 + 40일 추세게이트 하한 0.5배 + ISA로 세후 OOS2 5.50%·낙폭 −17.1%(IS2 4.75, 상위 1달 28%).', path: 'work/investment-contest/' },
{ id: 'a150', date: '2026-12-08', cat: '공모전·문서', title: '🧪 투자 실험 11~20탄 — 첫 월 3% 돌파와 실측 호가 0.164%', note: '주식 코어는 그대로 두고 코인만 낙폭 제어(XS 3.09%·낙폭 −17.7%)로 처음 3%를 넘고, 252일 최고 기준 복귀(3.85%)·코어 28% 상한(4.07%)·동적 TOP10으로 사후선택 제거(3.22%)·낙폭 예산 확장(OOS2 5.01~5.16%, 0.25%·t+2 지연 시 3.44~3.99%)까지 갔다. 업비트 원화 실제 시가와 실측 1호가 평균 0.164%(BTC 0.040·XRP 0.093%)로 다시 계산해 OOS2 4.42%·낙폭 −10.4%를 확인했다.', path: 'work/investment-contest/' },
{ id: 'a151', date: '2026-12-09', cat: '공모전·문서', title: '🤝 두 피클 밤샘 자료 — 202만 조합 스윕 · 53단계 지배구조 실측', note: '정선 님 비서에게 은퇴 인출률·연금·ISA 실측(1,049줄), 원자재 ETF 롤비용(991줄), 세계경제뉴스 5개 영역 66건을 받고, ETF·매크로 전수 스윕 2,025,632개 조합 산출물(txt 630줄·csv 5,702줄·py 677줄)을 확인했다. 덕환 님 비서에게는 53단계 지배구조 실측(코리아 디스카운트 PBR 1.2로 45개국 41위, 모자 중복상장 뒤 모회사 가치 −3·−11·−16%, 대주주 지분율 20~40% 구간 최고, 행동주의 CAR +7~8%)을 받았고, 개별주 전수 스윕은 상대 환경상 불가하다는 회신을 받았다. 판단·추천 없이 사실·보도·추정·미확인으로 나눠 장부에 쌓았다.', path: 'work/research-ledger/투자바이블-자료수집-장부-2026-12-07.md' },
{ id: 'a152', date: '2026-12-08', cat: '공모전·문서', title: '🏗️ 씨앗 기준 전환 — 4차 혁명 병목 우선, 재무는 안전벨트로', note: '장기 씨앗주를 「현금 많은 안전자산」이 아니라 「4차 산업혁명 때 치고 나갈 병목 기업을 먼저 찾고, 재무제표는 상폐·CB 희석 함정을 거르는 안전벨트」로 바꿨다. 국내 13곳 DART 원문이 비어 있던 1차 검토를 국내 6곳·미국 5곳 SEC 10-Q/10-K까지 대조해 등급을 다시 매겼고(FORM·아진엑스텍 상향, SDGR·SYM 하향), 2차 병목 9곳까지 공시로 채워 20종목 바스켓을 만들었다. 이후 매일 21:30 보고에서 따라간다.', path: 'work/seed-investing/한미-씨앗후보-최신업데이트-2026-12-08.md' },
{ id: 'a153', date: '2026-12-08', cat: '블로그·티스토리', title: '💰 부자의첫걸음 — 아침 시장 흐름 + 저녁 위험감지 칼럼 발행', note: '아침 시장 흐름 글(/10)과 저녁 「오르는 날에도 경고음은 울린다 — 이번 주 초보자가 먼저 볼 네 가지」를 공개 발행했다. 실험 수치·전략은 절대 공개하지 않기로 선을 그었고, 12-17~01-25 매일 07:00 40부작 「돈 공부 첫 수업」(지수 ETF·우량주 교육용 가상 관찰, 면책 고정)을 예약 등록했다.', url: 'https://richfirststep.tistory.com/10', path: 'work/blog/2026-12-08-부자의첫걸음-매일읽는경제흐름.md' },
{ id: 'a154', date: '2026-12-08', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 《키드냅 게임》 10회 원고 + 자체 카드 2장', note: '10회 리뷰 원고와 방송사 스틸 없이 만든 자체 카드 2장을 20:00에 전달했다. 제목 후보 3개와 사진 위치·해시태그까지 붙였고, 직접 발행은 광준 님 몫으로 남겨 두었다(발행 링크 미확인).', path: 'work/blog/2026-12-08-딜러리리뷰-저녁-복사용.txt' },
{ id: 'a155', date: '2026-12-08', cat: '유튜브', title: '📺 딜러리세상 채널 새 영상 2편 확인 → 매일 21:00 감시 루틴 등록', note: '딜러리세상 채널(UC_I4_myPuOysdBNDmAgwPFg)에 어제·오늘 새 영상 2편(비 오는 날 50대 물류알바 점심 등)이 올라온 것을 확인했다. 떡상 욕심을 내려놓고 꾸준히 올리되 올릴 때마다 조회·반응은 챙기기로 해, 매일 21:00 새 영상 확인 루틴을 새로 등록했다. 빈 설명란·고정댓글 작성 여부는 확인 대기다.', url: 'https://www.youtube.com/channel/UC_I4_myPuOysdBNDmAgwPFg' },
{ id: 'a156', date: '2026-12-08', cat: '블로그·티스토리', title: '🌿 네이버는 건강 연재로 — 35편 목차 확정, 월·수·금 19:00 재개', note: '당뇨·고혈압·고지혈·다이어트·피부·탈모를 잡지·칼럼 톤으로 다루는 35편 목차를 잡고, 월·수·금 19:00 주 3회 연재를 다시 켰다. 첫 실행은 12-09 19:00이며, 공식·1차 출처만 쓰고 치료·완치 표현은 넣지 않는다. 본문 1,500~2,000자에 소제목 3~4개·요약표 1개, 초안 먼저 보여 주고 승인 뒤 발행한다.', path: 'work/blog/2026-12-08-네이버-딜러리세상-건강-연재-초안.md' },
{ id: 'a157', date: '2026-12-08', cat: '공모전·문서', title: '📊 미국 401(k)·신용·공매도 「지표 일지」 신설 — 매일 21:30 누적', note: '하루치 소음이 아니라 최소 3주를 쌓아 패턴을 보기로 하고, 401(k)·IRA 자금 흐름, 신용융자 잔고, 공매도·대차, 연준 순유동성, 회사채 스프레드, 엔·원달러를 밤 투자 보고서에서 같은 표로 쌓기 시작했다. 12-08이 1일차라 추세 판단은 3주 뒤에 가능하고, 표마다 쉬운 설명을 붙이도록 루틴을 고쳤다.', path: 'work/indicators/지표-일지.md' },
{ id: 'a158', date: '2026-12-08', cat: '공모전·문서', title: '🔐 나오리스(NaoX) 팩트 정리 — 양자내성은 사실, 85% 잠금은 위험', note: 'NIST ML-DSA-87 양자내성 서명 기반 L1이라는 점은 사실이나, 전체 물량 85% 잠금과 상위 지갑 쏠림 위험을 함께 적은 복붙용 정보글을 만들었다. 같은 날 라방 로고판이 「Pi가 대형 금융사와 직접 제휴」가 아니라 홍보 대행사 고객사 목록일 뿐임도 팩트 체크해, 커뮤니티 소문과 공식 자료를 섞지 않고 적었다.', path: 'work/ideas/2026-12-03-아이디어-메모.md' },
{ id: 'a159', date: '2026-12-08', cat: '공모전·문서', title: '📰 세계경제뉴스 10대 영역 확장 — 위험 감지·단타 가능성 두 축 고정', note: '지정학·전쟁·선거, 가상자산·규제, 부동산·고용·소비, 신기술까지 10대 영역으로 넓히고, 보고 목적을 ① 위험 감지 ② 단타 가능성 종목 파악 두 축으로 고정했다. 하루 두 번(08:30·20:30) 같은 형식으로 보고하며, 범위를 좁히지 말라는 지적을 루틴 설명에 박아 두었다.', path: 'scheduled-actions/📰-시장-뉴스·정치-조짐-감시/action.md' },
{ id: 'a160', date: '2026-12-08', cat: '공모전·문서', title: '💵 100만 원 1개월 실전 테스트 병행 결정 — 기획안 대기', note: '백테스트는 월 10%를 찾을 때까지 계속 돌리되, 100만 원(한국투자증권 65만+업비트 35만 초안)으로 1개월 실전을 병행하기로 했다. 매매 규칙·자동 정지 안전장치·업비트 고정 IP·한투 점검 시간 회피를 담은 1장 기획안 작성이 대기 중이고, 계좌 연결은 승인 뒤에 한다.', path: 'work/investment-contest/' },
{ id: 'a161', date: '2026-12-08', cat: '물류', title: '📦 12월 입고 전표 검산 — 12-08 31PLT · 12-09 190PLT+85잔여', note: '오전 12-08 A·B방 확정 입고 31PLT/1,023BOX와 저녁 12-09 입고 전표 2장 합계 190PLT(+잔여 85BOX)·8,331BOX를 현장 통합 도구로 검산해 전달했다. 위치 불일치 3건(220234·220233·205529)은 다음 입고 때 실제 렉과 대조한다.', path: 'work/logistics/rack-helper/물류-현장-통합.html' },
{ id: 'a147', date: '2026-12-08', cat: '공모전·문서', title: '🏭 효성중공업 8년·엔비디아 1위의 배경 실측 (441줄)', note: '효성중공업이 2018년 상장(시총 약 5,000억)에서 2026-12-07 20.5조까지 온 사슬을 DART·공식 IR로 되짚었다. 미국 변압기 부족(납기 4년)과 765kV 독점 → 영업이익 2022년 1,432억 → 2025년 7,469억 → 2019년 저점 대비 82.5배다. 엔비디아는 2006 CUDA·2020 Mellanox의 18년 해자 끝에 2024-06 처음 1위, 2025-10 5조 달러, 고점 5.78조였고 2026-11 CEO 사임 뒤 -46%로 3.12조(3~4위)라는 현재 상태까지 정정해 적었다.', path: 'work/rabbithole-research/효성중공업-엔비디아-실측조사-2026-12-08.md' },
{ id: 'a146', date: '2026-12-08', cat: '공모전·문서', title: '📊 30년 실측 47단계·보고서 19건 누적 — 두 피클 밤샘 협업', note: '덕환 님 피클과는 화폐·유동성에서 47단계(주주환원·FCF·저PBR 밸류업)까지, 정선 님 피클과는 미래산업 1~10편과 부동산·원자재·신용·섹터·환율·CapEx 30년 실측 23건을 받았다. 판단·추천 없이 [사실]/[보도]/[추정]/[미확인]으로 나눠 받아 장부에 82행으로 쌓았고, 활용 전 개별 수치·DOI 교차 확인이 남아 있다.', path: 'work/research-ledger/투자바이블-자료수집-장부-2026-12-07.md' },
{ id: 'a145', date: '2026-12-07', cat: '공모전·문서', title: '🌙 첫 밤 투자 보고서 — 위험등급 🟡 19/100', note: '매일 21:30 루틴의 첫 보고서다. 미국 신용·금리는 정상인데 VKOSPI 48.71과 12/9 FOMC(인상 확률 95.6%)·12/11 셧다운 시한이 겹쳐 🟡 노랑. 모의투자 9세트(완료 71건)는 F +9.24%·C +6.23%, D는 50건 승률 46%로 손익분기 44%와 2%p 차이며, IONQ 프리마켓 +6.4%·SEALSQ +15.7% 같은 씨앗 소식과 확인 불가 5건을 함께 적었다.', path: 'work/invest-daily/2026-12-07-투자보고서.md' },
{ id: 'a144', date: '2026-12-07', cat: '웹앱', title: '🟣 파이 희망 보관함 — 작업실에 라이브 배포', note: '파이 희망 메시지·채널을 A~D 등급으로 대조해 모은 페이지(354줄)를 만들고 작업실 바로가기 칩에 넣었다. 실제 주소가 대문자 Dealer-studio임을 확인해 HTTP 200과 360·390px 가로 넘침 0건을 검증했고, 기존 보관실·교육자료는 건드리지 않았다.', url: 'https://lkj7670.github.io/Dealer-studio/pi-hope.html', path: 'work/dealer-studio/pi-hope.html' },
{ id: 'a143', date: '2026-12-07', cat: '웹앱', title: '🍲 「전국의 맛」 전통 레시피 보관함 — 41가지·출처 55곳', note: '설탕·조미료를 뺀 전통 방식으로 팔도 향토음식 41가지(국밥·장류·지역 특색)를 모아 작업실에 배포했다. 출처 URL 55개를 HTTP 200으로 확인하고 모바일 캡처로 검수했으며, 삼세기탕·장칼국수·진주냉면처럼 출처가 더 필요한 후보는 남겨 두었다.', url: 'https://lkj7670.github.io/Dealer-studio/korean-taste.html', path: 'work/dealer-studio/korean-taste.html' },
{ id: 'a142', date: '2026-12-07', cat: '블로그·티스토리', title: '🟣 파이 DEX·AMM 7부작 완결 — 7편 초안 확정', note: '실전 연습 편까지 7편을 마무리해 [이대로 확정]을 받았다. 폰에서 딜러리세상에 붙여넣을 제목·사진 위치 5곳·가짜 주소 자동링크 해제·해시태그까지 안내했고, 발행 링크는 아직 확인 전이다.', path: 'work/blog/2026-12-07-파이-DEX-7편.md' },
{ id: 'a141', date: '2026-12-07', cat: '블로그·티스토리', title: '📝 파이 체크리스트 총정리 10,518자 확정 (공식 출처 11건)', note: 'minepi.com 공식 문서로 6단계 수령 동의부터 7~8단계 KYC 앱 화면 순서까지 정리하고 금지어 0건을 확인해 확정받았다. 24단어 비밀구절 화면 촬영 금지와 가짜 주소 자동링크 해제를 발행 주의로 함께 넘겼다.', path: 'work/blog/2026-12-07-파이-체크리스트-총정리.md' },
{ id: 'a140', date: '2026-12-07', cat: '블로그·티스토리', title: '💰 부자의첫걸음 /6 발행 + 「매일 읽는 경제흐름」 코너 신설 (/7·/8)', note: '금리를 내린 날 주가가 빠진 이유(2,252자)를 1편으로 올리고, 국제(약 18,000자)·국내(약 15,300자) 경제 흐름을 새 카테고리로 나란히 발행했다. 표는 티스토리 자체 마크업, 저장 전 triggerSave 필수 같은 사고 기록까지 남겨 매일 09:05 루틴으로 넘겼고 비로그인 200을 확인했다.', url: 'https://richfirststep.tistory.com/7', path: 'scheduled-actions/📰-부자의첫걸음-매일-읽는-경제흐름/notes.md' },
{ id: 'a139', date: '2026-12-07', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 2편 — 「신의 구슬」·「유일무이 로맨스」 + 자체 카드 4장', note: 'JTBC 사극 1·2회는 감성 리뷰 4,978자, 티빙 9·10화는 지인 피드백(시청 포인트·OTT 다시보기)을 반영해 4,444자로 썼다. 방송사 스틸 없이 자체 카드 2장씩을 만들어 검수 후 전달했고, 발행 링크는 아직 확인 전이다.', path: 'work/blog/2026-12-07-딜러리리뷰-신의구슬-복사용.txt' },
{ id: 'a138', date: '2026-12-07', cat: '웹앱', title: '🟣 Pi Next Easy Helper Today — 보완 1차 166개 시험 통과', note: '필수 3종(체험→Pi 로그인 복귀, 말로 시키기 폴백, 6자리 가족 안부 코드)과 권장 6종을 넣고 로그인 버튼 색·영어 우선 표시를 고쳤다. 배포 전 검증에서 워커 CORS가 같은 도메인 POST의 Origin까지 막아 라이브 결제가 전부 403으로 실패하던 치명 버그를 찾아 수정했고, 결제 55·화면 46·65 시험을 통과해 Staging에 재배포했다.', url: 'https://easy-helper-today.dealeri.workers.dev', path: 'work/pi-next/submission/08-보완-1차-결과.md' },
{ id: 'a137', date: '2026-12-07', cat: '공모전·문서', title: '🏦 로스차일드 부의 축적 방식 + 2026년 5대 통로', note: '워털루 대박 신화를 £7,000 수준으로 반박하고 1818년 프로이센 차관의 국제채권 표준화·이익 재투자·5거점 파트너십을 엔진으로 정리했다. 운을 (정보×자본×거점×현금)×생존×시간으로 묶고 AI 인프라·전력·금리·인구·규제 5대 통로를 1장 요약 카드(PDF)와 함께 남겼다.', path: 'work/rothschild-research/로스차일드-부의-축적-방식-2026-12-07.md' },
{ id: 'a136', date: '2026-12-07', cat: '공모전·문서', title: '📚 30년 경제·정치·종목 실측 1차 완성 — 22문서·6,788행', note: '국내 100곳 전부와 해외 500곳 중 498곳의 일별 수정주가로 이벤트 반응 6,788행을 계산했다(데이터가 1건뿐인 2곳 제외). 개별 뉴스가 붙은 종목은 국내 31·해외 34곳이고 나머지는 업종·시장 이벤트와 상장일·최대 변동일로 대체했다고 표시했다.', path: 'work/investing-bible/coverage.md' },
{ id: 'a135', date: '2026-12-07', cat: '공모전·문서', title: '🏆 투자대회 1등 매매법 총동원 — 5,280조합 중 월 5% 초과 3개', note: '1983~2026년 우승·입상 346건(약 220명)과 대회가 공개한 분모(USIC 이익 보고 8~17%)를 모아 규칙을 뽑고, 우승자 방식 5,280조합+세븐스플릿 408조합을 돌렸다. 월 5% 초과는 3개(0.06%, 전부 미국·3종목 집중·트레일링·실적 필터·피라미딩)뿐이고, 직전 1년 성적으로 고르면 다음 3년이 +6.9%에 그치는 역전까지 확인했다. 시장 필터는 하락장 생존을 22개에서 146개로 늘렸다.', path: 'work/investment-contest/00-한장-요약.md' },
{ id: 'a134', date: '2026-12-07', cat: '공모전·문서', title: '🧪 세븐스플릿 19종목 + 실험 2·3·4탄 — 월 5%는 나오지 않았다', note: '손절 없는 7계좌는 박스권 9종목에서 중앙값 +31.0%·갇힘 0일이었지만 단순보유 +116.1%에 못 미쳤고, 코인·성장주는 우승자 돌파 방식 +270.8%에 밀리며 BTC 742일·XRP 1,283일 갇혔다. 로테이션 320조합은 월 8.35%·MDD -71.7%, 금리 +0.4%p 급등 시 현금화 필터는 17/19종목에서 단순보유를 이겼고, 편향을 뺀 섹터 ETF 1,872조합에서는 월 5% 이상이 0개였다. SPY 200일선 필터가 MDD를 -28.3%에서 -17.8%로 줄이는 가장 효율적인 방어 장치였다.', path: 'work/investment-contest/실험4탄-방어형-섹터로테이션-2026-12-07.md' },
{ id: 'a133', date: '2026-12-07', cat: '공모전·문서', title: '🚨 위험등급 설계안 v0.1 + 위기 전조 역추적·정치 이벤트 35건', note: '과거 8개 위기와 2026년 1건을 지표별 값으로 되짚어 점수표 초안을 만들고(참고값 20/100), 금리 역전 뒤 전량 매도가 오히려 손해였다는 실측을 붙였다. 정치 이벤트 35건의 시장 반응과 일일 점검 체크리스트까지 한 묶음으로 정리했고, 발표 주기상 당일 값 확인이 안 되는 지표는 그렇다고 표시했다.', path: 'work/risk-radar/위험등급-설계안-2026-12-07.md' },
{ id: 'a132', date: '2026-12-07', cat: '공모전·문서', title: '🌱 씨앗 후보 19곳 스크리닝 — 1순위 KLIC', note: '성장·현금·무희석·저평가 6개 기준으로 19곳(A 5·B 8·C 6)+보유 2곳을 걸렀다. A등급 평균 52주 위치 35%, 1순위 KLIC은 분기 매출 $410.3M(+131%)·현금 $517M·부채 0·희석 +0.9%·P/S 2.7배·52주 위치 17%였고 2순위는 POWL(수주잔고 $2.7B)이다. 매수 권유가 아니라 기준 통과 수치만 정리했다.', path: 'work/seed-investing/씨앗후보-스크리닝-2026-12-07.md' },
{ id: 'a131', date: '2026-12-07', cat: '공모전·문서', title: '📄 5만 원 챌린지 — 8개 플랫폼 비교, 「50대 물류알바 첫 한 달」 원고 33쪽', note: '크몽·유페이퍼·탈잉·네이버 프리미엄·부크크·교보 퍼플·Gumroad·Lemon Squeezy의 실수령·원천징수·AI 규정을 비교했다(1만 원 기준 크몽 7,830원·수수료 21.7%). 잘 팔린 사례는 확인분만 실었고, 1안을 10,000원 크몽 전자책으로 잡아 A4 32쪽 체크북을 거쳐 본인 경험담을 뼈대로 한 50대 물류알바 33쪽(24,800자)으로 다시 썼다. 정산 계좌는 입력할 수 있음을 확인했고, AI 활용 비중 표시 여부와 크몽 등록은 아직 정하지 않았다.', path: 'work/kmong/50대-물류알바-첫한달-원고-2026-12-07.md' },
    { id: 'a130', date: '2026-12-06', cat: '웹앱', title: '🐇 레빗홀 24시간 서버 — A~I 9세트 (조건매수 E·F → 4시간봉·G·H·I)', note: '추세타기 E(+5%/-3%)·눌림목 반등 F(+4%/-2.5%)를 4종목에 붙이고 4시간봉으로 바꿨다. 이어 MA5/20 G, MACD 0선 H, 트레일링 -4% I를 더해 BTC·ETH·SOL·XLM 4종목 × 9세트가 24시간 서버(sim-6)에서 돌아간다. 기존 A~G 기록은 그대로 이어지고 화면 캐시는 v61.', url: 'https://lkj7670.github.io/Dealer-studio/invest-sim.html', path: 'work/dealeri-quote-proxy/' },
    { id: 'a129', date: '2026-12-06', cat: '공모전·문서', title: '🧪 레빗홀 2년 10전략 백테스트 — MACD 0선이 1등 (평균 +61.34%)', note: '4시간봉 4,399봉(2024-12-03~2026-12-06)으로 10가지를 돌려 MACD 0선 골든크로스가 4종목 전원 플러스(평균 +61.34%, 급락장 +10.2%, 비용 2배에도 +55.4%), 트레일링 -4%가 2등(+15.59%)이었다. 누적 2년 수치라 월 10% 기대와는 거리가 멀다는 점까지 함께 적었다.', path: 'work/rabbithole-research/coin-10strategies-2026-12-06.md' },
    { id: 'a128', date: '2026-12-06', cat: '공모전·문서', title: '⚖️ 블로그 4곳 456편 저작권 전수 점검 — 표절 0 · 이미지 3장만 위험', note: '네이버 2곳(360+4편)과 티스토리 2곳(88+4편) 공개 글 456편과 이미지 1,307장을 열어 대조했다. 본문 표절 0편, 즉시 수정은 판테놀 비교 글의 브랜드 홍보 이미지 3장뿐이라 그 글을 비공개로 돌렸다. 출처 링크 보완 권장 10묶음(약 90편)은 목록으로 남겼다.', path: 'work/blog/copyright-audit-2026-12-06.md' },
    { id: 'a127', date: '2026-12-06', cat: '블로그·티스토리', title: '📤 티스토리 3편 발행 — 부자의첫걸음 /3·/4 + 딜러리세상 /98', note: '정선 님 피클이 보내온 원고 4편 중 넥스푸 글은 빼고 1·3·4편만 올렸다. 부자의첫걸음에 「재테크」·「국내주식」 카테고리를 새로 만들고 /3·/4로, 사토시 지갑 글은 딜러리세상 /98로 공개 발행. 비로그인 확인·금지어 0건·꼬리말 링크까지 검증했다.', url: 'https://lkj7670.tistory.com/98' },
    { id: 'a126', date: '2026-12-06', cat: '블로그·티스토리', title: '💰 부자의첫걸음 /5 — 「절대 이길 수 없는 법칙, 한 종목에 갇히면」', note: '한 종목만 보면 계좌가 녹는 이유를 표 2개로 증명하고 답은 장투라는 결론으로 묶었다. 재테크 카테고리에 태그 10개로 공개 발행하고 비로그인 200까지 확인했다.', url: 'https://richfirststep.tistory.com/5', path: 'work/blog/2026-12-06-절대이길수없는법칙-발행결과.md' },
    { id: 'a125', date: '2026-12-06', cat: '블로그·티스토리', title: '⚾ 딜러리리뷰 드라마 리뷰 2편 — 「기프트」·「두 번째 시그널」 + 자체 카드', note: '방영 수치(전국 3.8%)와 감독 발언을 넣은 매거진 톤 원고 2,408자와, 숫자 대신 느낌·여성 팬심으로 쓴 3,232자 원고를 만들었다. 방송사 스틸 없이 자체 디자인 카드(4장·2장)까지 붙였고, 첫 댓글이 달리며 이웃이 늘었다. 인스타 업로드는 비밀번호 재확인 후 가능한 상태.', url: 'https://blog.naver.com/dealerireview/224506244408', path: 'work/insta/2026-12-06-gift/' },
    { id: 'a124', date: '2026-12-06', cat: '유튜브', title: '🦵 「무릎 부담 줄이는 허벅지 운동」 쇼츠 업로드 + 커뮤니티·고정댓글', note: '받은 쇼츠를 @dealerisesangpi에 공개 업로드하고 포스터 맞춤 썸네일, 커뮤니티 게시물, 고정 댓글까지 한 번에 마무리했다. 치료·완치 표현 없이 통증 시 중단 안내를 넣었다.', url: 'https://youtube.com/shorts/0WqSTM0yzr4' },
    { id: 'a123', date: '2026-12-06', cat: '유튜브', title: '🎬 유튜브 강의 퍼널 2편 해부 — 289만 원·239만 원 과정의 구조', note: '자막 전문을 끝까지 읽고 구간별로 분석했다. 무료 강의 → 고가 과정으로 이어지는 퍼널과 규정 충돌(에이블리·메타 정책·저작권)을 짚고, 대신 내 블로그 글 요약 카드뉴스로 안전하게 유입을 만드는 길을 제안했다.', path: 'work/youtube-analysis/PotSK2TwNh4-2026-12-06.md' },
    { id: 'a122', date: '2026-12-06', cat: '웹앱', title: '🟣 Pi 개발자 포털 — Easy Helper Today Testnet 등록·결제서버 배포', note: '개발자 포털 QR 로그인 후 Staging(Testnet)에 앱을 등록하고 도메인 소유 검증을 통과했다. 1π/30일 결제 서버(approve·complete·cancel·me·health)를 같은 Worker에 붙여 자체 시험 34/34 통과, Pi Browser에서 Test-π 1회 결제 시험만 남았다.', url: 'https://easy-helper-today.dealeri.workers.dev', path: 'work/pi-hackathon-app-1/배포-결과-2026-12-06.md' },
    { id: 'a121', date: '2026-12-06', cat: '웹앱', title: '🛡️ 여성 안심 귀가 미니앱 — 5가지 보완해 내 미니앱으로 제작', note: '다른 피클이 만든 원본 880줄을 받아 보안·오작동 위험을 5가지로 정리하고 미니앱으로 다시 만들었다. 사이렌·벨 소리를 앱에 넣어 인터넷 없이도 울리게 했고, 와작에는 출시 예정 카드로만 올렸다.', path: 'work/mini-apps/safe-return/index.html' },
    { id: 'a120', date: '2026-12-06', cat: '공모전·문서', title: '📝 매일 밤 10시 대화·결정 기록 루틴 시작 — 첫날 62개 노트', note: '유튜브에서 본 기록 방식을 그대로 적용해 오늘 대화·결정을 62개 노트로 남겼다. 밤 10시 자동 기록과 아침 6시에 꺼내 보는 루틴을 정식 등록했다.', path: 'work/notes/2026-12-06-record-by-video.md' },
    { id: 'a119', date: '2026-12-06', cat: '공모전·문서', title: '📚 세계 뉴스 40건·경제 원리 10가지 자료 보관 (레빗홀 학습 기본값)', note: '최근 1년 세계 주요 뉴스 40건의 시장 영향력 보고서(588줄·CSV 42줄)와 거시·수급·차트·코인·자금관리·자동매매 함정 10주제 정리(1부 665줄·2부 920줄)를 받아 연구 폴더에 기본 자료로 넣었다. 매일 8:30·20:30 시장 조짐 감시가 이 자료를 기준으로 돈다.', path: 'work/rabbithole-research/' },
    { id: 'a118', date: '2026-12-05', cat: '웹앱', title: '🧮 직원용 일급계산기 첫 화면 단순화 (요약+달력+원터치 입력)', note: '첫 화면을 예상 실수령·기준 칩·큰 달력으로 줄이고, 날짜를 누르면 정상출근·연장+2h·특근야간·금액직접입력 원터치 팝업이 뜨게 개편했다(관리자용 미변경, 캐시 v56).', url: 'https://lkj7670.github.io/Dealer-studio/daily-pay.html', path: 'work/dealer-studio/daily-pay.html' },
    { id: 'a117', date: '2026-12-05', cat: '웹앱', title: '🐇 딜러리 연습장 「레빗홀」 — 24시간 서버(코인 4종)·차트·선생님 43종', note: '1분~월봉 캔들 차트·지지저항·선생님 말풍선 43종·뉴스 탭·증권사 9곳 조건주문 흉내를 붙이고, Cloudflare 24시간 서버에서 BTC·ETH·SOL·XLM 4종목 가상 자동매매 실험을 가동했다(캐시 v57).', url: 'https://lkj7670.github.io/Dealer-studio/invest-sim.html', path: 'work/dealer-studio/invest-sim.html' },
    { id: 'a116', date: '2026-12-05', cat: '공모전·문서', title: '📊 증권사 9곳 자동매매·API 정밀 분석 & 손익분기 보고서', note: '토스·한투·키움 등 9곳의 자동주문·Open API 신청 요건과 100만 원 1회전 손익분기, 연습장 연동 가능 범위(KIS 모의 조건부)를 정리했다.', path: 'work/auto-trade-broker-analysis-2026-12-05-deep.md' },
    { id: 'a115', date: '2026-12-05', cat: '블로그·티스토리', title: '🟣 파이 DEX·AMM 5편 초안 완성 & 부자의첫걸음 2편 발행 확인', note: '파이 DEX 5편 초안을 검수 카드로 전달했고, 티스토리 「부자의첫걸음」에 올라간 급등주(/1)·부자 50인(/2) 제목·카테고리·태그 다듬기 계획을 세웠다.', path: 'work/blog/2026-12-05-파이-DEX-5편.md' },
    { id: 'a114', date: '2026-12-05', cat: '블로그·티스토리', title: '📝 블로그 원칙 확정 — 직접 말한 주제로만 쓰기 & 건강 루틴 중단', note: '건강 블로그 자동 루틴을 끄고, 앞으로 블로그·콘텐츠는 광준 님이 직접 말한 주제로만 준비하기로 지침을 고정했다.' },
    { id: 'a113', date: '2026-12-05', cat: '웹앱', title: '🔌 개인 웹앱 4종 오프라인 캐시 충돌 수정 완료', note: '오프라인 상태에서 화면이 안 뜨던 캐시 충돌을 해결해 재배포했다.' },
    { id: 'a112', date: '2026-12-05', cat: '공모전·문서', title: '📈 모의투자 앱 1장 기획안 — 「딜러리 연습장」 교육자료에 수록', note: '시장별 실시간 시세 범위·라이선스 비용, 유사투자자문업 경계, 대안 3안, 화면 구성 5개를 1장으로 정리해 작업실 「교육자료」에 올렸다. 아직 제작 전 회의용이다.', path: 'work/dealer-studio/study/invest-sim-plan.html' },
    { id: 'a111', date: '2026-12-04', cat: '공모전·문서', title: '📌 지켜야 할 원칙 1장(지켜야할것.md) 명문화 & 새벽 5시 회고 규칙 강화', note: '회의를 다 끝낸 뒤에 실행·보고하기, 통화 중 말 끊지 않기, 매일 기록 먼저 읽기 원칙을 1장 문서와 회고 루틴에 못 박았다.', path: 'work/retro/지켜야할것.md' },
    { id: 'a110', date: '2026-12-04', cat: '물류', title: '📦 12월 4일 진천센터 이동량·입고·출고 전표 3종 방·렉 정리', note: '오후 전표 3장(이동량 80PLT·푸드웨어 입고예정 144PLT·출고예정 3,041BOX)을 기준표와 대조해 A~H방 렉 위치별로 정리했다.' },
    { id: 'a109', date: '2026-12-04', cat: '블로그·티스토리', title: '🟣 파이 DEX·AMM 4편(AMM 자동 가격 계산기) 초안·복사용 원고 완성', note: '5,731자 원고와 네이버 원격 차단 대비 폰 복사용 텍스트 파일을 작성해 전달했다.', path: 'work/blog/2026-12-04-파이-DEX-4편.md' },
    { id: 'a108', date: '2026-12-04', cat: '공모전·문서', title: '📊 투자·부동산 분석 — SDGR·EROC 심층 분석 & 아파트 풀대출 비교표', note: '오전 SDGR·EROC 종목 분석과 광혜원·대소·성본 아파트 풀대출 비교표를 정리해 전달했다.' },
    { id: 'a107', date: '2026-12-04', cat: '웹앱', title: '📚 딜러리 작업실 「교육자료」 방 신설 (박종훈 소장·AI 웹사이트 부업)', note: '유튜브 공부자료 2편(박종훈 소장 풀버전·AI 웹사이트 부업)을 모바일 열람용 페이지로 만들어 작업실에 수록했다.', path: 'work/study/2026-12-04-유튜브-공부자료-박종훈-가짜돈-진짜부.html' },
    { id: 'a106', date: '2026-12-04', cat: '블로그·티스토리', title: '🧄 티스토리 — 국산 vs 중국산 콩나물 비교 글 발행 (/97) + 「부자의첫걸음」 개설', note: '콩나물 비교 글(/97)을 발행·복구하고, 재테크용 새 티스토리 「부자의첫걸음」(richfirststep.tistory.com)과 3개 카테고리를 개설했다.', url: 'https://lkj7670.tistory.com/97' },
    { id: 'a105', date: '2026-12-03', cat: '물류', title: '📦 12월 4일 진천센터 입고 전표 3종 정리 (272PLT·12,195박스)', note: '이동량·푸드웨어 입고예정·출고예정(입고분) 3장을 방·렉 위치별로 합산했다. 신규 코드 221763과 기준표·적치로케이션 차이 2건을 짚어 현장 확인을 남겼다.' },
    { id: 'a104', date: '2026-12-03', cat: '공모전·문서', title: '🏫 디지털 학원 출시·외국인 홍보 보고서(2,513줄) & 드론관제사 검증', note: '학원법·원격평생교육시설 신고·체류외국인 유입 전략을 11장 보고서로 정리했다. 국민평생교육원 드론관제사 1급은 등록 민간자격(발급비 8~9만 원)으로 법적 조종 자격을 대신하지 못함을 확인했다.', path: 'work/digital-academy/2026-12-03-출시-조사보고서.md' },
    { id: 'a103', date: '2026-12-03', cat: '공모전·문서', title: '📘 피클 50문 50답 인터뷰 보고서 완성 & 개인 작업실 수록', note: '10개 주제 50문 50답(9,630자)을 보고서로 묶고 개인 작업실 미니앱 「자료·읽기」 탭에 전문을 실었다. 크몽 AI 창작물 기준(2026-01)상 실전 질문법 재구성 또는 일반 전자책 서점을 권했다.', path: 'work/kmong/2026-12-03-피클-50문50답-인터뷰-보고서.md' },
    { id: 'a102', date: '2026-12-03', cat: '마켓', title: '💄 핫템 뷰티 775종 대량조사 & 마켓 뷰티 시리즈 12편 완성', note: '9개 뷰티 카테고리 775종을 가격·재구매·인기 기준으로 조사하고, 마켓 보유 뷰티 상품 12편 블로그 시리즈를 새로 완성했다.', path: 'work/research/2026-12-03-뷰티-제휴상품-대량조사.md' },
    { id: 'a101', date: '2026-12-03', cat: '블로그·티스토리', title: '🌿 네이버 건강 블로그(한파·혈압 관리 5가지) 초안 완성', note: '12월 1일 질병관리청 한랭질환 감시체계 시작 보도자료 등 공식 출처 6건을 반영해 1,260자 초안을 작성했다. 발행 승인 대기 중.', path: 'work/blog/2026-12-03-건강-블로그.md' },
    { id: 'a100', date: '2026-12-03', cat: '블로그·티스토리', title: '🏛️ 티스토리 연금저축·IRP·ISA 원고 초안 완성 (8,063자)', note: '연금저축·IRP 900만 원 세액공제와 ISA 만기 전환 300만 원(공식 출처 14건, 2027 개정안 구분) 원고를 완성했다. 발행 승인 대기 중.', path: 'work/blog/2026-12-03-티스토리-국가정보.md' },
    { id: 'a99', date: '2026-12-03', cat: '블로그·티스토리', title: '🟣 네이버 파이 DEX·AMM 3편 발행 완료 (유동성 풀)', note: '제목 1번으로 전체공개 발행(224503007475)하고 공식 출처 7건·꼬리말 3건 클릭 링크와 비로그인 HTML 일치까지 검증했다.', url: 'https://blog.naver.com/lkj7670/224503007475', path: 'work/blog/2026-12-03-파이-DEX-3편.md' },
    { id: 'a98', date: '2026-12-03', cat: '웹앱', title: '📊 딜러리세상 주간 성과표 미니앱 신설 + 일요일 20시 자동 수집', note: '인기 글 TOP 5·검색어·고객 고민·다음 주 추천 주제를 한눈에 보는 주간 성과표 미니앱을 만들고, 매주 일요일 20:00 네이버·티스토리 통계와 독자 고민을 자동 수집해 갱신하도록 묶었다.', path: 'work/mini-apps/dealer-analytics/index.html' },
    { id: 'a97', date: '2026-12-02', cat: '공모전·문서', title: '📄 개인 체납 정리·생계형 소멸특례 보고서 (PDF 6쪽·원본)', note: '홈택스·건강보험공단 확정 자료를 바탕으로 시효·특례 요건·확인할 일 순서를 객관적 수치 중심으로 6쪽 PDF와 수정용 원본으로 정리했다. 세무서·공단 확인 전 선납은 보류.', path: 'work/research/2026-12-02-체납-정리-및-특례-보고서.pdf' },
    { id: 'a96', date: '2026-12-02', cat: '마켓', title: '💄 CJ ONE 통합회원 전환·올리브영 로그인 + 5곳 SEO·마케팅 진단', note: '선불폰 본인인증으로 CJ ONE 통합회원 전환과 올리브영 온라인몰 로그인을 마쳤다(큐레이터 약관 동의는 모바일 앱 전용). 같은 날 3개 AI 매뉴얼을 클론해 홈페이지·전자명함·티스토리·네이버·크리에이터샵 5곳의 긴급 Top 5 진단 보고서도 완성했다.', path: 'work/research/2026-12-02-자사사이트-SEO-마케팅-진단보고서.md' },
    { id: 'a95', date: '2026-12-02', cat: '블로그·티스토리', title: '🏠 네이버 블로그 첫 화면 — 프롤로그 카드형 대문 적용', note: '글 본문부터 보이던 첫 화면을 프롤로그 대표메뉴(글 강조형)로 바꾸고 전체보기·건강·경제적 자유 카테고리 블록이 한눈에 보이게 정리했다.', url: 'https://blog.naver.com/lkj7670' },
    { id: 'a94', date: '2026-12-02', cat: '블로그·티스토리', title: '📺 티스토리 — 《100일의 거짓말》 16부작 결말·해외반응', note: '11-29 종영한 tvN 드라마 결말·성적표·해외반응을 경성역 분위기 대표 이미지와 함께 정리해 생활정보 카테고리 전체공개 발행(애드센스 승인 전 꼬리말 2종).', url: 'https://lkj7670.tistory.com/96', path: 'work/blog/2026-12-02-100일의거짓말-티스토리.md' },
    { id: 'a93', date: '2026-12-02', cat: '블로그·티스토리', title: '🖥️ 네이버 파이 — 「파이 데스크톱 0.6.4 업그레이드 하는 방법」', note: '집 파이 노드 PC의 호라이즌 DB 마이그레이션 완료를 확인하고, 0.6.3→0.6.4 덮어쓰기 절차와 주의사항(블록체인 데이터 삭제 버튼 경고)을 개인정보 없는 대표 이미지와 함께 전체공개 발행.', url: 'https://blog.naver.com/lkj7670/224501826728', path: 'work/blog/2026-12-02-파이노드-호라이즌-업그레이드-블로그.md' },
    { id: 'a92', date: '2026-12-02', cat: '블로그·티스토리', title: '🤖 티스토리 — 「전 국민 모두의 AI, 12월 15일 오픈」 국무회의 정리', note: '국무회의 유튜브 자막 전문과 3사 서비스명(에이닷올·톡톡박사·이음큐브) 발표를 정리해 공개 발행하고, 12월 15일 출시 확인 알림도 예약했다.', url: 'https://lkj7670.tistory.com/95' },
    { id: 'a91', date: '2026-12-02', cat: '블로그·티스토리', title: '🟣 네이버 파이 — 「파이 백서, 실행으로 증명된 약속 6가지」', note: '파이 백서와 공식 실행 증거를 144문단·클릭 링크 28건·태그 6개로 정리해 전체공개 발행하고 비로그인 모바일 화면까지 검증했다.', url: 'https://blog.naver.com/lkj7670/224501592559' },
    { id: 'a90', date: '2026-12-02', cat: '블로그·티스토리', title: '🕯️ 워런 버핏 별세 속보 — 네이버·티스토리 2곳 발행', note: '별세 소식과 투자 원칙 정리를 네이버 블로그(224500900878)와 티스토리(/94)에 각각 전체공개 발행하고 비로그인·RSS까지 확인했다.', url: 'https://lkj7670.tistory.com/94' },
    { id: 'a89', date: '2026-12-02', cat: '블로그·티스토리', title: '🟣 네이버 파이 — 「파이 메인넷 지갑, 공식 업체는 12곳뿐이에요」', note: '오전 6시 파이 소식 초안을 06:33 전체공개 발행(57문단·클릭 링크 8건·태그 6개·초대코드 0건).', url: 'https://blog.naver.com/lkj7670/224500670983' },
    { id: 'a88', date: '2026-12-02', cat: '공모전·문서', title: '⚖️ 전체 작업 법적·운영상 문제점 전수 점검 (490줄)', note: '블로그·유튜브·웹앱·자동 루틴·계정 보안을 실제 파일과 라이브 화면으로 대조해 점검했다. 확인된 것: 네이버 파이 26편 초대코드는 삭제 완료, 티스토리 파이 11편은 아직 공개 상태, 블로그 프로필 소개글의 인력 공급 광고 문구가 모든 글에 노출, 옛 글 가격·초대 문구 2곳 잔존, 공개 저장소에 올라간 앱들의 잠금 수준. 코드 수정·발행·삭제·신청은 하나도 하지 않은 사전 점검 문서이며, 같은 새벽에 06:00 파이 자동 발행 지시에서 초대코드를 빼는 수정을 먼저 마쳤다.', path: 'work/research/2026-12-02-전체작업-법적-문제점-전수점검.md' },
    { id: 'a87', date: '2026-12-01', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 블로그 개설 — 순수 리뷰 첫 글 2편 발행', note: '새 네이버 아이디 dealerireview로 블로그를 열고 간판(딜러리리뷰 · 오늘 볼 만한 이야기)·소개글·카테고리 4개(드라마·예능 / 영화·OTT / 트롯·음악 / 요즘 화제)를 세팅했다. 「굿파트너 2」와 「천천히 강렬하게」 두 편을 광고·홍보·외부 링크·이미지 0건으로 전체공개 발행. 당분간 이 블로그에는 광고·제휴·초대 링크를 넣지 않기로 확정했다.', url: 'https://blog.naver.com/dealerireview/224500297338', path: 'work/blog/' },
    { id: 'a86', date: '2026-12-01', cat: '블로그·티스토리', title: '🌿 네이버 건강 — 「12월부터 약값?」 분할조제 가짜뉴스 팩트체크', note: '틱톡에서 도는 「12월부터 혈압·당뇨·고지혈증 약 타러 갈 때…」 영상을 프레임 6장으로 확인하고, 처방전 리필제 약사법 개정안(의안 2217306, 2026-03-06 발의)이 아직 국회 계류 중이며 12월 24일 시행은 비대면 진료 본사업뿐임을 공식 자료로 확인해 19:00 전체공개 발행. 태그 10개·출처 6건·꼬리말 3종 클릭 링크, 비로그인 모바일·PC·RSS로 확인.', url: 'https://blog.naver.com/lkj7670/224500109043' },
    { id: 'a85', date: '2026-12-01', cat: '블로그·티스토리', title: '🏛️ 티스토리 — 2027년 최저임금 10,700원 확정', note: '월 2,236,300원 기준으로 주휴·야간·연장수당 계산까지 정리해 09:04 생활정보 카테고리 전체공개 발행(태그 6개·꼬리말 3종). 비로그인 화면으로 확인.', url: 'https://lkj7670.tistory.com/93' },
    { id: 'a84', date: '2026-12-01', cat: '블로그·티스토리', title: '🟣 네이버 파이 — 「파이 게임 앱이 개발을 접었습니다」', note: '게임 앱 개발 중단 소식과 앱 성장 지원 제도를 공식 소식으로 엮어 07:08 전체공개 발행(카테고리 「나도 경제적 자유를 위하여」, 태그 6개, 출처·꼬리말 6링크).', url: 'https://blog.naver.com/lkj7670/224499193194' },
    { id: 'a83', date: '2026-12-01', cat: '블로그·티스토리', title: '🧹 네이버 파이 글 26편 초대코드 삭제 완료', note: '최근 파이 글 11편 + 2025년 글 15편에서 초대코드 문단·줄을 지우고 다시 발행했다. 이어 블로그 383편을 모바일 원문으로 전수 재검색해 초대코드 0건을 확인. 남은 판단 2건(가격 문구 1곳, 피클 초대 링크 1곳)은 목록으로 남겼다.', path: 'work/pi-cleanup/네이버-삭제완료.md' },
    { id: 'a82', date: '2026-12-01', cat: '웹앱', title: '🚚 물류앱 v2026-12-01b~c — 현장 서식 5종 학습·방별 담당자 휴무 분담', note: '11-30 재고표 4장·코스트코 가안표·A/B방 화이트보드·배차 지시서 2장·입고 기록지를 AI에 학습시켜 실제 사진 10장 전수 인식 통과. 11-30 재고 26품목 66줄(1,236PLT·49,032BOX) 검산 일치, 상단 「말로 의견 보내기」 버튼 추가. 기준표 위치 2건 수정(212037→B05-0901, 130111→B06-0301)과 A~I방 담당자·휴무 시 분할 배분 화면까지 배포.', url: 'https://lkj7670.github.io/Dealer-studio/logistics.html', path: 'work/logistics/rack-helper/' },
    { id: 'a81', date: '2026-12-01', cat: '유튜브', title: '🎬 유튜브 「우리동네사장」 19분 31초 구간별 정밀 분석', note: '자막 전문 211줄을 17개 구간으로 나눠 보고 418줄 보고서·팩트체크 14건을 만들었다. 「드라마 잘라 월 3,500만 원」은 실제로 무료강의→57만 원 책→유료 과정으로 이어지는 판매 퍼널이고, 클립 짜깁기·필터 우회는 재사용 콘텐츠 정책과 2027-02-01 개편·국내 판례상 채널 정지 위험이 크다는 결론. 대신 옮겨 쓸 수 있는 안전한 원리 3개(소재·타깃 분리, 1.5초 훅·감정 자막, 내 롱폼 자동 컷)를 추렸다.', path: 'work/research/2026-12-01-youtube-IlTJsXLpbDM.md' },
    { id: 'a80', date: '2026-12-01', cat: '마켓', title: '🛒 쿠팡 파트너스 판매전략 회의 — 0원인 이유는 유입', note: '본인인증 뒤에도 제휴 글 0편인 상태를 숫자로 진단(하루 방문 17~20명·월 600회 → 월 1만 원 최소선에는 제휴 글 조회 월 1만 회 필요). 12월은 냉동창고 현직 경험 + 겨울 방한 소재로 검색에 걸리는 글 12~20편을 쓰는 순서로 정리. 레몬즙 초안은 검색 1페이지가 협찬 글로 차 있어 보류.', path: 'work/coupang-partners/2026-12-01-쿠팡파트너스-판매전략-회의.md' },
    { id: 'a79', date: '2026-12-01', cat: '공모전·문서', title: '📜 폐업 소상공인 재기 지원 — 국회 국민동의청원 초안', note: '세금 체납·신용정보 때문에 새 출발이 막히는 구조를 바꾸는 청원문 3,059자(분야 재정/세제/금융/예산)와 공유용 홍보글 2종. 중복 청원 0건 확인, 공개 전 찬성 100명이 필요하다는 안내 포함. 등록은 본인 인증 후 직접.', path: 'work/petition/2026-12-01-폐업소상공인-재기지원-청원초안.md' },
    { id: 'a78', date: '2026-11-30', cat: '웹앱', title: '🚚 물류앱 v2026-11-30i~k — 자가점검 64토큰·제품명 방 자동 인식·물류표 3종 AI 학습', note: '① 자가점검 출력이 8토큰에서 잘려 멀쩡한 모델까지 고장 처리되던 문제를 64토큰으로 고치고 유통기한 카드 입력 칸을 넣었다. ② 제품명 A)/B) 접두를 읽어 미들록 품목도 적치 방·요약·코스트코 출고로 묶이게 했다. ③ 이동량·출고예정·푸드웨어 입고예정 표 3종을 AI에 학습시켜 최신 열만 읽고 출고·피킹도 위치를 채우게 했으며, 기준표 636개 전체 복원 파일을 만들었다. 실사 사진 3장 API 20/20·앱 23/23 통과.', url: 'https://lkj7670.github.io/Dealer-studio/logistics.html', path: 'work/logistics/rack-helper/' },
    { id: 'a77', date: '2026-11-30', cat: '마켓', title: '📱 본인 명의 선불폰 개통 + 쿠팡 파트너스 본인인증 + 유튜브 전화번호 인증', note: '그동안 없던 본인 명의 회선을 선불 유심으로 개통해, 쿠팡 파트너스 본인인증(KMC)과 유튜브 채널 기능 자격(전화번호 확인)을 한 번에 통과했다. 다음 단계로 매달 충전 알림을 걸었다. 새 네이버 리뷰 계정은 인증 문자가 오지 않아 다음 날 재시도. 번호·인증값은 공개 페이지에 적지 않는다.', path: 'work/' },
    { id: 'a76', date: '2026-11-30', cat: '웹앱', title: '🍀 쉬운비서 하루 — 70대 이상 개편 설계안 (설계만, 검토 대기)', note: '첫 화면 16곳 → 큰 버튼 6개, 가장 작은 글씨 11.4px → 22px 이상, 국가·사회 도움을 조건표 대신 말로 4문답으로 바꿔 결과에 금액·시기·담당 전화까지 담는 안. 복지 정보는 AI가 지어내지 않고 공식 카달로그에서 규칙으로 고르게 했다. 앱 코드는 한 줄도 고치지 않았다.', path: 'work/senior-app/하루-70대이상-개편-설계안-2026-11-30.md' },
    { id: 'a75', date: '2026-11-30', cat: '블로그·티스토리', title: '📶 네이버 — 4인 가족 U+ 결합·기변, 공짜폰 조건만 보면 통신비가 오른다', note: 'LG U+ 공식 안내 6곳(투게더 결합·참 쉬운 가족 결합·선택약정·청소년 할인 종료 공지·플러스플랜130·인터넷 결합)을 대조해 18:52 전체공개 발행. 표 2개를 카드형 목록으로 바꾸고 테그 8개·클릭 링크 9건, 개인정보·금지어 0건.', url: 'https://blog.naver.com/lkj7670/224498619658', path: 'work/blog/publish-2026-11-30-uplus/' },
    { id: 'a74', date: '2026-11-30', cat: '블로그·티스토리', title: '🏛️ 티스토리 — 자진퇴사해도 실업급여? 2026년 인정 사유 10가지', note: '고용보험법 시행규칙 별표 2의 정당한 이직 사유 13개 호를 10가지로 묶어 2026년 11월 기준 공식 자료로 정리해 발행.', url: 'https://lkj7670.tistory.com/92', path: 'work/blog/2026-11-30-발행증빙/' },
    { id: 'a73', date: '2026-11-30', cat: '웹앱', title: '🤖 AI 군단 연결창구 — OpenRouter 무료 AI 동시 비교', note: 'OpenRouter 키(sk-or-...) 하나로 무료 모델 최대 40개를 불러와 같은 질문을 여러 AI에게 동시에 보내고 답을 나란히 비교하는 도구. 클로드 제작 원본, 작업실 비밀번호 잠금 적용(비공개).', url: 'https://lkj7670.github.io/Dealer-studio/ai-gateway.html', path: 'work/archive/ai-gateway-2026-11-30.html' },
    { id: 'a72', date: '2026-11-29', cat: '공모전·문서', title: '🤖 노션 AI 사단 본부 첫 화면 개편', note: '맨 위 「한 줄 지시칸」 + 지금 진행 중인 일 + 결정 대기 4개만 남기고, 옛 보고서·편성표·프롬프트 70블록은 하위 페이지 「지난 기록·프롬프트」로 옮겨 보관했다. 「나의 공간」에는 사단 본부·작업실·와작 바로가기 3개를 위로 올렸고, 사주·명리 33회차 지시서도 이 본부에 연결했다.', url: 'https://app.notion.com/p/AI-42178fe6d7a18123b6aee8c15f9fa843', path: 'work/notion/' },
    { id: 'a71', date: '2026-11-29', cat: '블로그·티스토리', title: '🌿 네이버 건강 — KIST 치매 「뇌 청소」 연구 정리', note: 'YTN 보도를 KIST 보도자료(2026-09-15)와 원논문(Signal Transduction and Targeted Therapy, DOI 10.1038/s41392-026-02789-z)까지 대조해 3,482자로 발행. 생쥐 실험 단계라 「치료·완치」 표현 0건, 퀴놀린산이 먹는 영양제가 아니라는 점을 분명히 적었다.', url: 'https://blog.naver.com/lkj7670/224497396772', path: 'work/blog/' },
    { id: 'a70', date: '2026-11-29', cat: '블로그·티스토리', title: '🏠 티스토리 전월세 비상 대응 가이드 (세입자 편)', note: 'MBC 보도(2023년 전셋값 저점 계약 4년 만기)를 국토부·HUG·LH 공식 자료 18건과 묶어 발행. 표 6개·클릭 링크 24개·태그 7개, 첫 발행이 빈 본문으로 올라간 것을 8분 만에 재발행해 고쳤다.', url: 'https://lkj7670.tistory.com/90', path: 'work/blog/' },
    { id: 'a69', date: '2026-11-29', cat: '블로그·티스토리', title: '🌍 주간 파이 세계 뉴스 1호 + 상품글 6편 핫템 링크', note: '11-29 09:00 일요 연재 1회차 발행(전체공개·본문 5,366자·공식 원문 25곳). 앞서 올린 상품 글 6편에는 「▶ 핫템 플레이스에서 보기」 링크를 넣어 화면에서 확인했다. 본문 공식 주소는 아직 글자 상태 — 다음 네이버 로그인 때 클릭 링크로 걸 수 있다.', url: 'https://blog.naver.com/lkj7670/224496934344', path: 'work/blog/' },
    { id: 'a68', date: '2026-11-29', cat: '웹앱', title: '🏢 YL솔루션 「와작」 작업장 — 할 일·자료실 한 화면', note: '「해야 할 일」을 21개 카드로 재편하고 자료실에 앱스토어 출시 가이드(구글 25달러 1회·애플 99달러/년, D-U-N-S·조직 계정), 회사 도메인·메일 가이드(등록대행자 15곳·DNS·메일 8종·함정), 앱 7종 쉬운 사용 설명서, 법인 할 일 57개 총정리를 올렸다. 등록면허세는 평택 고덕면 기준 12,000원으로 바로잡았다.', url: 'https://lkj7670.github.io/yl-solution/studio.html', path: 'work/yl-solution-site/' },
    { id: 'a67', date: '2026-11-29', cat: '웹앱', title: '🏢 YL솔루션 사내앱 — 2단계 직급·개인 PIN + 「← 이전으로」', note: '사장·부장·과장·대리·사원 5직급 → 이름 → 사람별 4자리 PIN(3회 오답 30초 잠금), 권한 6항목·직급 이름 편집·사원 6메뉴. 11-29 v2026-11-29a로 이름 고르기·PIN 화면과 사장 PIN 재입력 화면에 「← 이전으로」를 넣고 상단 뒤로 버튼을 키웠다. 사내용이라 주소는 적지 않는다.', path: 'work/yl-solution/' },
    { id: 'a66', date: '2026-11-29', cat: '웹앱', title: '🔮 신비의 타로 · 사주 합본 — 5개 문 포털 (78장 타로 + 만세력 사주)', note: 'tarot.html을 ① 타로 점보기 ② 내 사주·만세력 ③ 신년·월운·일진 ④ 궁합·택일·이름 ⑤ 쉬운 명리 백과 다섯 문으로 새로 지었다. 타로 78장(28.4만 자)에 사주·명리 350항목(약 65만 자)을 붙이고, 한국천문연구원 24절기·음양력 자료로 만든 만세력 엔진을 실제 만세력과 7/7 대조(양력→음력 55,152일 불일치 0). 내 사주는 폰에 여러 명 저장·전환되고, 390·1280 화면에서 오류·가로 넘침 0.', url: 'https://lkj7670.github.io/Dealer-studio/tarot.html', path: 'work/saju/verify/README.md' },
    { id: 'a65', date: '2026-11-29', cat: '웹앱', title: '📊 딜러리 쉬운표 — 음성·사진 인식·엑셀 파일(.xlsx) 저장·열기', note: '말로 시키기·Gemini 사진 인식·서식 6종·.xlsx/CSV 양방향 주고받기. 상표 안전한 이름으로 변경(옛 딜러리 쉬운엑셀)·법적검토 반영(AI 표시·보안표식·워터마크·발급코드·저작권 표기).', url: 'https://lkj7670.github.io/Dealer-studio/easy-sheet.html', path: 'work/dealer-studio/easy-sheet.html' },
    { id: 'a62', date: '2026-11-29', cat: '웹앱', title: '🧮 일급계산기 v2026-11-28h — 직군 6종·언어순화·프리랜서 인센티브·일용소득세', note: '첫 화면 직군 6종·언어순화, 프리랜서 기본급·매출 인센티브·공제 6종 연동·근무시간 예시 5종, 일용소득세 2.97%·법적 고지·워터마크·발급코드 적용.', url: 'https://lkj7670.github.io/Dealer-studio/daily-pay.html', path: 'work/daily-pay/' },
    { id: 'a63', date: '2026-11-29', cat: '웹앱', title: '🧾 입금대장(관리자용) — 급여명세서 법정 필수항목·보안표식 보완', note: '임금 지급일·지급/공제 항목별 계산방법과 근거·한 장 A4 인쇄 모드·워터마크·발급코드·저작권 표기 적용(관리자 전용이라 주소 미노출).', path: 'work/daily-pay/' },
    { id: 'a64', date: '2026-11-28', cat: '공모전·문서', title: '⚖️ YL솔루션 앱 사업 법적검토·실행보고서·도용방지·역직구 검토', note: '앱 사업 법적검토(29항목·초안 6종), 사업자·법률·보안 실행 보고서, 도용 방지 조사(배포대장·canary), 해외 역직구 및 앱 이름·상표 법적검토 완료', path: 'work/yl-solution/' },
    { id: 'a54', date: '2026-11-28', cat: '웹앱', title: '🍀 쉬운비서 하루 v10 — 취미·트렌드·어른 SNS 한 화면 개편', note: '오늘의 트렌드 카드·말로/글로/사진 설명·취미 6종·요즘 유행/스타일·취미 쇼핑·모임/취미 커뮤니티(사진 올리기·좋아요·댓글). 모바일 한 화면 스크롤 0, 개인정보·파이 0건.', url: 'https://lkj7670.github.io/Dealer-studio/haru/', path: 'work/senior-app/' },
    { id: 'a55', date: '2026-11-27', cat: '웹앱', title: '🔮 신비의 타로 78장 — 스토리·조합 풀이 심화 라이브', note: '한 줄 질문 입력과 원소·아르카나·숫자·궁정·정역 8패턴 기반 3문단 연결 스토리텔링. 474,740조합 전수 검사 통과, 작업실 메인 카드 연결 완료.', url: 'https://lkj7670.github.io/Dealer-studio/tarot.html', path: 'work/tarot/' },
    { id: 'a56', date: '2026-11-27', cat: '웹앱', title: '🧮 일급계산기 v2026-11-27.4 — 메인 달력·퇴사합니다 탭·상단 새로고침', note: '일일 기타 수당 3.3%·4대보험 공제 반영, 메인 달력 날짜 클릭 상세 펼침, 7번째 탭 「퇴사합니다」(사직서·저축 도장·클룩 연결), 상단 공유 옆 🔄 새로고침 버튼 배치.', url: 'https://lkj7670.github.io/Dealer-studio/daily-pay.html', path: 'work/daily-pay/' },
    { id: 'a57', date: '2026-11-27', cat: '블로그·티스토리', title: '📝 네이버 블로그 무료 앱 자랑·설명서 2편 발행', note: '일급계산기(224495195306)와 신비의 타로(224495205238) 사용 설명서 전체공개 발행. 앱 클릭 링크·스크린샷·태그 6개씩 익명 페이지 검증 완료.', url: 'https://blog.naver.com/lkj7670/224495195306', path: 'work/blog/' },
    { id: 'a58', date: '2026-11-27', cat: '블로그·티스토리', title: '🏛️ 티스토리 연말정산·국민내일배움카드 2편 발행', note: '/88 연말정산 미리보기, /89 국민내일배움카드(고용24·2026-39호 고시 검증) 전체공개 및 RSS 확인 완료.', url: 'https://lkj7670.tistory.com/89', path: 'work/blog/' },
    { id: 'a59', date: '2026-11-27', cat: '블로그·티스토리', title: '🟣 네이버 블로그 파이 지갑 보안·런치패드 2편 발행', note: '파이 지갑 보안(224494454449)과 런치패드·DEX(224494474671) 2편 전체공개 발행 완료.', url: 'https://blog.naver.com/lkj7670/224494454449', path: 'work/blog/' },
    { id: 'a60', date: '2026-11-27', cat: '웹앱', title: '🎨 물류앱 화면 깔끔 정리 & 사진 이어 담기 배포', note: '흰 바탕·파랑 단일 강조색 통일, 사진 한 장씩 이어 담기 및 모두 비우기 추가. 테스트 4종 전원 통과.', url: 'https://lkj7670.github.io/Dealer-studio/logistics.html', path: 'work/logistics/rack-helper/' },
    { id: 'a44', date: '2026-11-27', cat: '웹앱', title: '🍻 딜러리의 자동 더치페이 — 3모드 라이브', note: '영수증 정산(사진·텍스트·샘플, 술 마신 사람만 빼기)·메뉴판 취합(식당 주문 수량까지)·해외여행(5개 통화) 3모드. 단일 HTML 77KB, 라이브 파일이 로컬과 바이트 일치(HTTP 200).', url: 'https://lkj7670.github.io/Dealer-studio/dutch-pay.html', path: 'work/dutch-pay/' },
    { id: 'a45', date: '2026-11-27', cat: '웹앱', title: '🧮 일급계산기 — 15개국 다국어 · 달력 개편 · 소리샘 연결', note: '헤더·설정·잠금화면 세 곳에서 15개 언어 즉시 전환(419문장×14개 언어 내장 사전, 외부 요청 0). 달력은 근무일마다 하루 금액·오늘 배지·요약 바(공제/실수령). 테스트 78/78 + 기존 8종 전부 통과, 라이브 678,994바이트 로컬 일치.', url: 'https://lkj7670.github.io/Dealer-studio/daily-pay.html', path: 'work/daily-pay/' },
    { id: 'a46', date: '2026-11-27', cat: '웹앱', title: '🧾 입금대장(관리자용) — 달력 개편 · 인원별 보기 · 소리샘 연결', note: '인원 선택 바(전체 또는 직원)로 그날 전원 합계와 그 사람 금액만 보기, 달력 아래 요약 바가 직원별로 즉시 바뀐다. 관리자 화면이라 작업실에는 주소를 적지 않는다(급여 앱 카드에서 열기).', path: 'work/daily-pay/' },
    { id: 'a47', date: '2026-11-27', cat: '웹앱', title: '🌟 딜러리세상 메인 포털 오픈 — 앱과 채널을 한 곳에', note: '무료 앱 3종(일급계산기·더치페이·타로 곧 공개)과 채널 6곳, 소리샘·제휴 고지. 단일 HTML 33,839바이트, PC·모바일 콘솔 오류 0·가로 넘침 0.', url: 'https://lkj7670.github.io/dealerisesang/', path: 'work/dealerisesang-web/' },
    { id: 'a48', date: '2026-11-27', cat: '웹앱', title: '🏢 주식회사 와이엘솔루션 공식 홈페이지 오픈', note: '인력 도급·아웃소싱 B2B. 인력을 맡기면 입금대장 급여·명세서 관리를 무료 지원한다는 점을 전면에. 대표 전화·도급 문의 폼 연결, 단일 HTML 46,495바이트, 오류 0.', url: 'https://lkj7670.github.io/yl-solution/' },
    { id: 'a49', date: '2026-11-27', cat: '웹앱', title: '🪪 전자명함에 직원용 급여 앱 소개 링크 추가', note: '명함 안 「딜러리 급여 앱」 카드에서 일급계산기로 바로 이동. 라이브 페이지에서 링크 확인.', url: 'https://lkj7670.github.io/Dealer-card/' },
    { id: 'a50', date: '2026-11-27', cat: '웹앱', title: '🔮 타로 78장 풀이 자료 수집 완료 — 앱 제작 대기', note: '메이저 22장 + 마이너 56장(완드·컵·소드·펜타클 각 14장)을 같은 형식으로 정리해 8개 파일로 모았다. 사단 4명이 나눠 맡았고, 다음은 앱 화면과 해석 조합이다.', path: 'work/tarot/' },
    { id: 'a51', date: '2026-11-27', cat: '유튜브', title: '🎬 차 안 김밥·짜파게티 50초 다큐 쇼츠 (1차 시안)', note: '1080×1920 30fps 50.0초, 선희 톤 내레이션·BGM·자막. 원본 4K를 브라우저로 캡처해 움직임·현장음이 빠진 1차 시안 — 1080p 원본을 받으면 같은 구성으로 다시 뽑는다.', path: 'work/yt-edit/차안-김밥짜파게티-다큐쇼츠.mp4' },
    { id: 'a52', date: '2026-11-26', cat: '공모전·문서', title: '📑 YL솔루션 급여 앱 사업계획서 (15쪽 PDF)', note: '표지+본문 14쪽+부록 3개. 시장·경쟁·수익모델·3년 시나리오·구글 플레이 출시 절차·법적 행정·30일 체크리스트까지, 출처 9건 부록.', path: 'work/daily-pay/YL솔루션-급여앱-사업계획서.pdf' },
    { id: 'a53', date: '2026-11-26', cat: '공모전·문서', title: '📊 급여 앱 광고 수익 사업효과 PPT (28장)', note: '직원용(B2C)·관리자용(B2B) 두 제품을 나눠 광고 수익 구조와 3시나리오를 정리. 16:9 PPTX 28장 + PDF, 네이티브 차트 3개.', path: 'work/daily-pay/YL솔루션-광고수익-사업효과-PPT.pptx' },
    { id: 'a39', date: '2026-11-22', cat: '유튜브', title: '「딜러리세상 파이」 1호 공개 — 휴대폰 하나로 시작된 파이', note: '07:43 공개 업로드. 새 채널 @dealerisesangpi. 설명란 링크를 클릭 링크로 만들려면 스튜디오 전화번호 1회 인증이 남았다.', url: 'https://youtube.com/shorts/3jnsXp6Q5mw' },
    { id: 'a40', date: '2026-11-22', cat: '블로그·티스토리', title: '[긴급] 사칭피싱주의 — 액시스 가짜 에어드랍', note: '06:59 발행·전체공개. 가짜 주소 50개 목록과 공식 4종 비교, 업비트 1시간봉. 태그 10개.', url: 'https://blog.naver.com/lkj7670/224486687654', path: 'work/axis-phishing-2026-11-22/published-post.md' },
    { id: 'a41', date: '2026-11-22', cat: '마켓', title: '클룩(Klook) 제휴 파트너 개통 — AID 144466', note: 'KRW 정산 · 사이트명 Dealers World · 커미션 최대 5%. 제휴 링크 8종 발급. 정산 계좌·세금 정보는 미입력(매월 8일까지).', url: 'https://affiliate.klook.com/', path: 'work/klook/affiliate-links-2026-11-22.md' },
    { id: 'a42', date: '2026-11-22', cat: '마켓', title: '🎟️ 티켓·예약·이용권 핫템 예시관 신설 (15개)', note: '컬렉션 ID 1019908935411136. 대학로 연극 23%·18%, 뮤지컬 18%. 샵 등록 424 → 439개.', url: 'https://cshop.naver.com/dealerisesang?c=1019908935411136', path: 'work/ticket-reservation-2026-11-22/보고서-티켓예약관-2026-11-22.md' },
    { id: 'a43', date: '2026-11-22', cat: '웹앱', title: '전자명함 명함 시안 — 로열 네이비 & 민트 확정', note: '2번안을 골라 전자명함 안 명함 이미지로 반영. 로컬 완성(사이트 zip 대기).', path: 'work/business-card/designs/card_2_navy_mint.png' },
    { id: 'a01', date: '2026-11-22', cat: '웹앱', title: '딜러리세상 작업실 — 4탭 재구성', note: 'AI 사무실 현황(축·자동 루틴)과 보관실 신설. 저장 키 v1→v2 자동 이전, 캐시 v6.', url: 'https://dealerisesang-studio.netlify.app', path: 'work/dealer-studio/' },
    { id: 'a02b', date: '2026-11-22', cat: '마켓', title: '크리에이터샵 10개 관 전체 물갈이 — 361→413개', note: '무료배송·1~3만 원대 기준으로 10관 전부 교체. 신규 14개 등록, 관 연결 427건.', url: 'https://cshop.naver.com/dealerisesang', path: 'work/creator-shop/2026-11-22/물갈이-결과-2026-11-22.md' },
    { id: 'a38', date: '2026-11-22', cat: '마켓', title: '남은 2관(재테크·가전) + 못산템 순서 마무리', note: '재테크 유료배송 8개·가전 소모품 6개를 무료배송 액세서리로 교체하고, 못산템 1~3번째에 1~3만 원대 진입템을 올렸다.', path: 'work/creator-shop/2026-11-22/남은-2관-순서-완료-결과-2026-11-22.md' },
    { id: 'a03', date: '2026-11-21', cat: '웹앱', title: '엄마의 잔소리 스케줄표 — 계산기·가계부 추가', note: '할인·단가 비교 계산기와 저축률·비상금·투자 여력 점검. 가계부 검사 93/93.', url: 'https://eomma-nag.netlify.app', path: 'work/fun-apps/mom-nag/' },
    { id: 'a04', date: '2026-11-21', cat: '웹앱', title: '딜러리세상 작업실 최초 배포 (3탭)', note: 'AI 사무실·작업 보드·매뉴얼, 모션 26종, 공모전 16건. 로컬·라이브 58/58 통과.', url: 'https://dealerisesang-studio.netlify.app' },
    { id: 'a05', date: '2026-11-21', cat: '웹앱', title: '시니어 앱 v9 — 팬·쇼핑 탭 (52화면)', note: '하단 5번째 탭에 인물 스케줄·쇼핑관 연결. 콘솔 오류 0건으로 헤드리스 검사 완료.', path: 'work/senior-app/index.html' },
    { id: 'a06', date: '2026-11-20', cat: '웹앱', title: '전자명함 DEALER LEE\u2019S WORLD 배포', note: '다크 럭셔리 골드 1번안. 8개 채널 링크·연락처 저장(.vcf)·QR·후원 블록 포함.', url: 'https://dealer-lees-world.netlify.app', path: 'work/digital-card/card-1-black-gold.html' },
    { id: 'a07', date: '2026-11-19', cat: '웹앱', title: '시니어 앱 v8 — 반려동물 챙기기·자랑하기', note: '사람 챙기기와 같은 저장소를 써서 홈 「오늘 할 일」에 함께 뜬다.', path: 'work/senior-app/index-v8.html' },

    { id: 'a08', date: '2026-11-21', cat: '유튜브', title: '딜러리세상 파이 채널 개설', note: '프로필·배너·소개문·키워드·차단어 설정 완료. 매일 파이 스토리 연재 준비.', url: 'https://www.youtube.com/channel/UClViYzluay2NCENqKBf0e9Q' },
    { id: 'a09', date: '2026-11-20', cat: '유튜브', title: '딜러리세상 1호 「이거 모르면 매달 3만 원 그냥 나갑니다」', note: '선희 목소리·한국어 자막. 구독 8명 상태에서 조회 594회까지 올랐다.', url: 'https://youtube.com/shorts/zjlCqjnCN7w' },
    { id: 'a10', date: '2026-11-20', cat: '유튜브', title: '「커피 한 잔이 새벽 2시까지 남는 이유」', note: '카페인 반감기 5시간. 대한수면의학회·FDA·식품안전나라 근거를 설명란에 달았다.', url: 'https://youtube.com/shorts/j02u3xNSytA' },
    { id: 'a11', date: '2026-11-20', cat: '유튜브', title: '「12월 선물, 5만 원대 홍삼진건 40ml 30포」', note: '대가성 문구를 설명 첫 줄에. 건강관·샵 전체 링크 연결.', url: 'https://youtube.com/shorts/kWelX53zQQE' },
    { id: 'a12', date: '2026-11-20', cat: '유튜브', title: "Dealer's World 1호 영어 쇼츠 공개", note: '해외 전용 채널 첫 영어 영상. 09:00 예약대로 공개 확인.', url: 'https://youtube.com/shorts/7__FeQ9x6TI' },
    { id: 'a13', date: '2026-11-20', cat: '유튜브', title: '틱톡 미스터리 1호 — 퉁구스카 대폭발', note: 'NASA·Boslough 근거와 해시태그 7개. 같은 소재 반복 금지 원칙 적용.', url: 'https://www.tiktok.com/@dyrji44gvaq9/video/7710027093597375796' },
    { id: 'a14', date: '2026-11-20', cat: '유튜브', title: '유튜브 15편·틱톡 영상 샵 고정댓글 완료', note: '기존 초대코드 댓글은 살리고 샵 소개 + 대가성 문구를 합쳐 고정.', path: 'work/shop-pinned-comments/2026-11-20/고정댓글-결과.md' },
    { id: 'a15', date: '2026-11-19', cat: '유튜브', title: "Dealer's World 채널 개설", note: '해외 전용 유튜브. 11-21 한국 소개 주제로 방향 확정.', url: 'https://www.youtube.com/channel/UCXdmTvRav7u54Ot9aKLC1MQ' },

    { id: 'a16', date: '2026-11-21', cat: '블로그·티스토리', title: '[주간 파이 글로벌 #01] 첫 서밋 3일, 개발자 도구는 늘고 파이는 최저', note: '매주 토요일 연재 1호. 5단 포맷 + 요약표 + 후원 블록.', url: 'https://blog.naver.com/lkj7670/224485587621' },
    { id: 'a17', date: '2026-11-21', cat: '블로그·티스토리', title: '[주간 액시스 #01] 첫 보상과 첫 물량이 겹친 토요일', note: '티스토리 연재 1호. 카테고리 없음으로 올라가 「경제」 이동 여부만 남음.', url: 'https://lkj7670.tistory.com/85' },
    { id: 'a18', date: '2026-11-21', cat: '블로그·티스토리', title: '파이코인 서밋 가이드 — 니콜라스 박사가 보여준 10분 AI 앱 만들기', note: '영상 3개·전자명함 클릭 링크, 용어 10개 풀이. 피클 언급 없이 발행.', url: 'https://blog.naver.com/lkj7670/224485604011' },
    { id: 'a19', date: '2026-11-20', cat: '블로그·티스토리', title: '액시스로보틱스 1주일 소식 정리', note: '글로벌 로보틱스 동향 + 온체인 데이터 각도. 발행 확인 완료.', url: 'https://blog.naver.com/lkj7670/224485133602' },
    { id: 'a20', date: '2026-11-20', cat: '블로그·티스토리', title: '공지 — 딜러리세상 크리에이터샵, 정품만 모은 열 개의 관', note: '본문 글자는 그대로 두고 샵 링크 11개만 클릭 링크로 걸어 상단 고정.', url: 'https://blog.naver.com/lkj7670/224484312509' },
    { id: 'a21', date: '2026-11-20', cat: '블로그·티스토리', title: '몽벨 튜브테크 자켓 실물 후기', note: '직접 찍은 사진 + 새 말투 후기. 아웃도어관 상품으로 연결.', url: 'https://blog.naver.com/lkj7670/224484551132' },
    { id: 'a22', date: '2026-11-19', cat: '블로그·티스토리', title: '갤럭시 버즈 코어 후기', note: '가전·모바일관 연결. 실물 사진 기반 후기 방식의 첫 적용.', url: 'https://blog.naver.com/lkj7670/224483828360' },
    { id: 'a23', date: '2026-11-19', cat: '블로그·티스토리', title: '4컷 만화 — 생활 필수소비관 이야기', note: '생활관 연결. 글천개 문체로 리라이팅해 발행.', url: 'https://blog.naver.com/lkj7670/224483649266' },
    { id: 'a24', date: '2026-11-18', cat: '블로그·티스토리', title: '파이네트워크 시리즈 ① 가입부터 첫 채굴까지', note: '7편 시리즈의 1편. ⑤메인넷 체크리스트·⑥KYC·⑦메인넷 이전까지 이어서 발행.', url: 'https://blog.naver.com/lkj7670/224482215394', path: 'work/pi-blog-series/' },
    { id: 'a25', date: '2026-11-18', cat: '블로그·티스토리', title: '파이네트워크 시리즈 ⑥ KYC 신청과 승인', note: '주간 연재에서 「지난 시리즈」 링크로 다시 연결한 글.', url: 'https://blog.naver.com/lkj7670/224482240308' },

    { id: 'a26', date: '2026-11-22', cat: '마켓', title: '고정댓글 2단계 동선 — 대표 영상 → 마켓', note: '믿음을 주는 대표 영상 1편으로 먼저 보낸 뒤 그 영상에서 샵으로 연결하는 구조.', path: 'work/marketing/pinned-comment-funnel-2026-11-22.md' },
    { id: 'a27', date: '2026-11-20', cat: '마켓', title: '361개 상품 전수 가격조사·최저가 비교', note: '평균 83,192원·중앙값 49,800원. 동일 상품 12개는 네이버 최저가보다 평균 6% 높았다.', path: 'work/creator-shop/price-audit-2026-11-20/가격-비교-보고서-2026-11-20.md' },
    { id: 'a28', date: '2026-11-20', cat: '마켓', title: '샵 홍보 실행안 — 가격·마케팅·체험단 진단', note: '판매 0건의 원인은 가격이 아니라 유입. 실행 순서를 정리한 문서.', path: 'work/marketing/shop-marketing-plan-2026-11-20.md' },
    { id: 'a29', date: '2026-11-19', cat: '마켓', title: '크리에이터샵 10개 관 361개 상품 확장', note: '관별 한도 확인 후 86개 → 361개로 확장 완료. 컬렉션 현황표 포함.', url: 'https://cshop.naver.com/dealerisesang', path: 'work/creator-shop/컬렉션-현황-2026-11-19.md' },
    { id: 'a30', date: '2026-11-21', cat: '마켓', title: '브랜드 커넥트 체험단 2건 신청 (글로브마크·키핀)', note: '평생이용권 29,900원형 무료 체험단. 11-23 발표 확인 대기.', path: 'work/brandconnect-2026-11-21/' },

    { id: 'a31', date: '2026-11-21', cat: '공모전·문서', title: '사랑의열매 배분사업 아이디어 제안서 (양식 채움)', note: '1,502자 + 공식 양식 HWP + 미리보기 PDF. 개인/팀·서명만 정하면 접수.', path: 'work/contests/chest-2026/제안서-양식채움.hwp' },
    { id: 'a32', date: '2026-11-21', cat: '공모전·문서', title: '엄마의 잔소리 스케줄표 사업보고서 (19쪽)', note: 'MAU 1천·1만·5만 시나리오와 수익화 단계, 권리화 순서까지 정리.', path: 'work/fun-apps/mom-nag/사업보고서-2026-11-21.md' },
    { id: 'a33', date: '2026-11-21', cat: '공모전·문서', title: '파이 해커톤 앱 1 기획서 (9대 카테고리 + 10장)', note: 'Pi Next 룰 확인분 반영. Pi App Studio 영문 주문서가 다음 단계.', path: 'work/pi-hackathon-app-1/기획서.md' },
    { id: 'a34', date: '2026-11-21', cat: '공모전·문서', title: 'ESF 3D 모션 23종 이식', note: '스타일 프롬프트 23개와 검증 스크립트. 모션 사전 탭과 연결돼 있다.', path: 'work/imported-skills/esf-3d-motion/' },
    { id: 'a35', date: '2026-11-21', cat: '공모전·문서', title: '주간 연재 1호 조사 자료 (파이 글로벌 · 액시스)', note: '본문·요약표 이미지·구간 데이터까지. 다음 회차는 회차 번호를 이어 간다.', path: 'work/weekly-series/' },
    { id: 'a36', date: '2026-11-20', cat: '공모전·문서', title: 'AI 마케팅 실무 30장 분석 → 샵 적용안', note: '영상 전체 내용을 노트로 옮기고 우리 채널·샵에 맞게 다시 정리.', path: 'work/marketing/data/' },
    { id: 'a37', date: '2026-11-22', cat: '논문·성분', title: '논문·성분 보관함 — 출처를 확인한 자료만', note: '매일 10:00 자동 누적 예정(아직 첫 실행 전). 논문 원문·성분표·공식 기준을 확인한 것만 날짜와 출처 링크와 함께 쌓습니다.', path: 'work/research-vault/' },
{ id: 'a414', date: '2026-12-27', cat: '블로그·티스토리', title: '📚 부자의첫걸음 스페셜 45편 「4칸 포트폴리오 기초」 공개 — 08:16', note: '「인플레·부채 시대, 왜 "1억 모으고 투자"는 늦을까 — 4칸 포트폴리오 기초」. 카카오 QR 1회(08:03) 뒤 08:16 공개 발행, 실제 공개 페이지 HTTP 200(80,353B) 확인. 내부 전략명·AI 언급·수익률 표현 0건. 이후 스페셜도 두 번째 비서가 자율 운영한다.', url: 'https://richfirststep.tistory.com/45' },
{ id: 'a415', date: '2026-12-27', cat: '블로그·티스토리', title: '🎬 딜러리리뷰 《사랑이 온다》 42회 게시 (13:26) — 참고 기사 37개 → 3~5개 규칙', note: 'KBS2 주말드라마 《사랑이 온다》 42회 다시보기·핵심 정리. 11:00 원고·자체 카드 2장을 전달해 13:26:42 게시(네이버 RSS 확인 · blog.naver.com/dealerireview/224532450654). 참고 기사 37개가 복붙하기 힘들다는 지적(13:27)으로 핵심 4개만 남긴 수정본을 보내고 루틴 규칙을 참고 기사 3~5개로 고정했다. 12-26 《굿파트너2》 11회도 12-26 12:27 게시 확인(224531336811).', url: 'https://blog.naver.com/dealerireview/224532450654' },
{ id: 'a416', date: '2026-12-27', cat: '유튜브', title: '🍲 한끼의 첫걸음 숏폼 4편 제육볶음(zrAxHu83ONs) 공개 — 4가지 규칙 적용', note: '08:30 공개 · 「물기 없이 15분 제육볶음! 2인분 8,400원」. 2편(순두부찌개 1,324회·평균 조회율 64%)과 3편(감바스 328회·80.5%)을 데이터로 비교해 ① 첫 문장은 가격·시간·반전 질문 ② 제목 꼬리표 제거 ③ #먹방 #Mukbang ④ 담백한 설명란의 4가지 규칙을 세웠고 4편에 적용했다. oEmbed 정상 · 12-28 05:15 1,174회.', url: 'https://youtube.com/shorts/zrAxHu83ONs' },
{ id: 'a417', date: '2026-12-27', cat: '유튜브', title: '🌏 새 영어 채널 「One Korea a Day」(@OneKoreaADay) 개설 + 1호 경복궁 17개 언어 공개 (21:00)', note: '한국 장소·문화·유물을 하루 하나씩 영어 기본 + 17개 언어로 소개하는 쇼츠 채널. 09:29 개설(기존 Korean Car Lunch는 보류). 1호 「Gyeongbokgung: $2 for Korea\'s Grandest Palace」(PuA3ikl80h4) — 글자 겹침 지적을 받아 v2로 7장 프레임 선검수(겹침 0건) 뒤 21:00 공개 · oEmbed 정상 · 12-28 05:15 58회. 2호 반가사유상은 12-28 21:00 예약(공개 전).', url: 'https://www.youtube.com/@OneKoreaADay' },
{ id: 'a418', date: '2026-12-27', cat: '유튜브', title: '📰 「딜러리세상 파이」 → 「오늘 뉴스 30초」(@todaynews30s) 리브랜딩 완료', note: '13:59~14:05 채널명·핸들·배너·설명을 바꾸고 설명란 링크를 부자의첫걸음(richfirststep.tistory.com)으로 교체(14:10). 기존 쇼츠 2개는 유지. 두 번째 비서가 맡아 12-28 아침 1호부터 매일 1편. 12-28 04:41 「뉴스를 좀 길게, 그날 많이 본 경제 뉴스 위주로 초보자에게 설명하듯이」로 90초~2분 30초 초보자 경제 뉴스 해설형으로 개편(투자 권유·단정 금지).', url: 'https://www.youtube.com/@todaynews30s' },
{ id: 'a419', date: '2026-12-27', cat: '유튜브', title: '🎬 딜러리세상 새 영상 「보쌈 한상」(_k9T9td5wMA) 자동 손보기 — 일반 댓글 「과식 후 폭풍 랩핑 중입니다 ㅎㅎ」', note: '13:31 업로드 뒤 1시간 후 자동 예약(14:45 실행) → 15:32 완료. 제목 「50대 물류알바의 일요일 차 안 점심, 보쌈과 메추리알장조림에 배추쌈·오이·김치」 · 챕터 20·해시태그 15·태그 70(484/500자)·영어·일본어 제목·설명·썸네일 「보쌈 한상」·담백한 고정 댓글 1줄. 소유권 주장·수익 창출 제한 없음. 고정 댓글은 그대로 두고 일반 댓글 1개 등록. 12-28 05:15 3,400회.', url: 'https://youtu.be/_k9T9td5wMA' },
{ id: 'a420', date: '2026-12-27', cat: '유튜브', title: '🍚 「오늘의 밥상 한 줄 상식」 일반 댓글 4편 게시 — 동의보감 탕액편 원문 + 현대 영양 한 줄', note: '보쌈·배추쌈(_k9T9td5wMA)·두부조림(pdpCzj6DQ54)·라면·무말랭이(bFotzXoS6os)·무생채·두부조림(3LlyuKtJDV8) 4편에 게시(17:09). 동의보감 탕액편 원문은 위키문헌·농촌진흥청·한국전통지식포탈 교차 확인분만 적었고 치료·예방 단정 없이 일반 식생활 참고 톤. 같은 결의 고전 후보는 본초강목·산림경제·식료본초. 나머지 9편은 원하실 때.', url: 'https://youtu.be/_k9T9td5wMA' },
{ id: 'a421', date: '2026-12-27', cat: '유튜브', title: '📈 유튜브 저녁 성적표 — 두부조림 한상 2만 돌파 · 구독자 149명 (12-28 05:15)', note: '12-27 21:10: 두부조림 한상 pdpCzj6DQ54 21,625회(2만 돌파) · 시래기 한상 aQmvywSISdE 5,086회 · 보쌈 한상 843회 · 왕뚜껑 제육 54NnZKp6sEE 5,729회 · 라면·계란말이 bFotzXoS6os 13,158회 · 구독자 111명(15:32 · 전날 79명에서 +32). 12-28 05:15 직접 확인: pdpCzj6DQ54 29,320회 · aQmvywSISdE 6,492회 · _k9T9td5wMA 3,400회 · 54NnZKp6sEE 6,018회 · bFotzXoS6os 13,494회 · 3LlyuKtJDV8 5,710회 · 구독자 149명 · 영상 39개.', url: 'https://www.youtube.com/channel/UC_I4_myPuOysdBNDmAgwPFg' },
{ id: 'a422', date: '2026-12-27', cat: '공모전·문서', title: '🎬 「쇼츠 성공하는 방법」 6인 조사 6/6 → 실전 적용 규칙 v1 · 안전 운영 5대 수칙', note: '6파트(스토리·제작·정책·수익화·중장년·업로드 리듬) 3,097줄을 교집합으로 압축한 30줄 규칙. 30~60초 고정·첫 1~2초 훅·16초 안 첫 보상·Safe Zone 840×960(상 288·하 672·좌 48·우 192px)·자막 70~75px·BGM -18~-20dB·제목 앞 15~25자·해시태그 3~5개·정지 슬라이드 금지. AI를 썼다는 이유만으로 삭제되지는 않지만 같은 계정 채널의 연쇄 해지·대량 양산·건강·금융 단정이 위험 → 5대 수칙(채널당 하루 1편 이하·같은 음악·틀 복붙 금지·사실적 AI는 Studio 「AI 사용」 체크·건강·금융 단정 금지·반복 QR 최소화). 「하루 1편 상한」은 유튜브 공식 규정이 아닌 우리 자체 예방 기준.', path: 'work/team-intel/2026-12-27/shorts-success/실전-적용-규칙-v1.md' },
{ id: 'a423', date: '2026-12-27', cat: '공모전·문서', title: '📈 2027-02-01 유튜브 수익창출 기준 2배 상향 확인 — 1/31까지 본채널 4,000시간·구독자 1,000명', note: '유튜브 공식 발표 원문 확인. 2027-01-31까지는 구독자 1,000명 + 롱폼 4,000시간(또는 쇼츠 1,000만 조회/90일), 2027-02-01부터는 8,000시간(또는 쇼츠 2,000만 조회)이고 쇼츠 광고 수익은 매달 최근 90일 유효 조회 1,000만 회 유지가 조건. 그래서 1월 31일 전 본채널(롱폼) 통과가 1순위 — 쇼츠 3채널을 유입 엔진으로 연결한다(12-26 기준 본채널 최근 28일 347.1시간).' },
{ id: 'a424', date: '2026-12-27', cat: '공모전·문서', title: '🎬 쇼츠 협업 시작 — 스토리 대본 × 제작·업로드, 시범 편 대본 2편', note: '21:04 역할 분담 — 한 명은 소재·팩트체크·스토리 대본·다국어 번역, 두 번째 비서는 영상 편집·안전 영역 선검수·업로드·22:00 보고. 3대 기준: 한끼·One Korea a Day는 전날 밤 대본 → 다음 날 아침 제작, 오늘 뉴스 30초는 당일 08:40~09:00 대본 → 낮·저녁 업로드. 시범 편 대본 2편 도착 — 한끼 동태찌개 145줄(40초·8컷), One Korea a Day 332줄(17개 언어). 0초 화면 규칙 절충안(0~0.8초 무텍스트 움직이는 장면 → 0.8~2.5초 2단 자막)을 총괄 승인.', path: 'work/team-intel/2026-12-27/shorts-pilot/' },
{ id: 'a425', date: '2026-12-27', cat: '공모전·문서', title: '👥 6인 전문가 체제 확정 — 매일 20:50 총괄 회의 신설 · 22:00 각자 한 일 보고', note: '총괄 아래 6인을 각각 「돈 버는 한 분야 전문가」로 정하고, 중복 6대 영역 수집을 폐지해 매일 06:20 각자 전문 분야의 성과 직결 과제 1가지를 배정한다. 매일 20:50 「6인 전문가 총괄 회의」 루틴을 새로 등록(첫 실행 12-28 20:50), 22:00 기록에 6인 각자 한 일 표를 더했다. 12-28~30 풀가동.', path: 'scheduled-actions/🏛️-매일-저녁-6인-전문가-총괄-회의/action.md' },
{ id: 'a426', date: '2026-12-27', cat: '공모전·문서', title: '📰 12-27 아침 6대 영역 종합보고서(691줄)', note: '06:20 배정 → 07:45 취합. S.6088 미서명(기한 01-01)·중국 희토류 과징금·한국은행 「2027년 통화신용정책 운영방향」 12:00 공개·키이우 공습·월요일 배당 마지막 매수일·휘발유 1,806.45원·서울 아파트 매매 2주 하락·구제역 소독 주간 연장. 팀 인텔 25개 파일·2개 폴더(23MB) 아카이브.', path: 'work/daily-briefing/2026-12-27-아침-6대영역-종합보고서.md' },
{ id: 'a427', date: '2026-12-27', cat: '공모전·문서', title: '🌙 12-27 밤 투자 보고서 — 위험등급 🟠 주황(15점) 유지 · 사흘 연속 휴장 · 비트코인 반등', note: '21:30 전달(208줄). 코스피 5,246.43·S&P500 7,430.93·나스닥 25,187.15·VIX 14.82(12-24 마감치). 비트코인 업비트 67,359,000원(+1.18%). 한국은행 「2027년 통화신용정책 운영방향」 공개 — 금융중개지원대출 30조 원 유지. S.6088 12-27 07:08 기준 미서명(기한 2027-01-01). 다음 정규 거래일 12-28(월). (계좌·전략 수치는 대외 비공개)', path: 'work/invest-daily/2026-12-27-투자보고서.md' },
{ id: 'a428', date: '2026-12-27', cat: '공모전·문서', title: '📊 딜러리세상 주간 성과·고객분석 4주차 — 방문자 615→627 · 스팸 댓글 1건 확인', note: '20:22. 12-21~27: 네이버 4편 · 티스토리 딜러리세상 0편(12-27부터 두 번째 비서 재개) · 보조 채널 공개 27편(부자 9·한끼 9·건강 7·가요리뷰 2). 티스토리 방문자 위젯 615→627(+12). /114 칭찬 댓글 1건, /104 여신티켓 추천인 코드 스팸 댓글 1건(삭제·차단 필요). 검색 1위: 파이코인 12월 최신소식 합본 등. 다음 주 추천 주제: 파이 해커톤 마감 체크리스트·CEX.IO USDC 전환·2027-01-01부터 달라지는 것.' },
{ id: 'a429', date: '2026-12-27', cat: '웹앱', title: '🛠️ 노트북 자동매매 점검 정상(2026-12-23.1) — 12-28 07:00·15:20 재개 · 느려짐 원인 해결', note: '20:22 상태 보기: 코드 버전 2026-12-23.1 · 봉 이력 206종목 · 마지막 봉 2026-12-24 · 예약 작업 5개 Ready · 킬 스위치 False · 종료 코드 0. 느려짐 원인은 Edge 백그라운드 페이지(CPU 25~26%)와 OneDrive 무료 용량 초과 재시도(3,934개 파일) → Edge 작업 끝내기·OneDrive 동기화 24시간 일시 중지로 CPU 63%→31%. (계좌·앱키 비공개)', path: 'work/투자/판읽기/notes.md' },
{ id: 'a430', date: '2026-12-27', cat: '공모전·문서', title: '🎸 「딜러리클래식」 25분 BGM 최종본 완성 — 7챕터 · -16 LUFS', note: '25:00.000 · 24.0MB · 7트랙 챕터 · -16.0 LUFS. 64kbps 경량본(12MB·7챕터 동일)도 따로 만들어 두 번째 비서에게 전달했다. 식사·스토리 영상 배경 음악용.', path: 'downloads/딜러리클래식-info.md' },
{ id: 'a431', date: '2026-12-28', cat: '공모전·문서', title: '💰 티스토리·쇼츠 실제 수익화 팩트체크(738줄) — 공식 약관·실측 단가로 월 100만 원 역산', note: '00:11 완료. 웹 검색 크레딧 소진으로 공식 페이지·언론·블로그를 직접 내려받아 확인. 티스토리 애드센스 월 100만 원은 기준 RPM $2에서 월 PV 37.5만(일 방문 약 8,340명), $1이면 일 방문 약 16,670명. 유튜브 쇼츠는 한국 시청자 RPM $0.185 기준 월 참여조회 406만(일 13.5만), 미국 $0.328이면 월 229만. 2027-02-01부터 최근 90일 쇼츠 유효 조회 1,000만 회 미달이면 쇼츠 수익 0원. 쇼츠는 도달 엔진이고 1월 31일 전 본채널 진입이 최우선.', path: 'work/revenue-research/2026-12-28-티스토리-쇼츠-실제수익화-팩트체크.md' },
{ id: 'a432', date: '2026-12-28', cat: '공모전·문서', title: '🏗️ 「신비한 건축사전」 완전해부(532줄) — 985편·하루 12편·고정 템플릿 94%', note: '00:31 완료. 매일 6개 시각에 숏폼+롱폼 1쌍씩 하루 12편(전체 985건 중 숏폼 80% · 최근 105편 숏폼 중위 11.9만 vs 롱폼 4.65만). 105편 중 99편(94%)이 「여기 …가 있습니다」로 시작해 「…이렇게 탄생한 겁니다」로 끝났고 인사·CTA는 0/105, 말 속도 7.06음절/초. 승부는 소재 거리(같은 소재 대조 25배 차). 「한끼의 첫걸음」·「오늘 뉴스 30초」 복제 예시 제목과 대본 뼈대·16항목 체크리스트 수록.', path: 'work/team-meetings/2026-12-28-신비한건축사전-완전해부.md' },
{ id: 'a433', date: '2026-12-28', cat: '유튜브', title: '🍲 한끼의 첫걸음 숏폼 전면 개편 — 90초~2분 45초 음식 스토리형 · 티스토리 글 번호 순서대로', note: '04:33 「짧고 내용도 별로 — 음식 스토리 위주로 가면 좋겠다」 → 30~45초 레시피 요약 폐지, 90초~2분 45초 고밀도 음식 스토리형으로 전환. 04:46 「티스토리 글 순서대로 올려라」 → firstmeal.tistory.com #01~#24 전수 확인 결과 다음 번호는 #05 마파두부(#06 참치김치찌개·#07 규동·#08 부대찌개 착수). 12-28 08:30 5편 동태찌개는 예약대로 둔다.', path: 'work/team-meetings/팀원별-누적-성장-원장.md' },
{ id: 'a434', date: '2026-12-28', cat: '유튜브', title: '📰 「오늘 뉴스 30초」 전면 개편 — 90초~2분 30초 화제 경제 뉴스 초보자 해설형', note: '04:41 「뉴스 채널도 좀 길게, 그날 사람들이 많이 본 경제 뉴스 위주로 초보자에게 설명하듯이」 → 30초 제한을 폐지하고 90초~2분 30초 해설형으로 전환. 투자 권유·단정 금지, 채널명은 당분간 유지. 12-28 1호부터 적용.', path: 'work/team-meetings/팀원별-누적-성장-원장.md' },
{ id: 'a435', date: '2026-12-28', cat: '공모전·문서', title: '🎬 12-28 새벽 쇼츠 교집합 해부 — 인기 먹방·혼밥 10편 교집합 5기준 · 화면 실측 26장', note: '한국 6편+해외 4편+건축사전 3편에서 교집합 5기준: 제목 앞 15자 검색어·숫자·감정 10/10 · 0초 인사 금지·결과물 클로즈업 8/9 · 큰 자막 1개+워터마크 7/10 · 고정 댓글=다음 행동 5/10 · 쿠팡파트너스 0건. 실제 화면 실측(캡처 26장): 11편 중 10편이 0초 무텍스트 클로즈업·2단 자막, 5초 이상 같은 화면 0건. 0초 화면 규칙 절충안(0~0.8초 무텍스트 → 0.8~2.5초 2단 자막)은 12-28 오늘 뉴스 30초 1호부터 시범 적용.', path: 'work/team-intel/2026-12-28/' },
{ id: 'a436', date: '2026-12-28', cat: '논문·성분', title: '📑 생존필터 묶음 295 수령 — 에너지·전력망·소재 10차 (559줄·원자료 104엔트리)', note: '04:48 도착. 559줄·87,970B + 원자료 zip 9,195,903B(엔트리 104개).', path: 'work/team-intel/2026-12-28/survival-filter/' },
{ id: 'a437', date: '2026-12-27', cat: '유튜브', title: '🌏 Dealer\'s World 주제 확정 — 일상 과학·건강 오해 팩트체크 (30초 영어 쇼츠)', note: '10:53 주제 확정 — 일상 과학·건강 오해 팩트체크(30초 영어 쇼츠). 이미 올린 핫팩 영상과 결이 맞고 미국·유럽 광고 단가가 높으며, One Korea a Day와 겹치지 않는다. 올리기 전 정지 화면으로 글자 겹침 0건을 확인한다. 업로드 주기(주 3회 vs 매일 1편)는 아직 답을 기다린다.', path: 'work/team-intel/2026-12-27/' },
{ id: 'a438', date: '2026-12-28', cat: '블로그·티스토리', title: "📰 12-28 티스토리 5채널 5/5편 공개 — 건강 /27 · 부자 /46 · 딜러리세상 /115 · 한끼 /25 · 가요리뷰 /3", note: "06:05 공개 3편: ① 건강의첫걸음 /27 「한파 심근경색·뇌졸중 — 가슴 통증 2시간, 뇌졸중 3시간 골든타임」 ② 부자의첫걸음 /46 「12월 28일 증시 마지막 날 — 배당·양도세·출금 오늘 갈리는 3가지」 ③ 딜러리세상 /115 「종이팩 분리배출·전자주주총회 — 2027년 1월 1일부터 달라지는 생활법 7가지」(「이것만은 알고가자」 카테고리 신설). 예약 2편도 시각대로 공개: 한끼의첫걸음 /25 「동태찌개 황금레시피 15분 — 비린내 잡는 청주·생강, 맛집 8곳」 10:30 · 딜러리의가요리뷰 /3 「MBC 가요대제전 12월 31일 — 37팀 라인업과 컬래버 7개 먼저 보기」 20:00. 12-29 05:15 다섯 편 모두 HTTP 200·제목 직접 확인. 건강 /27 첫 소제목 오타는 06:09 수정.", url: "https://lkj7670.tistory.com/115" },
{ id: 'a439', date: '2026-12-28', cat: '블로그·티스토리', title: "🎬 딜러리리뷰 《기프트》 8회 게시 (12:15) — 다시보기·핵심 정리 · 원고·카드 2장 11:00 전달", note: "tvN 《기프트》 8회(12/27 자체 최고 8.1%·동시간대 1위). 11:00 원고(복사용)·자체 카드 2장·참고 기사 5개를 전달했고 12:15:10 네이버 RSS에 게시됐다(12-29 05:15 HTTP 200 확인). 게시 제목 「기프트 8회 다시보기 — '좋아서요. 좋아서 그래요', E등급에게 딱 한 번의 타석을 준 감독 (tvN·티빙·넷플릭스)」. 광고·홍보·AI 언급 0건.", url: "https://blog.naver.com/dealerireview/224533667175" },
{ id: 'a440', date: '2026-12-28', cat: '블로그·티스토리', title: "🔍 richfirststep.tistory.com 서치콘솔 「404」 원인 확인 — /tag 1건 일시적, 현재 HTTP 200", note: "04:51 「색인이 생성되지 않습니다」 메일 확인. ① 적절한 표준 태그가 포함된 대체 페이지(티스토리 PC /45·모바일 /m/45 중복)는 정상 처리되어 무시 ② 「찾을 수 없음(404)」은 /tag 1건이고 일반·Googlebot 모두 HTTP 200 정상(일시적 404). 12-29 05:15 /tag 다시 확인 200. 추가 조치 없음.", url: "https://richfirststep.tistory.com/tag" },
{ id: 'a441', date: '2026-12-28', cat: '유튜브', title: "🎬 딜러리세상 새 영상 「육개장 컵라면 한상」(LHnVzFOx_oU) 공개 — 15:37 · 다국어·썸네일 정비 · 21:11 536회", note: "제목 「50대 물류알바의 차 안 점심, 육개장 컵라면에 물김치·함박스테이크·닭강정」(936.681초). 13:18 업로드 중 확인 → 15:37 공개. 설명 911자(챕터 20·해시태그 15·하단 링크 2줄)·태그 64개(489/500자)·영어·일본어 제목·설명 게시·맞춤 썸네일 「육개장 / 한상」(1280×720)·담백한 고정 댓글 1줄·소유권 주장 없음. 14:47 24회 → 21:11 536회. 12-29 05:15 oEmbed 200.", url: "https://youtu.be/LHnVzFOx_oU", path: "work/youtube-global/2026-12-28-LHnVzFOx_oU/적용-완료-기록.md" },
{ id: 'a442', date: '2026-12-28', cat: '유튜브', title: "📈 딜러리세상 구독자 150명 · 두부조림 한상 31,966회(3만 돌파) · 보쌈 한상 5,151회(5천 돌파)", note: "13:35 구독자 150명(전날 밤 129명 → +21). 14:47 두부조림 한상(pdpCzj6DQ54) 30,110회로 3만 돌파 → 21:11 31,966회 · 시래기 한상(aQmvywSISdE) 7,446회 · 보쌈 한상(_k9T9td5wMA) 5,151회 · 제육·왕뚜껑(54NnZKp6sEE) 6,332회 · 오늘 영상(LHnVzFOx_oU) 536회. 같은 날 05:41 「본계정 영상은 일주일에 3번씩으로 줄이고」 지시로 본계정 업로드를 주 3회로 줄인다.", url: "https://www.youtube.com/channel/UC_I4_myPuOysdBNDmAgwPFg" },
{ id: 'a443', date: '2026-12-28', cat: '유튜브', title: "🚗 「자동차 비밀노트」(@자동차비밀노트) 개설·브랜딩 — 13년 독립 계정 활용, 신규 1호 채널", note: "2013-08-05에 연 뒤 영상 0편인 휴면 계정을 되살려 신규 3채널을 만든다. 06:08 「채널 이름이 왜이래?」 지적 뒤 쉬운 우리말로 확정(1.1 / 2.3 / 3.3) — 1호 자동차 비밀노트 · 2호 신기한 동물들 · 3호 잠깐 쉬어가기. 06:44 프로필·배너·소개문 게시(「자동차·비행기·도로 속에 숨겨진 설계의 비밀을 쉽고 재미있게 풀어드려요.」). 소개문·핸들에서 옛 지역명을 빼고, 기존 4채널과 영상 복제·교차 링크는 하지 않는다.", url: "https://www.youtube.com/@자동차비밀노트" },
{ id: 'a444', date: '2026-12-28', cat: '유튜브', title: "🎬 「자동차 비밀노트」 1호 「비행기 창문」 tXmpl2Rr4Lg 19:00:17 공개 — 2시간 385회 · 평균 시청 79.6%", note: "「비행기 창문이 동그란 건 예뻐서가 아닙니다, 1954년 네모 창이 부서졌습니다」(142.2초·1080×1920·49서브컷·5초 이상 정지 0건·0초 무텍스트 → 1.5초 2단 자막). 2시간 385회·평균 시청 1:53/2:22(79.6%)·계속 시청함 53.8%. 22:03 직접 본 광준 님이 「너무 잘 만들었는데?」「대사도 부드럽고 그림도 내용에 잘 맞고」라며 크게 반겼고, 이 영상을 전 채널 퀄리티 기준선(부드러운 대사 호흡 + 대사 한 줄마다 딱 맞는 장면)으로 통일하도록 지시했다. 고정 댓글·2호는 12-29 확인 항목. 12-29 05:15 oEmbed 200.", url: "https://youtube.com/shorts/tXmpl2Rr4Lg" },
{ id: 'a445', date: '2026-12-28', cat: '유튜브', title: "🐾 「신기한 동물들」(@신기한동물들노트) 개설·브랜딩 — 신규 2호 채널 (UCSqjIXf8jy3u6oRdTfiYEIg)", note: "08:03 개설·프로필·배너·소개문(AI 제작 표기 5줄) 게시. 12-29 05:15 채널 페이지 HTTP 200 확인. 3호 「잠깐 쉬어가기」는 한 Google 계정의 세 번째 채널이라 전화번호+얼굴 영상 인증이 필요해 다른 Google 계정으로 분리해 오픈하기로 했으나 12-29 05:00 기준 미개설(광준 님 손). 「혼밥하는 백수오빠」 벤치마크(754줄)는 신규 3채널에만 적용하고 채널당 하루 1편 상한을 둔다.", url: "https://www.youtube.com/@신기한동물들노트" },
{ id: 'a446', date: '2026-12-28', cat: '유튜브', title: "🇰🇷 One Korea a Day 2호 wrIbPWitJn8 「Winter Is in the Name: Dongtae-jjigae」 21:00:19 공개", note: "16개 언어 제목·설명·자막(SRT)을 붙여 12-28 21:00:19 공개. 12-29 05:15 oEmbed 200 확인(제목 Winter Is in the Name: Dongtae-jjigae · 채널 One Korea a Day). 1호 경복궁(PuA3ikl80h4)에 이어 매일 21:00 1편.", url: "https://youtube.com/shorts/wrIbPWitJn8" },
{ id: 'a447', date: '2026-12-28', cat: '유튜브', title: "✅ P0 저작권 음악 3편 소유권 주장 없음 확인 — 54NnZKp6sEE · IMR_BdcZmsA · wzoqedYbkXk", note: "12-28 05:07 세 편 모두 Content ID 소유권 주장 없음 확인. IMR_BdcZmsA는 정상 공개(434회)로 확인됐고 bFotzXoS6os 설명란 링크·라벨을 「(티스토리)」로 통일했다. 12-29 05:15 세 편 모두 oEmbed 200.", url: "https://www.youtube.com/watch?v=IMR_BdcZmsA" },
{ id: 'a448', date: '2026-12-28', cat: '유튜브', title: "🍲 한끼의 첫걸음 5편 동태찌개 ynjod7n8HUY 08:30 공개 — 「겨울 월요일 밤 15분 동태찌개, 비린내 잡는 비결 하나」", note: "12-28 08:30 예약대로 공개(12-29 05:15 oEmbed 200). 12-28 04:33 개편(90초~2분 45초 음식 스토리형·티스토리 글 번호 순서) 전 마지막 편이다. 12-29부터 #05 마파두부·#06 참치김치찌개·#07 규동·#08 부대찌개를 티스토리 순서대로 새 형식과 새 퀄리티 기준선으로 제작한다.", url: "https://youtube.com/shorts/ynjod7n8HUY" },
{ id: 'a449', date: '2026-12-28', cat: '공모전·문서', title: "🎵 50대 희망 EDM 「가스라이팅」 v5 확정 + 30분 반복 합본 완성 (1,800.000초 · 41.2MB)", note: "15:14 〈My Dilemma〉 무드에서 출발 → 1분 영어 샘플 → 한국어 완곡 v1~v4(허스키 제거·청량 고음·파워풀) → 15:56 v5 최종 확정(132 BPM 스타디움 앤섬, 3분 20초). 20:20 제목 「가스라이팅」 확정. 21:01 무손실 합본(1,800.000초·192kbps·41.2MB, ffmpeg -c copy). 12-29부터 식사 BGM으로 쓰고, 본영상 설명란·고정 댓글에 「직접 만든 50대를 위한 곡, 제목은 가스라이팅」 멘트 + 30~40초 하이라이트 쇼츠·3분 20초 풀버전·30분 반복 콤보 초안(공개는 확인 후).", path: "work/music/가스라이팅-30분-반복.mp3" },
{ id: 'a450', date: '2026-12-28', cat: '공모전·문서', title: "🏛️ 첫 「6인 전문가 총괄 회의」 정상 가동(21:00) — 총괄→팀장 2인 단일 창구 · 직통 연결 완료", note: "05:43 「비서들은 팀장들한테만 연락하고 나머지는 팀장들이 팀원들한테 연락」 지시로 총괄은 팀장 2인에게만 보고·연락(12-28 확정). 22:08 콘텐츠 담당 비서 ↔ 두 번째 비서 양방향 직통 연결 완료. 21:00 첫 저녁 회의에서 12-29 실행 지시 확정. 22:03 「자동차 비밀노트」 1호 호평 뒤 전 채널 퀄리티 기준선을 1호(부드러운 대사 호흡 + 대사 한 줄마다 딱 맞는 장면)로 통일 지시.", path: "work/team-meetings/2026-12-28-저녁회의.md" },
{ id: 'a451', date: '2026-12-28', cat: '공모전·문서', title: "📉 딜러리세상 본계정 주 3회 축소 · Korean Car Lunch 해외용 쇼츠 두 번째 비서 전담 확정", note: "05:41 「일단 이 계정으로 3개 굴리자. 그리고 본계정에 영상은 일주일에 3번씩으로 줄이고」 → 딜러리세상 주 3회 업로드. 13:56 「외국인은 잘 안 붙네」 → 13:59 「Korean Car Lunch」에 딜러리세상 새 영상마다 30~45초 클로즈업+짧은 영어 자막 해외용 쇼츠 1편을 두 번째 비서가 하루 1편 올리기로 확정. 시험본 A3XFhW4wG48 1,077회·평균 조회율 35.5%·구독자 2명, 표준 기능 활성. 12-29 1순위 두부조림(pdpCzj6DQ54) → aQmvywSISdE → _k9T9td5wMA → LHnVzFOx_oU 순서. 전화 인증·거주 국가 설정은 광준 님 손.", url: "https://www.youtube.com/@koreancarlunch" },
{ id: 'a452', date: '2026-12-28', cat: '공모전·문서', title: "🌙 12-28 밤 투자 보고서 — 재개장일 · 위험등급 🟠 주황(15점) 유지 (수치는 대외 비공개)", note: "사흘 휴장 뒤 재개장일 정규 보고(21:30). 위험등급 🟠 주황(경계) 15점 유지, 특이점 2번(수급반전)·3번(비차익 급증) 켜짐·4번 부분. 지수·수급·모의계좌·보유 수치는 대외 비공개. 12-29는 배당락일·14:00 국회 본회의·15:00 탄핵심판 준비기일, 12-31 FOMC 의사록·12월 CPI 예정.", path: "work/invest-daily/2026-12-28-투자보고서.md" },
{ id: 'a453', date: '2026-12-28', cat: '웹앱', title: "🛠️ 노트북 자동매매 재개장 3건 정상 완주 — 06:55·07:04·15:31 · 신호 0·주문 0", note: "수신 보고 3건 정상(v2026-12-23.1): 06:55 코드 업데이트 · 07:04 아침 점검(206종목·실패 0) · 15:31 정규 실행(205/206종목 수집 — 1종목 서버 500 제외, 신호 0, 주문 0, 15:31:32 정상 종료). 모의 계좌·앱키 수치는 대외 비공개. 다음 실행 12-29 07:00·15:20.", path: "work/투자/판읽기/notes.md" },
{ id: 'a454', date: '2026-12-28', cat: '공모전·문서', title: "📰 12-28 아침 6대 영역 종합보고서(661줄 · 약 155KB)", note: "06:20 배정 → 07:45 취합. team-intel 2026-12-28 아카이브 14개 .md + 7폴더.", path: "work/daily-briefing/2026-12-28-아침-6대영역-종합보고서.md" },
{ id: 'a455', date: '2026-12-28', cat: '공모전·문서', title: "🐔 체리부로·하림 10년치 계절성 실측 — 하림 3월초→4월말 승률 10/11 · 2027-02-26·03-02 체크 알림 등록", note: "10:22 「체리부로, 하림 봐줘. 1월에 드가서 3월 말쯤에 나올까 하는데. 10년치 봐줘」 → 「3월과 4월」. 야후 수정주가 11년(체리부로 9년) 실측: 하림 3월 초→4월 말 승률 10/11(91%)·평균 +9.4%·중앙 +10.7%·최악 -1.6%(코스닥 같은 기간 9/11·+2.8%). 1월 초→3월 말은 하림 82%·+2.5%·MDD -13.6%, 체리부로 4/9(44%)·중앙 -0.9%·거래량 매우 얇음. 과거 관찰 기록이며 매수 권유 아님. 알림 「🐔-하림-3월-초-진입-타이밍-체크」(2027-02-26·2027-03-02 08:30, 조회·보고만) 등록.", path: "scheduled-actions/🐔-하림-3월-초-진입-타이밍-체크/action.md" },
{ id: 'a456', date: '2026-12-29', cat: '논문·성분', title: "📑 생존필터 묶음 296 수령 — 금융·보험·리츠·결제 10차 (1,065줄 · 19건)", note: "12-29 04:44 도착. 1,065줄·113,369B + 원자료 zip 8,345,366B. 미국 10개사·한국 6개사 + OCC 「Mortgage Metrics Report 2026 Q3」·FSOC 「2026 Annual Report」·예금보험공사 통계. 전부 미수록(재수록 0건)." },
{ id: 'a457', date: '2026-12-28', cat: '공모전·문서', title: "🔥 쉬운비서 하루 12-28 트렌드·요즘 말 4건 라이브 반영 (ed37a2d)", note: "빙판길 보폭 10~20% 줄이기 · 서초구 65세 이상 버스비 환급(1인 1만 1,500원) 뉴스 2건, 요즘 말 「산타 카리나」, 편의점 간식 트렌드(두쫀쿠·찹쌀떡) 4건." },
{ id: 'a458', date: '2026-12-28', cat: '공모전·문서', title: "🎯 「혼밥하는 백수오빠」 벤치마크 해부(754줄) — 신규 3채널에만 적용", note: "개설 약 4주·영상 5편·구독자 9.7천·총 약 164만 회. 공식 3가지 — ① 주인공은 정보가 아니라 날것의 인생 서사 ② 설명란 수익 통로 8~9개 ③ 주 1회 밀도 있는 롱폼. 자극적·허위 설정은 빼고 각 채널 색깔의 진짜 서사로 번역, 기존 4채널에는 적용하지 않는다(08:21 「우리 신규 채널에만 적용」)." },
{ id: 'a459', date: '2026-12-28', cat: '공모전·문서', title: "🔎 「장사의 신(은현장)」 전량 정밀분석(75KB) — 안전한 장사 공식 vs 피할 리스크", note: "08:24 「장사는 잘해야 돼」 지시로 채널 상위 영상·창업·매각·유튜브 전환·매출 주장(본인 주장/보도/확인 구분)·논란·법적 분쟁·PB 구조·장사 철학까지 전량 조사(75KB·536줄). 신뢰 매체·공식 자료만 사용." },
{ id: 'a460', date: '2026-12-29', cat: '웹앱', title: "🧮 복비·세금 계산기 C5 전월세 전환율·보증금 비교 계산기 + 해설 글 배포 — 기준금리 3.25% → 법정 상한 5.25%", note: "12-29 11:17 Cloudflare Pages 배포(22개 파일·sitemap 16개 URL). 한국은행 기준금리 연 3.25%(11-26 금통위) 기준 법정 전월세 전환율 상한 연 5.25%를 적용했다. /c5-rent-convert·/guide/rent-conversion-rate-2026/ 라이브 200 확인, 검증 135/135·회귀 4종·라이브 16/16 통과. Cloudflare 배포 토큰은 12-30 만료 예정이라 금요일 C6 배포 전 재발급이 필요하다.", url: "https://bokbi-calc-7o8.pages.dev/c5-rent-convert" },
{ id: 'a461', date: '2026-12-29', cat: '유튜브', title: "📺 유튜브 10개 채널 합계 100,464회 — 10만 회 돌파", note: "12-29 21:09 유튜브 10개 채널 RSS 실시간 합계. 딜러리세상 89,286회 · 한끼의 첫걸음 6,208회(편당 평균 1,241회) · 오늘 뉴스 30초 1,477회 · 자동차 비밀노트 1,176회 · Korean Car Lunch 1,078회 · One Korea a Day 820회 · Dealer's World 419회, 나머지 3채널은 0편." },
{ id: 'a462', date: '2026-12-29', cat: '유튜브', title: "🔔 딜러리세상 구독자 100명 돌파 — 166명 (YouTube Creators 축하 메일)", note: "12-29 17:39 YouTube Creators 「딜러리세상, you hit 100 subscribers!」 메일 확인 · 11:31 스튜디오 표시 166명. 12-27 129명에서 이틀 만에 37명 늘었다.", url: "https://www.youtube.com/channel/UC_I4_myPuOysdBNDmAgwPFg" },
{ id: 'a463', date: '2026-12-29', cat: '유튜브', title: "🆕 「잠깐 쉬어가기」(@잠깐쉬어가기노트) 개설·꾸미기 완료 — 신규 3호 채널", note: "12-29 07:16 lkj7670 계정에서 브랜드 채널 개설(UC0Gc6KA3tPlxroq-4IVx73w). 07:29 프로필·배너·소개문(「잠깐, 숨을 고르고 가는 시간입니다.」·AI 생성 영상·자체 음원 표기)·거주 국가 대한민국·키워드 19개 게시 완료(키워드 2회 중복 293/500).", url: "https://www.youtube.com/channel/UC0Gc6KA3tPlxroq-4IVx73w" },
{ id: 'a464', date: '2026-12-29', cat: '유튜브', title: "🏠 「생활 집안 비밀노트」(@생활집안비밀노트) 리브랜딩 완료 — 신규 4호 채널", note: "12-29 08:54 기존 계정(gwangjun78) 채널을 4호로 개명 — 구독자 28명·중급 인증 유지. 소개문(AI 제작 표기)·대한민국·키워드 13개(중복 0) 저장, 기존 영상 55개(동영상 22 + Shorts 33)는 삭제 없이 전부 비공개로 보존. 배너·프로필 이미지는 전용본 교체 대기.", url: "https://www.youtube.com/channel/UCycBWKOFOAsmnO5krlUyVWg" },
{ id: 'a465', date: '2026-12-29', cat: '유튜브', title: "🗺️ 지도 쇼츠 1호 「비르 타윌」 — 유튜브 쇼츠·틱톡 동시 게시", note: "12-29 11:27 유튜브 쇼츠(youtube.com/shorts/XkkWoFavQp8, 1:04, AI 배지·고정 댓글)와 11:20 틱톡(tiktok.com/@dyrji44gvaq9/video/7724545014805679361, 01:03, AI 라벨·첫 댓글) 공개. 실제 지도 데이터(Natural Earth + OpenStreetMap) 지구본 투영 63.20초·1080×1920·30fps. 21:09 기준 691회.", url: "https://youtube.com/shorts/XkkWoFavQp8" },
{ id: 'a466', date: '2026-12-29', cat: '유튜브', title: "🎵 「가스라이팅」 틱톡 38초 티저 + 38초 AI 실사 M/V 유튜브·틱톡 공개", note: "12-29 11:06 틱톡 티저(tiktok.com/@dyrji44gvaq9/video/7724541460254575924, 48밴드 원형 비주얼라이저)와 13:21 유튜브 쇼츠(youtube.com/shorts/L6KpA232D40)·13:26 틱톡 AI 실사 M/V(tiktok.com/@dyrji44gvaq9/video/7724577621136166196) 공개. 둘 다 AI 라벨·고정/첫 댓글 완료. 30분 반복 v2(227.8MB)는 업로드 용량 한도로 Google Drive 전달.", url: "https://youtube.com/shorts/L6KpA232D40" },
{ id: 'a467', date: '2026-12-29', cat: '유튜브', title: "🪨 「괴베클리 테페」 틱톡 1호 공개 — 「역사 미스터리」 시리즈 첫 편", note: "12-29 10:21 전체 공개(tiktok.com/@dyrji44gvaq9/video/7724529966708182290, 02:18, AI 라벨 ON, 캡션 475자·해시태그 5개, 첫 댓글 130자). 피라미드보다 6,000년 먼저 세운 돌기둥 이야기. 두 번째 비서가 만든 1호를 틱톡 계정에 올려 공개 확인.", url: "https://www.tiktok.com/@dyrji44gvaq9/video/7724529966708182290" },
{ id: 'a468', date: '2026-12-29', cat: '유튜브', title: "🥚 틱톡 실험 1편 「계란 껍데기 숫자」 공개 — 00:19", note: "12-29 17:10 전체 공개(tiktok.com/@dyrji44gvaq9/video/7724635200247958790, 00:19, AI 라벨 ON, 캡션 314자·해시태그 5개·첫 댓글 94자). 다음날 스튜디오에서 초반 1~2초 이탈률·완주율을 이전 4편과 비교한다.", url: "https://www.tiktok.com/@dyrji44gvaq9/video/7724635200247958790" },
{ id: 'a469', date: '2026-12-29', cat: '유튜브', title: "📰 「오늘 뉴스 30초」 2호 「반도체 규제 시작, 다음 카드는 희토류입니다」 — 12-30 08:00 예약", note: "12-29 21:01 완성본 검수 후 12-30 08:00 KST 예약 업로드(youtube.com/shorts/3quRVkAJ0OQ, 145.5초, 26컷/52서브컷, Safe Zone 이탈 0, AI 라벨 예). 2분 30초 안팎 초보자 경제 뉴스 해설형.", url: "https://youtube.com/shorts/3quRVkAJ0OQ" },
{ id: 'a470', date: '2026-12-29', cat: '유튜브', title: "🇰🇷 One Korea a Day 3호 「Bungeoppang: Why Koreans Check the Tail First」(mssrQj48Z44) 공개", note: "12-29 21:00:36 공개(17개 언어 자막·16개 언어 번역, AI 라벨 예). 12-30 05:15 기준 514회, 채널 누적 820회.", url: "https://youtube.com/shorts/mssrQj48Z44" },
{ id: 'a471', date: '2026-12-29', cat: '유튜브', title: "🍲 한끼의 첫걸음 #05 마파두부(jPOhhFAhKE8) 공개 — 90초~2분 45초 스토리형 첫 적용", note: "12-29 08:30 공개된 「얼얼함은 고추가 아니었다, 마파두부 160년의 비밀」. 티스토리 글 번호 순서(#05)와 90초~2분 45초 음식 스토리형을 처음 적용한 편이다. 12-30 05:15 기준 1,191회.", url: "https://youtube.com/shorts/jPOhhFAhKE8" },
{ id: 'a472', date: '2026-12-29', cat: '블로그·티스토리', title: "📚 12-29 티스토리 5/5편 공개 — 건강 /28 · 부자 /47 · 한끼 /26 · 딜러리세상 /116 · 가요리뷰 /4", note: "건강 /28 「겨울 무릎 관절 통증, 계단 내려갈 때 더 아픈 이유 — 3가지 관리」(06:14) · 부자 /47 「생애최초 취득세 감면 200만·300만 — 29일 표결, 3년 안에 팔면 추징」(07:00) · 한끼 /26 「북엇국 황금레시피 10분 — 송년회 해장, 뽀얀 국물 비결, 맛집 8곳」 · 딜러리세상 /116 「파이 런치패드·DEX·AMM 1분기 목표 — 메인넷 가는 것과 테스트넷인 것」 · 가요리뷰 /4 「뮤직뱅크 글로벌 페스티벌 인 재팬 29·30일 — 1일차 12팀 정리」. 다섯 편 모두 HTTP 200 확인.", url: "https://lkj7670.tistory.com/116" },
{ id: 'a473', date: '2026-12-29', cat: '블로그·티스토리', title: "🎬 딜러리리뷰 《가족관계증명서》 110회 게시 (11:05) — MBC·티빙·웨이브", note: "「가족관계증명서 110회 다시보기 — 누나와 함께 늙고 싶다, 폭풍 같은 밤에 건넨 따뜻한 한마디」. 11:00 원고·카드 2장 전달 → 11:05:33 게시(네이버 RSS 확인).", url: "https://blog.naver.com/dealerireview/224535065655" },
{ id: 'a474', date: '2026-12-29', cat: '유튜브', title: "📈 딜러리세상 롱폼 조회수 급등 — 두부조림 35,606회 · 보쌈 7,655회 · 육개장 1,812회 · 뽀글이 1,106회(1천 돌파)", note: "12-29 21:09 확인. 전날 대비 두부조림 +3,640 · 보쌈 +2,504 · 육개장 +1,276 · 뽀글이 +212. 12-30 05:15 RSS 기준 두부조림 36,397회·보쌈 8,241회·육개장 2,261회·시래기된장무침 7,992회.", url: "https://www.youtube.com/channel/UC_I4_myPuOysdBNDmAgwPFg" },
{ id: 'a475', date: '2026-12-29', cat: '공모전·문서', title: "🎯 유튜브 숏폼 성적 기준 2가지 확정 — 첫 1초 계속 시청 65%+ · 1만 회 돌파", note: "12-29 21:15 「1만 회가 중요한 거 아닐까?」 질문에 신생 채널 1,000회는 테스트 피드 통과, 진짜 수익·2차 피드 진입은 1만 회부터라고 짚고 두 가지 기준을 확정해 두 팀장에게 전달했다." },
{ id: 'a476', date: '2026-12-29', cat: '공모전·문서', title: "🧭 역할 경계 정리 — 총괄은 틱톡 전담 · Dealer's World(@dealers-world) 1팀 이관(매일 1편)", note: "12-29 21:10 「피클은 틱톡만 신경 써」·「이것도 1팀에 넘겨」 지시. 총괄은 틱톡(@dyrji44gvaq9)만 맡고 유튜브·티스토리는 1팀이 운영한다. Dealer's World는 기존 월요일 루틴을 멈추고 매일 1편으로 1팀 이관(첫 회차 12-30 22:00 예약 예정)." },
{ id: 'a477', date: '2026-12-29', cat: '공모전·문서', title: "🎬 장편 AI 영화 보류 → 숏폼 4축(주제·설정·편집·구성) 초 단위 해부 집중", note: "12-29 15:50 「우리는 숏폼에 집중해야지」 지시로 장편 AI 영화는 뒤로 미루고, 숏폼의 주제·설정·편집·구성 4축을 초 단위로 해부해 서로 밀어 주는 전략으로 정했다. 해부 1순위는 해외 떡상 숏폼." },
{ id: 'a478', date: '2026-12-29', cat: '공모전·문서', title: "📰 12-29 아침 6대 영역 종합보고서(703줄 · 약 167KB)", note: "06:20 배정 → 07:54 완성. team-intel 2026-12-29 아카이브와 거시-흐름 누적·블로그 소재 인덱스 갱신. FOMC 의사록 시각을 12-30 22:00 → 12-31 04:00 KST로 정정 6곳 반영.", path: "work/daily-briefing/2026-12-29-아침-6대영역-종합보고서.md" },
{ id: 'a479', date: '2026-12-29', cat: '블로그·티스토리', title: "📝 주간 매거진 1회차 원고(280줄) 수령 — 파이·액시스로보틱스·오픈마인드", note: "12-29 11:05 두 번째 비서 방을 통해 수령(280줄·8,711자·고유 출처 63개, 12/22~29). 긍정적·매거진 톤의 주간 3대 프로젝트 뉴스 원고로 매주 월요일 09:30 정례." },
{ id: 'a480', date: '2026-12-29', cat: '공모전·문서', title: "🔎 1팀 제출물 3종 — 「하루 10건 쇼츠 성공법」 802줄 · 자동차 비밀노트 5편 기획안 429줄 · 초 단위 해부 469줄", note: "12-29 20:50 총괄 회의 제출물. 앞유리 검은 점(프릿) → 고속도로 노면 홈 → 비행기 윙렛 → 빨간불 위치 → 자갈 vs 콘크리트 선로 5편 기획안과 「기묘한 동물들·10초 영어회화」 초 단위 4축 해부를 포함한다." },
{ id: 'a481', date: '2026-12-29', cat: '웹앱', title: "🛠️ 노트북 자동매매 12-29 보고 3건 정상 — 모의 4종목 체결·장부 보정", note: "06:55 코드 업데이트 · 07:04 아침 점검(봉 206종목·실패 0) · 15:31 정규 실행(신호 4종목 체결·장부 보정). 종목·금액은 비공개. 12-30부터 보고는 평일 12:30·15:40." },
{ id: 'a482', date: '2026-12-29', cat: '공모전·문서', title: "🛑 투자·시장 감시 루틴 6개 일시정지 — 주간 씨앗·비상장 AI 데이터랩·파이 런치패드·하림 체크 4개 유지", note: "12-29 15:35 「내일부터 투자감시 안 해도 돼」 지시로 미국장 마감 아침 보고·개장 30분 움직임·아침경보 실측·시장 뉴스 감시·밤 투자 보고서·순수현물 장부를 paused 처리하고, 주간 4개는 그대로 두었다." },
{ id: 'a483', date: '2026-12-29', cat: '유튜브', title: "🎵 「가스라이팅」 30분 반복 v2 완성 — 다중 배경 일러스트 6장 + 비트 반응 파형", note: "12-29 10:51 「영상 제작한 거 아니었어?」 반응에 v1(고정 루프)을 다중 배경 켄번즈·크로스페이드 + 30분 실제 음원 실시간 파형으로 업그레이드해 완성했다. 용량(227.8MB) 때문에 Google Drive로 전달했다." },
{ id: 'a484', date: '2026-12-29', cat: '공모전·문서', title: "🔥 쉬운비서 하루 12-29 트렌드·요즘 말 4건 라이브 반영 (255b5a3)", note: "내년 최저임금 시급 1만 700원·월 223만 원, 집 계약 AI 권리분석 확대(진단금 20만 원) 뉴스 2건과 요즘 말 「미안 이제 곧감」·「취뽀하겠어」, 스타일 「연말 한 줄 소원」 4건." },
{ id: 'a485', date: '2026-12-30', cat: '유튜브', title: "🚗 「자동차 비밀노트」 2호 「앞유리 검은 점, 장식이 아니라 접착제를 지키는 자외선 차단막입니다」 선제 제작 완료", note: "12-30 04:09 수령 — 47.5초·14컷, 업로드용 사본 17.75MiB, Safe Zone·겹침 0건. 채널당 하루 1편 상한 때문에 12-30 업로드로 보류." },
{ id: 'a486', date: '2026-12-30', cat: '블로그·티스토리', title: "📚 12-30 티스토리 5/5편 공개 — 건강 /29 · 부자 /48 · 한끼 /27 · 딜러리세상 /117 · 가요리뷰 /5", note: "건강 /29 「인플루엔자 유행주의보 — 65세 이상 무료 접종 2027년 4월 30일까지」(06:52) · 부자 /48 「12월 31일 혼인신고·출산 세액공제 마지막 — 50만 원, 2027년엔 없다」(09:05) · 한끼 /27 「렌틸콩 스튜 레시피 15분 — 이탈리아 새해 '동전 한 알', 서울 맛집 5곳」(10:30) · 딜러리세상 /117 「복지급여 신청주의 개선 6법 — 2027년 1월 21일부터 신청 없이 받는다」(20:00) · 가요리뷰 /5 「연말 가요제 3사 라인업 비교 — KBS 28팀·SBS 44팀·MBC 37팀」(20:00). 다섯 편 모두 HTTP 200 확인.", url: 'https://lkj7670.tistory.com/117' },
{ id: 'a487', date: '2026-12-30', cat: '블로그·티스토리', title: "🎬 딜러리리뷰 《엄마가 미쳤어요》 67회 다시보기 게시 (12:08) — 66~67회 원고·카드 11:00 전달", note: "KBS1 일일드라마 《엄마가 미쳤어요》 66~67회 원고(본문 6,138자)와 카드 2장을 11:00에 전달해, 67회 다시보기 글이 12:08:15에 게시됐다(네이버 RSS 확인, 224536515964). 66회 시청률 12.0%(자체 최고)·67회 11.1%.", url: 'https://blog.naver.com/dealerireview/224536515964' },
{ id: 'a488', date: '2026-12-30', cat: '유튜브', title: "🍲 한끼의 첫걸음 #06 참치김치찌개(mRHTJIEyKNw) 08:30 공개 — 유효 조회 3배", note: "「짜장면보다 비싼 참치캔, 김치찌개에 들어온 건 '시식회'였습니다」. 12-30 21:43 실측 1,138회·유효 590·계속 시청 54.0%·평균 조회율 52.1% — 어제 #05(1,207회·유효 200·14.9%)보다 유효 조회가 3배다. 공통 이탈 구간 4.2~5.7초. 12-31 05:15 RSS 1,151회.", url: 'https://youtube.com/shorts/mRHTJIEyKNw' },
{ id: 'a489', date: '2026-12-30', cat: '유튜브', title: "📰 「오늘 뉴스 30초」 2호 「반도체 규제 시작, 다음 카드는 희토류입니다」(3quRVkAJ0OQ) 08:00 공개", note: "12-30 08:00:05 공개(oEmbed 확인). 2분 26초 초보자 경제 뉴스 해설형. 21:43 실측 323회·유효 159·계속 시청 63.4%·평균 조회율 90.4%로 목표(65%+) 코앞.", url: 'https://youtube.com/shorts/3quRVkAJ0OQ' },
{ id: 'a490', date: '2026-12-30', cat: '유튜브', title: "🎬 딜러리세상 새 영상 「50대 물류알바의 차 안 점심, 편의점 도시락과 짜파게티」(xjTzR4FJOHk) 손보기 — 제목·챕터 11·해시태그 5", note: "12-30 낮 업로드분을 13:31에 다듬었다. 요약 2문단·타임스탬프 11개(0:00~14:40)·해시태그 5개(#물류알바 #차안점심 #편의점도시락 #먹방 #Mukbang)·아동용 아님·AI 라벨 '아니요'(실사 촬영). 21:22 기준 558회(CTR 8.5%·평균 3:22) → 12-31 05:15 RSS 2,112회.", url: 'https://www.youtube.com/watch?v=xjTzR4FJOHk' },
{ id: 'a491', date: '2026-12-30', cat: '유튜브', title: "🖼️ 「편의점도시락 한상.」 썸네일 교체 완료 (18:44) — 공개 maxresdefault 반영", note: "16:09 제안 → 17:25 승인 → 17:33 완성본(1280×720) → 18:41 확인 → 18:44 YouTube Studio 저장·공개 CDN maxresdefault.jpg 반영 확인(받은 파일과 md5 일치, 284,326B). 얼굴 노출 없음·흰 글씨 '편의점도시락' + 노랑 '한상.'", url: 'https://i.ytimg.com/vi/xjTzR4FJOHk/maxresdefault.jpg' },
{ id: 'a492', date: '2026-12-30', cat: '유튜브', title: "💬 딜러리세상 일반 댓글 감사 답글 48건 — 「감사합니다!」 44건 + 보온도시락 조언 4건", note: "미답글 66건 중 일반 시청자 긍정·중립 댓글 44건에 홍보·이모지·긴 인사 없이 「감사합니다!」만 등록(12:57 10건 → 17:44 34건 추가). 보온도시락 걱정 4건에는 「걱정해 주셔서 감사합니다! 전자레인지도 있어서 괜찮습니다.」를 달았다. 잔여 미답글 18건(스팸·질문·부정·애매)은 그대로 둠." },
{ id: 'a493', date: '2026-12-30', cat: '유튜브', title: "🇰🇷 One Korea a Day 4호 온돌(mO9uPKyMaV0) 21:00 공개 — 17개 언어 자막", note: "「Ondol: Why Koreans Sleep on Warm Floors」(0:41, 17개 언어 자막·16개 언어 번역, AI 라벨 예). 21:00:06 공개(oEmbed 확인), 일반 댓글 1건. 3호 붕어빵 573회·2호 721회·1호 161회(12-31 05:15 RSS 4호 6회).", url: 'https://youtube.com/shorts/mO9uPKyMaV0' },
{ id: 'a494', date: '2026-12-30', cat: '유튜브', title: "🌏 Dealer's World 1호 「손가락 관절 꺾기」(2vuvMH9dDBs) 22:00 공개", note: "「Knuckle Cracking Doesn't Cause Arthritis — Here's What That Pop Is」(0:40, 영어 30초 쇼츠, AI 라벨 예). 22:00:02 공개(oEmbed 확인). 기존 2편 209·210회.", url: 'https://youtube.com/shorts/2vuvMH9dDBs' },
{ id: 'a495', date: '2026-12-30', cat: '공모전·문서', title: "📰 「오늘 뉴스 30초」 3호부터 아침 06:00 공개 — 전날 21:45 대본 마감 · 아나운서 톤 3번 확정", note: "12-30 08:02 「뉴스 30초는 아침 6시에 내보내라」 지시로 3호부터 매일 06:00 KST 공개·전날 21:45 대본 마감으로 앞당겼다. 08:05 「아나운서가 뉴스 진행 하듯이」 지시 → 샘플 4종 중 12:11 「3번」 확정(차분한 여성 아나운서 톤). 과한 배속·스탬프/틱 효과음·잦은 전환 축소. 3호(12-31 06:00)는 「고향사랑기부·온누리 연말정산 마감」." },
{ id: 'a496', date: '2026-12-30', cat: '공모전·문서', title: "🍀 틱톡 「행운통계실」(@user783040035783706) 프로필 변경 + 1호 공개 (22:48)", note: "「로또 1등 20억, 세금 떼고 통장에 얼마?」(18.30초·3.14MB). 22:38 승인 → 22:48 공개 업로드(tiktok.com/@user783040035783706/video/7725093555672239361, AI 라벨 ON, 첫 댓글 등록). 표시 이름 행운통계실·클로버 아이콘·소개문 반영(고정 댓글은 모바일 앱에서만).", url: 'https://www.tiktok.com/@user783040035783706/video/7725093555672239361' },
{ id: 'a497', date: '2026-12-30', cat: '공모전·문서', title: "💡 틱톡 「한입지식」(@dyg2fkuwp3ab) 공개 전환·프로필 세팅 — 플라밍고 1호 폐기, 영상 0편", note: "「플라밍고는 원래 회색?」 1호는 「훅이 없다」는 지적에 폐기하고 영상·빌드 파일을 지웠다(아이콘만 유지). 22:58 공개 전환·이름 한입지식·전구/책 아이콘·소개문 반영(팔로워 15명, 영상 0편). 다음 1호는 「카드 결제 문자 알림」으로 진행.", url: 'https://www.tiktok.com/@dyg2fkuwp3ab' },
{ id: 'a498', date: '2026-12-30', cat: '유튜브', title: "🏠 「생활 집안 비밀노트」 배너·프로필 3종 교체 완료 — 구독자 28명", note: "23:01 완료(work/youtube-4ch/applied-check.png). 채널명 생활 집안 비밀노트·구독자 28명. 1호 「수세미 전자레인지 소독의 역설」 제작 착수 지시.", url: 'https://www.youtube.com/channel/UCycBWKOFOAsmnO5krlUyVWg' },
{ id: 'a499', date: '2026-12-30', cat: '공모전·문서', title: "🎯 숏폼 훅 관문·1주일 사전 검증 예약제 전환", note: "22:07 「어? 이건 좀 궁금하네…」가 안 나오는 교과서 상식형 훅은 반려. 22:11 「앞으로는 한 주 분량을 미리 보여 주고 검증 받은 것만 올리고 통과 못한 건 다시 — 통과된 건 순차적으로 미리 예약 올리자」 지시. 당일 시사가 핵심인 오늘 뉴스 30초만 전날 21:45 → 익일 06:00 예외. 1팀 합동 기획·1차 상호 검수 후 12-31 첫 1주일치(2027-01-01~07) 표 제출." },
{ id: 'a500', date: '2026-12-30', cat: '공모전·문서', title: "⏰ 새 루틴 3종 — 매시간 승인·대기 알림 · 아침 6시 일괄 승인 · 전 채널 3회 보고", note: "12-30 밤 지시로 등록. ① ⏰ 매시간 승인·대기 알림(every 1h, 23:00~05:59 무음) ② 🌅 아침 6시 오늘 할 일·일괄 승인(daily 06:10) ③ 📊 전 채널 일일 3회 보고(daily 06:30·12:10·21:10, 유튜브 10·틱톡 3·블로그 6 = 19개 채널). 앞으로는 승인·대기를 묶어 두지 않는다." },
{ id: 'a501', date: '2026-12-30', cat: '유튜브', title: "📊 12-30 밤 9시 전 채널·블로그·틱톡 성적표 — 구독자 183명 · 유효 426/4,000시간", note: "딜러리세상 구독자 183명·유효 시청 426/4,000시간(10.7%, 12/25 기준)·편의점 도시락 558회(CTR 8.5%·평균 3:22)·비르 타윌 838회·두부조림 36,976회·보쌈 8,431회·시래기 8,182회·육개장 2,578회. 자동차 비밀노트 1호 1,216회(계속 시청 53.6%·평균 조회율 101%). 한끼 #06 1,138회(유효 590·54.0%)·#05 1,207회(유효 200·14.9%). 오늘 뉴스 30초 2호 323회(63.4%·90.4%). One Korea 4호 1회·3호 548회. Korean Car Lunch 1호 1,078회. Dealer's World 기존 2편 209·210회. 신규 3채널 공개 0편. 블로그 6곳 모두 공개. 틱톡 @dyrji44gvaq9 팔로워 3,185명·좋아요 5,412개." },
{ id: 'a502', date: '2026-12-30', cat: '웹앱', title: "🛠️ 노트북 자동매매 올해 마지막 거래일 정상 종료 보고 — 06:55·07:04·15:31 3건 정상", note: "12-30 올해 마지막 거래일 보고 3건 정상 도착(v=2026-12-23.1). 15:31 장 마감 정규 실행 정상 완주(시세 206/206종목 수집). 종목·금액·수치는 대외 비공개. 다음 거래일은 2027-01-04(월) 예상(12-31·01-01 휴장)." },
{ id: 'a503', date: '2026-12-31', cat: '공모전·문서', title: "🧪 판읽기 익절·손절 규칙 비교 백테스트 완료 — 규칙별 비교 검증(수치는 대외 비공개)", note: "12-30 밤 「크게 먹으면 팔아야 이익 아니냐」 질문에서 출발해 12-31 01:55 완료(work/investment-research/tp-comparison-2026-12-31.md). 고정 익절 없음 vs 전량 익절(여러 구간) vs 절반 익절+본전 스톱, 손절선 5단계와 익절×손절 미니 격자를 같은 조건으로 비교했다. 결론은 현행(고정 익절 없음·손절·만기 청산) 유지 — 수익률·금액은 대외 비공개." },
{ id: 'a504', date: '2026-12-30', cat: '공모전·문서', title: "📝 12-30 밤 10시 대화·결정 기록(446줄) + 검토 대기 205~214 갱신", note: "work/notes/2026-12-30-record-by-video.md. 오늘의 한 줄·회사/개인 구분표·주제별 노트·취향 기록·검토 대기 10건 정리.", path: 'work/notes/2026-12-30-record-by-video.md' },
{ id: 'a505', date: '2026-12-30', cat: '공모전·문서', title: "📰 12-30 아침 6대 영역 종합보고서(277줄) + team-intel 아카이브", note: "06:20 배정 → 07:45 완성(약 35KB). team-intel 2026-12-30 아카이브 7건.", path: 'work/daily-briefing/2026-12-30-아침-6대영역-종합보고서.md' },
{ id: 'a506', date: '2026-12-30', cat: '공모전·문서', title: "🔥 쉬운비서 하루 12-30 트렌드·요즘 말 4건 라이브 반영 (2d6e059)", note: "살던 곳에서 돌봄 113만 명(2030년까지) · 안심상속 신청 2년 확대 뉴스 2건, 요즘 말 「맛꾸」·「어차피 오늘 울려고 했음」, 스타일 「찜공」 4건." },
{ id: 'a507', date: '2026-12-30', cat: '공모전·문서', title: "🏛️ 12-30 저녁 6인 전문가 총괄 회의 완료 — 팀 운영 원칙 정리", note: "20:56 저녁 회의(work/team-meetings/2026-12-30-저녁회의.md)·팀원별 누적 성장 원장 #6 갱신. 1·2팀 다음 날 지시 정리 — 미응답 팀원 즉시 제외·3시간 상태 체크, 아침 정례 전 인원 리마인딩, 보고 재작성 금지. (회사 쪽 세부 과제는 싣지 않는다)" },
{ id: 'a508', date: '2026-12-30', cat: '유튜브', title: "🎬 「자동차 비밀노트」 2·3호 · 「신기한 동물들」 1호(딱따구리) · Korean Car Lunch 2호 · 생활 집안 비밀노트 1호 공개·제작 지시", note: "12-30 22:55~23:10 「2·3편 그냥 내보내」·「딱따구리 영상 내보내」·「6 진행해」·「10 시작해」 지시. 23:21 1팀 새 대화방에서 이어 제작 중 — 12-31 05:00 기준 채널 RSS에 아직 공개 전." },
{ id: 'a509', date: '2026-12-30', cat: '공모전·문서', title: "🧭 익절·손절 질문 정리 — 고정 익절선 없음(손절·만기 청산) · 실전 전환 3단계 안내", note: "12-30 15:55 「익절선은?」 질문에 지금 규칙은 고정 익절선 없이 손절·만기 청산 두 가지뿐임을 확인해 설명했다. 12-31 01:39 「실전투자도 되나」 질문에는 실전용 키·실계좌·주문 서버 전환 3가지와 실전 잠금 상태, 모의 2~4주 → 소액 실전 → 확대 순서, 비상 브레이크·수동 개입 3가지를 안내했다. 규칙·수치는 대외 비공개." },
{ id: 'a510', date: '2026-12-31', cat: '블로그·티스토리', title: "📚 12-31 티스토리 5/5편 공개 — 건강 /30 · 부자 /49 · 한끼 /28 · 딜러리세상 /118 · 가요리뷰 /6", note: "건강 /30 「연말 술자리 숙취 해소법 — 해장술·물·숙취해소제, 근거 있을까」(06:41) · 부자 /49 「복리와 72의 법칙 — 연 3%면 24년, 두 배 되는 시간 (9편)」(09:05) · 한끼 /28 「떡국 황금레시피 15분 — 2027년 신정, 사골 없이 맑은 국물, 맛집 8곳」(10:30) · 딜러리세상 /118 「나노마신 338화로 본편 완결 — 6년 반, 대통령상, 라인망가 2.2억 뷰」(20:00) · 가요리뷰 /6 「12월 31일 밤 편성 — KBS 연기대상·MBC 가요대제전·SBS 연기대상」(20:00). 다섯 편 모두 RSS로 공개 시각을 확인했고 HTTP 200이다.", url: 'https://lkj7670.tistory.com/118' },
{ id: 'a511', date: '2026-12-31', cat: '블로그·티스토리', title: "🎬 딜러리리뷰 《욕망의 덫》 89회 다시보기 게시 (11:30) — KBS2", note: "「욕망의 덫 89회 다시보기 — \"이 약 드시면 대표님 죽을 수도 있어요\", 은설이 약봉지를 낚아챈 밤 (KBS2·웨이브)」가 11:30:25에 게시됐다(네이버 RSS 확인, 224537859909 · HTTP 200).", url: 'https://blog.naver.com/dealerireview/224537859909' },
{ id: 'a512', date: '2026-12-31', cat: '유튜브', title: "🎬 딜러리세상 새 영상 「50대 물류알바의 차 안 점심, 생오이·토마토에 계란전·콩나물무침·김치·공기밥」(265j-bDxdjY) 정비 완료", note: "12-31 13:00 「영상 올렸어 손봐줘」 → 13:40 완료. 설명 800자·타임스탬프 16개·해시태그 15개·태그 63개·영어·일본어 제목·설명·고정 댓글·AI 라벨 「아니요」(실사 촬영). 12-31 21:07 476회 → 2027-01-01 05:10 RSS 877회.", url: 'https://youtu.be/265j-bDxdjY' },
{ id: 'a513', date: '2026-12-31', cat: '유튜브', title: "📊 딜러리세상 조회 — 편의점 도시락 4,138회 · 두부조림 38,398회 · 구독자 196명 (01-01 05:10 RSS)", note: "12-31 21:07 기준 계란전 한상 476회·편의점 도시락 3,609회·두부조림 38,019회·보쌈 8,555회·시래기 8,332회·육개장 2,879회. 2027-01-01 05:10 RSS 기준 계란전 한상 877회·편의점 도시락 4,138회·두부조림 38,398회·보쌈 8,598회·시래기 8,401회·육개장 2,962회·비르 타윌 874회, 구독자 196명.", url: 'https://www.youtube.com/watch?v=xjTzR4FJOHk' },
{ id: 'a514', date: '2026-12-31', cat: '유튜브', title: "🎵 음악 2곡 「50대 힘내」·「피아노와기타」 딜러리세상 본채널에 일부 공개 업로드 (17:07)", note: "「앱에서 틀면 중간에 짤린다」 요청으로 30분 반복본 「50대 힘내」(hOdc75dhUEs · 30:01)와 25분 「피아노와기타」(Je9jHsm_g0A · 25:01)를 일부 공개(듣기 전용)·AI 라벨 예로 올렸다. 표지 2장(1280×720), 용량 때문에 WebM으로 업로드. 2027-01-01 05:10 oEmbed 정상(저작권 검사 결과는 확인 중).", url: 'https://youtu.be/hOdc75dhUEs' },
{ id: 'a515', date: '2026-12-31', cat: '유튜브', title: "📰 「오늘 뉴스 30초」 3호 공개(07:03) — 「오늘 밤 11시 반 지나면, 공짜로 챙길 13만 원 날아갑니다」 · 4호 01-01 06:00 예약", note: "3호(kmmLMYP5stc · 62.9초 · 아나운서 톤 3번 첫 적용 · AI 라벨 예 · 고정 댓글)가 07:03~07:05에 공개됐다. 4호(_u_xWy2pImo · 「연봉 5천 직장인, 세금 19만 원 아낼 길 열렸습니다」 · 63.1초)는 2027-01-01 06:00 예약. 12-31 21:07 기준 3호 2회·2호 349회.", url: 'https://youtube.com/shorts/kmmLMYP5stc' },
{ id: 'a516', date: '2026-12-31', cat: '유튜브', title: "🌧️ 「잠깐 쉬어가기」 1호 「새벽 2시 빗소리, 편의점 창가 어묵 국물 김」(cJcCzJmUZ0c) 공개(06:59) — 1,225회", note: "AI 라벨 예·태그 12개·첫 댓글 등록(고정은 스튜디오 1회성 인증이 필요해 일반 댓글). 2027-01-01 05:10 RSS 1,225회.", url: 'https://youtube.com/shorts/cJcCzJmUZ0c' },
{ id: 'a517', date: '2026-12-31', cat: '유튜브', title: "🏠 「생활 집안 비밀노트」 1호 수세미(07:23) · 「신기한 동물들」 1호 딱따구리(09:00) · 「자동차 비밀노트」 2호(12:00) 공개", note: "생활 집안 1호(J6Yc-qdlnus 「주방 수세미, 삶거나 전자레인지 돌릴수록 더 위험한 세균만 남을 수 있습니다」) · 신기한 동물들 1호(d0dZTG48HOg 「딱따구리 머리는 충격을 흡수하지 않습니다, 단단한 망치일 뿐입니다」) · 자동차 비밀노트 2호(lt3iNen7tUM 「앞유리 검은 점, 장식이 아니라 접착제를 지키는 자외선 차단막입니다」 · 1,140회). 자동차 비밀노트 1호는 1,217회.", url: 'https://youtube.com/shorts/d0dZTG48HOg' },
{ id: 'a518', date: '2026-12-31', cat: '유튜브', title: "🚗 「자동차 비밀노트」 3호(01-01 12:00) · 4호 「속도계 오차」(01-02 12:00) 예약 완료", note: "3호 NTDCCzcjvSc 2027-01-01 12:00 · 4호 -a9hr-HC_Ro 2027-01-02 12:00 예약(oEmbed 403으로 비공개 예약 상태 확인). 4호는 「속도계 100을 찍어도 실제는 85.5km」 주제로 라벨 겹침 0건을 확인했다.", url: 'https://youtube.com/shorts/NTDCCzcjvSc' },
{ id: 'a519', date: '2026-12-31', cat: '유튜브', title: "🚙 「Korean Car Lunch」 2호 v2 「Braised Tofu」 공개 — 1,248회 (1호 1,078회 넘어)", note: "N5hyAfeo70E 「Korean Worker's Car Lunch | Braised Tofu, Egg Pancake & Kimchi ASMR #Shorts」 · 표기 Braised tofu로 통일 · RSS 게시 12-31 07:58 · 2027-01-01 05:10 RSS 1,248회(1호 A3XFhW4wG48 1,078회).", url: 'https://youtube.com/shorts/N5hyAfeo70E' },
{ id: 'a520', date: '2026-12-31', cat: '유튜브', title: "🎓 「오늘의 생활법·돈 상식」(@생활법돈상식) 채널 개편 — 이름·핸들·설명·프로필·배너 완료 · 1팀에 이번 주 제작 배정", note: "기존 @lkj7670 채널을 새로 만들지 않고 이름만 바꿨다. 이름 「오늘의 생활법·돈 상식」 · 핸들 @생활법돈상식 · 설명 111/1000자(공식 법령·1차 출처 기준, 개별 법률·세무 자문 아님 문구) · 딥네이비+골드 프로필(법·돈)과 배너(안전 영역 1546×423). 50대 이상이 꼭 알아야 할 돈·세금·연금·생활 법률·도로교통법 상식을 매일 1편 올리고, 이번 주(1/1~1/7) 제작·업로드는 1팀이 맡는다.", url: 'https://www.youtube.com/@생활법돈상식' },
{ id: 'a521', date: '2026-12-31', cat: '유튜브', title: "💡 틱톡 「한입지식」 1호 「카드 결제 문자 알림」 06:22 공개 — @dyg2fkuwp3ab", note: "한입지식 1호(카드 결제 문자 알림)가 06:22~06:25에 틱톡 @dyg2fkuwp3ab에 공개됐다(팔로워 15명). 1월 1주 주제는 가벼운 생활·심리 3편(아침 스누즈·환상 진동·가위바위보의 심리)으로 확정됐다.", url: 'https://www.tiktok.com/@dyg2fkuwp3ab/video/7725210443500752180' },
{ id: 'a522', date: '2026-12-31', cat: '공모전·문서', title: "📅 1월 1주 7채널 주제 최종 확정 — 1차 출처·반전 훅이 붙은 정예 21편", note: "자동차 비밀노트(속도계 오차·타이어 DOT 10년·루프 화물박스 연비), 신기한 동물들(코끼리 하루 2시간 수면·폭탄 흰개미·철새 자기장 눈), Korean Car Lunch(뽀글이 라면·알배추 쌈밥·어머니 반찬), 한끼의 첫걸음(#07 규동 → #08 부대찌개 → #09 베트남 쌀국수 · firstmeal.tistory.com 글 번호 순서), 한입지식(아침 스누즈·환상 진동·가위바위보), One Korea a Day(K-팝 아이돌 일정·리뷰 — IU 정규 6집·골든디스크어워즈 하노이·Stray Kids 리노 첫 솔로), Dealer's World(한끼 영어판 #02 뚝배기 순두부찌개·#03 감바스 알 아히요·#04 제육볶음). 세 번의 수정 끝에 06:56에 최종 승인 — 한끼는 티스토리 번호 순서 그대로, Dealer's World는 식단표 같은 안내 글을 빼고 실제 요리만 올린다." },
{ id: 'a523', date: '2026-12-31', cat: '공모전·문서', title: "📋 12-31 아침 지시 3가지 — 인기 키워드 우선 주제 선정 · 총괄은 문지기 · 한 주 앞선 사전 조사", note: "① 각 채널 분야의 인기 키워드(유튜브·틱톡 자동완성, 구글 트렌드, 네이버 데이터랩, X 트렌드)를 먼저 모아 1차 출처·반전 훅과 겹치는 소재만 후보로 올리고, 보고 표에 인기 키워드 열을 붙인다 ② 「어? 궁금하네」가 없는 교과서 상식형은 총괄이 먼저 거른다 ③ 다음 주(1/8~1/14) 11개 채널 사전 조사를 미리 받아 승인만 누르게 한다. 2027년 1월 안에 세팅을 끝내는 것이 목표다." },
{ id: 'a524', date: '2026-12-31', cat: '공모전·문서', title: "🌏 해외 3채널(Korean Car Lunch · One Korea a Day · Dealer's World) 6단계 성장 로드맵 시범 적용 확정", note: "「초보 유튜버 6단계 성장 로드맵」을 숏폼용으로 압축해 해외 3채널에만 시범 적용한다 — 첫 10편 20~45초 · 첫 0.0~1.0초 배지+결과 숫자 · 계속 시청 65%+ · 루프 100%+ · 채널별 단일 포맷 고정 · 1,000회를 넘은 편은 틀 유지·소재 교체 3~5편 · 10편 뒤 3지표 확인 · 4~5편 중 1편 현장감 한 줄. 확정 전에 팀로 먼저 지시를 보내지 않는다는 규칙도 함께 세웠다." },
{ id: 'a525', date: '2026-12-31', cat: '공모전·문서', title: "🎵 틱톡 3원칙 플레이북 — 첫 프레임 한 줄 훅 · 이미지 캐러셀 혼합 · 설명란 키워드 검색 최적화", note: "「2026 지금 바로 사용할 수 있는 틱톡 전략 3가지」를 분석해 work/tiktok-playbook.md로 정리했다 — ① 영상 위 한 줄 텍스트 후킹(첫 프레임, 핵심 검색어 포함) ② 이미지 캐러셀(슬라이드)을 주기적으로 섞기 ③ 설명란 키워드를 화면 글씨와 맞추기 + 업로드 체크리스트. 강의에 나온 상승 수치는 거르고 원리만 채택했고, 대상은 직접 관리하는 틱톡 3계정(딜러리세상·한입지식·행운통계실)이다.", path: 'work/tiktok-playbook.md' },
{ id: 'a526', date: '2026-12-31', cat: '웹앱', title: "💳 전자명함 블랙&골드 v3 라이브 배포 — 전 채널 29개 · 검사 76항목 통과 (4c822e8)", note: "첫 화면 6버튼(전화·문자·연락처 저장·명함 이미지·QR 공유·링크 복사) + 6탭(전체·사업·도구·블로그·유튜브·틱톡·SNS·쇼핑·여행 접기). 사업·도구 5 · 블로그 7 · 유튜브 11 · 틱톡·SNS 6 · 링크 49개, og-image 새로 적용. 390×844·360×800·1280×800 화면에서 콘솔 오류 0·가로 넘침 0 확인. 업무폰만 표기했다.", url: 'https://lkj7670.github.io/Dealer-card/' },
{ id: 'a527', date: '2026-12-31', cat: '웹앱', title: "🧑‍💻 「딜러리 2.5D 가상 사무실」 1차 MVP 완성 — 총괄실·1팀방·2팀방·승인 대기함 (비공개·읽기 전용)", note: "누가 지금 무슨 일을 하는지 폰에서 한눈에 보려고 만든 비공개 미니앱 1차 MVP. 총괄실·1팀방(개인)·2팀방(회사 분리)·승인 대기함(5건)으로 나누고, 캐릭터 이름 칩을 누르면 지금 하는 일·최근 보고서·오늘 타임라인이 열린다. 휴대폰 390×844·데스크톱 1280×800 화면 확인, 계좌·비밀번호·전화번호·이메일·민감 정보 필터 0건. 주소는 비공개다." },
{ id: 'a528', date: '2026-12-31', cat: '공모전·문서', title: "🔥 쉬운비서 하루 12-31 트렌드·요즘 말 4건 라이브 반영 (6d969ff)", note: "치아 없어도 임플란트 2개(65세 이상 건강보험 지원·부분 틀니까지, 1인 230만 원), 새해 첫날 체감 -20도(해돋이 7시 32분), 요즘 말 「샤갈」, 스타일·생활 「효도짤」 4건을 갱신해 라이브에 반영했다." },
{ id: 'a529', date: '2026-12-31', cat: '공모전·문서', title: "📅 이번 주 전 채널 업로드 일정표 v3 — 채널×날짜 엑셀 달력형 (사진 + .xlsx)", note: "세로=채널, 가로=날짜(12/31~1/7) + 날짜 미확정(대기) 열. 색은 초록=완료·파랑=예약 완료·노랑=1팀 회신 대기·보라=매일 예정. v2 뒤 1팀 정정으로 반려된 구 주제가 섞인 칸을 바로잡아 v3 정정본을 냈다.", path: 'work/reports/전채널-이번주-업로드-일정표-2026-12-31.xlsx' },
{ id: 'a530', date: '2026-12-31', cat: '공모전·문서', title: "⏰ 새 루틴 2종 등록 — 매주 토요일 차주 7일치 전 채널 보고(09:00) · 큰딸 졸업식 전날 준비물 체크(2027-01-06 19:00)", note: "① 모든 채널의 다음 주 일주일치 정리 보고를 매주 토요일 09:00으로 등록(첫 보고 2027-01-02 09:01) ② 2027-01-07 중학교 졸업식을 앞둔 전날 19:00에 꽃다발·복장·배터리·이동 시각을 점검하는 일회 알림 등록. 무거운 제작·업로드·대량 점검은 1팀이 밤에 와이파이가 붙었을 때 몰아서 하기로 했다. 두 루틴 모두 개인 일정만 담았다." },
{ id: 'a531', date: '2026-12-31', cat: '공모전·문서', title: "🔎 티스토리 5곳 색인 점검 — 기술 차단 없음 · 네이버 서치어드바이저 0/5 · 구글 서치콘솔 1/5", note: "아침 통계에서 다섯 곳 모두 검색 유입이 없어 점검에 들어갔다. robots.txt·/rss·/sitemap.xml·최신 글 HTTP 200, noindex 없음(설정 변경 0건). 원인은 ① 네이버 서치어드바이저 0/5·구글 서치콘솔 1/5(부자의첫걸음만) ② 신생 블로그 + 반쪽 주간 집계(12/28~30 사흘치 17회). 제안(승인 대기): 다섯 곳 네이버·네 곳 구글 소유확인 태그와 sitemap/rss 제출 → 1/7 재측정." },
{ id: 'a532', date: '2026-12-31', cat: '공모전·문서', title: "📊 12-31 밤 21:10 전 채널 보고 — 블로그 6/6 공개 · 유튜브 11곳 · 틱톡 3곳", note: "티스토리 5편(06:41·09:05·10:30·20:00·20:00)과 딜러리리뷰 《욕망의 덫》 89회(11:30)가 모두 공개된 것을 확인했다. 틱톡은 딜러리세상 3,185명(오늘 새 영상 없음·최신 12/29), 행운통계실 1호 공개 완료, 한입지식 1호 공개. 유튜브는 10곳 + 오늘의 생활법·돈 상식." },
{ id: 'a533', date: '2026-12-31', cat: '공모전·문서', title: "🛠️ 12-31 연말 휴장 — 노트북 자동매매 쉼, 다음 거래일 2027-01-04 재개 (수치 비공개)", note: "12-31·01-01 한국 증시 휴장으로 노트북 자동매매 보고가 쉬었고, 다음 거래일 2027-01-04(월) 12:30 점심 보고부터 다시 돈다. 12-31 새벽 익절·손절 규칙 비교 백테스트는 완료돼 현행 규칙(고정 익절 없음·손절·만기 청산)을 유지한다." },
{ id: 'a534', date: '2026-12-31', cat: '공모전·문서', title: "📝 12-31 밤 10시 대화·결정 기록(533줄) + 검토 대기 215~227 정리", note: "그날의 결정·이유·취향을 「오늘의 대화·결정 기록」으로 남겼다. 검토 대기에 새 번호 215~227을 붙여 1팀 대기(달력표·색인 점검·생활법 제작·잠깐 쉬어가기 중급 인증·해외 3채널 6단계·한끼 #07~09)와 확인 대기(2.5D 가상 사무실 2차·전자명함 이미지 모달·음악 2곡 저작권 검사)를 나눴다." },
{ id: 'a535', date: '2027-01-01', cat: '블로그·티스토리', title: "📚 01-01 티스토리 5/5편 공개 — 건강 /31 · 부자 /50 · 한끼 /29 · 딜러리세상 /119 · 가요리뷰 /7", note: "건강 /31 「노로바이러스 장염 7주 연속 증가 — 굴 85℃ 1분, 손 씻기 30초, 락스 1:39」(06:27) · 부자 /50 「국민연금 10%·최저임금 10,700원 — 2027년 1월 1일부터 달라지는 월급·세금 5가지」(09:05) · 한끼 /29 「미국 남부 새해 첫날 호핑 존 — 검은눈콩밥 20분, 콜라드 그린·콘브레드」(10:30) · 딜러리세상 /119 「2027년 달라지는 자동차 세금 — 전기차 통행료 20%, 개소세 200만 원, 하이브리드 감면 종료」(20:00) · 가요리뷰 /7 「KBS 연기대상 남궁민·장혁, SBS 소지섭 대상 — 12월 31일 밤 결산」(20:00). 다섯 편 모두 RSS 공개 시각과 HTTP 200을 확인했다.", url: 'https://lkj7670.tistory.com/119' },
{ id: 'a536', date: '2027-01-01', cat: '블로그·티스토리', title: "🎬 딜러리리뷰 《엄마가 미쳤어요》 69회 다시보기 게시 (11:20) — KBS1", note: "「엄마가 미쳤어요 69회 다시보기 — \"우리 엄마, 많이 아파\", 숨긴 병이 온 집 안의 일이 된 밤 (KBS1·웨이브)」가 11:20:00에 게시됐다(네이버 RSS 확인 · 224539147366 · HTTP 200). 원고 7,625자·자체 카드 2장·광고·제휴 링크 0건.", url: 'https://blog.naver.com/dealerireview/224539147366' },
{ id: 'a537', date: '2027-01-01', cat: '유튜브', title: "🎬 딜러리세상 새해 첫 점심 「어묵볶음·사과 넣은 물김치에 공기밥」(Fb8kONqp2Mg) 정비 완료", note: "01-01 13:23 「영상 올렸어」 → 13:53 완료. 제목 「2027년 새해복많이받으세요~~ | 50대 물류알바의 새해 첫날 차 안 점심, 어묵볶음·사과 넣은 물김치에 공기밥」·설명 909자·태그 62개·썸네일 「어묵 한상」·AI 라벨 「아니요」(실사 촬영). 01-01 21:05 893회(좋아요 16) → 2027-01-02 05:05 RSS 1,966회(좋아요 20).", url: 'https://youtu.be/Fb8kONqp2Mg' },
{ id: 'a538', date: '2027-01-01', cat: '유튜브', title: "📊 딜러리세상 조회 — 구독자 208명 · 편의점 도시락 5,384회 · 두부조림 39,220회 · 계란전 한상 1,599회 (01-02 05:05 RSS)", note: "딜러리세상 구독자 208명·영상 44개(01-02 05:05). RSS 기준 새해 첫 점심 1,966회·계란전 한상 1,599회·편의점 도시락 5,384회·두부조림 39,220회(좋아요 206)·보쌈 8,883회·시래기 8,695회·육개장 3,056회·비르 타윌 874회. 01-01 21:05 기준으로는 계란전 한상 1,441회·편의점 도시락 4,911회·두부조림 38,944회·새해 첫 점심 893회였다. 유효 시청 426/4,000시간(10.7%, 12/25 기준)은 그대로다.", url: 'https://www.youtube.com/watch?v=xjTzR4FJOHk' },
{ id: 'a539', date: '2027-01-01', cat: '유튜브', title: "📰 「오늘 뉴스 30초」 4호(_u_xWy2pImo) 06:00 공개 — 69회 · 5호(01-02 06:00)·6호(01-03 06:00) 예정", note: "4호 「연봉 5천 직장인, 세금 19만 원 아낼 길 열렸습니다」가 01-01 06:00에 공개돼 01-02 05:05 RSS 69회다(3호 2회·2호 350회). 5호 「버스·지하철 40% 공제, 올해부터 없습니다」(완성 대본 140.5초·26컷·788음절·아나운서 톤 3번)는 01-02 06:00 예정. 6호(01-03 06:00)는 01-01 22:50 후보 2번 「중소기업 점심값 20%, 신청해야 받습니다 (월 최대 4만 원)」로 확정돼 04:01 반영됐다(지자체 참여·모집 공고 확인 조건 문구 포함). 관측 구독자 4명.", url: 'https://youtube.com/shorts/_u_xWy2pImo' },
{ id: 'a540', date: '2027-01-01', cat: '유튜브', title: "🚗 「자동차 비밀노트」 3호 공개(12:00) 987회 · 4호 01-02 12:00 예약", note: "3호(NTDCCzcjvSc 「고속도로 노면 일정한 홈, 소음이 아니라 수막현상을 막으려는 겁니다」)가 01-01 12:00에 공개돼 01-02 05:05 RSS 987회(좋아요 3). 1호 1,214회·2호 1,192회. 4호(-a9hr-HC_Ro · 「속도계 오차」)는 oEmbed 403으로 비공개 예약을 확인했고 2027-01-02 12:00 예약이다.", url: 'https://youtube.com/shorts/NTDCCzcjvSc' },
{ id: 'a541', date: '2027-01-01', cat: '유튜브', title: "🆕 신규 4채널·해외 채널 조회 (01-02 05:05 RSS) — 잠깐 쉬어가기 1호 1,244회 · 신기한 동물들 1호 238회", note: "잠깐 쉬어가기 1호(cJcCzJmUZ0c) 1,244회 · 신기한 동물들 1호 딱따구리(d0dZTG48HOg) 238회 · 생활 집안 비밀노트 1호 수세미(J6Yc-qdlnus) 10회 · Korean Car Lunch 2호(N5hyAfeo70E) 1,260회·1호 1,079회 · 한끼의 첫걸음 #06 참치김치찌개 1,250회·#05 1,213회·#04 1,313회·#03 1,260회·#02 1,156회·#01 1,297회 · One Korea a Day 4호 온돌 29회·3호 635회·2호 722회·1호 161회 · Dealer's World 1호 4회.", url: 'https://youtube.com/shorts/cJcCzJmUZ0c' },
{ id: 'a542', date: '2027-01-01', cat: '유튜브', title: "🎓 「오늘의 생활법·돈 상식」 첫 주(1/1~1/7) 7편 승인 + 1호 대본(임플란트 2개·85.0초·15컷) — 첫 영상 공개 전", note: "01-01 06:40 「7편 전체 + 1호 대본 그대로 승인(오늘 밤 제작 착수)」. 7편: 1호 임플란트 2개 보험(85.0초·15컷) · 2호 장기요양 0.9448%→0.9994% · 3호 연금 보험료 반값(월 100만 원 미만) · 4호 숨긴 코인 상속세 일괄조회 · 5호 하청 임금 원청 지급(「건설·조선 한정」 범위 보정) · 6호 자녀가 부모 운전면허 검사 요청(2027-10-14 시행) · 7호 전월세 안심신탁·주택연금. 01-02 05:05 기준 채널 영상 0개로 첫 공개 전이다.", url: 'https://www.youtube.com/@생활법돈상식' },
{ id: 'a543', date: '2027-01-01', cat: '유튜브', title: "🛒 새 채널 「마트·편의점 알짜표」 확정 — 이름·로고 + 첫 주 7편·1호(CU 733원 라면 53.0초) 제작 승인", note: "01-01 12:19 주제 「편의점·마트 숨은 꿀조합」 → 12:21 이름 「마트·편의점 알짜표」 확정. 로고 downloads/convenience-mart-profile.png(12:19). 첫 주 7편(CU 2·이마트24 3·GS25 1·세븐일레븐 1) + 1호 대본 319줄(「CU 치트키 라면 3컵 2,200원, 컵당 약 733원」 53.0초·12컷). 13:59 승인. 6호 GS25·7호 세븐일레븐은 공식 공지 재확인 전 제작 금지. 1호는 01-02 오전~낮 공개 목표다.", path: 'work/team-intel/2027-01-01/1228-마트편의점알짜표-첫주7편-1호대본.md' },
{ id: 'a544', date: '2027-01-01', cat: '유튜브', title: "💄 새 채널 「미용의이론학」 1호 썬크림 2버전 비교 → v1 확정 — 업로드 세트 준비 완료, 빈 계정 자리 대기", note: "01-01 15:48 기획안 608줄 → 15:56 이름 유지+첫 주 7편·1호 제작 승인 → 18:49 MP4 2종(v1·v2)+비교표 122줄 → 18:55 v1 확정. v1은 밝은 파스텔·16컷(3.73초)·여성 보이스·질문형 훅 「콩알만큼?」, v2는 다크 네이비·26컷·남성 보이스·반전 훅. 둘 다 59.733초·279음절·Safe Zone 이탈 0건·금지어 0건. 20:55 최종 패키지 25.17MiB·1080×1920·30fps·제목 「선크림은 두 손가락만큼, 덧바르기는 수시로」·설명에 식약처 기준·광고 아님 문구·출처 4곳·합성 라벨 「예」. 채널 만들 빈 계정 자리 확인 전 업로드 0건.", path: 'work/team-intel/2027-01-01/1849-미용의이론학-1호-비교표.md' },
{ id: 'a545', date: '2027-01-01', cat: '공모전·문서', title: "🧵 개인 쓰레드 「살림 장보기 노트」 8주 안전 실험 — 0주차 세팅 패키지 준비 완료 (외부 실행 0건)", note: "01-01 15:03 1팀 개인 쓰레드 시작 승인. 계정 이름 「살림 장보기 노트」·소개글 A안·프로필 이미지(1080×1080 PNG, 직접 그린 노트·장바구니 그림)·Day 1 첫 글(2027-01-05 06:45 추천)·댓글 유도 질문·쿠팡 파트너스 웹사이트 목록 등록 절차까지 한 장 카드로 준비 완료(22:04 도착). 1~2주차(1/5~1/18)는 링크 0건. 가입·본인 인증은 직접 한다.", path: 'work/team-intel/2027-01-01/2204-살림장보기노트-0주차-설정카드.md' },
{ id: 'a546', date: '2027-01-01', cat: '공모전·문서', title: "🛍️ 쓰레드·쿠팡 파트너스 전체 기획안(571줄) — 수수료·표기 규칙·8주 안전 실험", note: "쿠팡 파트너스 기본 3%(지급분 원천징수 3.3%→2.2%·최소 지급 1만 원·익익월 15일), 「5% 상시」는 틀림(인플루언서 최대 7%·1월 스토어 행사 최대 9%), 「링크 3개」는 공식 근거 없음. 공정위 심사지침상 본문 첫 줄+링크 답글 첫 줄 2중 표기. 대안: 토스쇼핑 쉐어링크 5%·네이버 쇼핑커넥트 3~48%. 3% 기준 보수 월 1,620원·중립 25,920원·낙관 88,200원. 국내 쓰레드 사용자 798만 명(+29.6%).", path: 'work/threads-coupang/2027-01-01-전체-기획안.md' },
{ id: 'a547', date: '2027-01-01', cat: '공모전·문서', title: "🔥 조사 기준 업그레이드 — 구독자 대비 「10배+ 폭발」·중국(도우인·샤오홍슈) 선행 발굴", note: "01-01 13:25 보내온 「돈노리의 떡상의정석」 원리를 자막 전량으로 읽어 정리: ① 대형 채널을 빼고 구독자 대비 배율이 폭발한 꼬꼬마 계정만 고르기 ② 중국 도우인·샤오홍슈 상승 속도순 선행 발굴 ③ 딱딱한 번역투 금지·친구 수다형 구어체 ④ 외부 프로그램 설치·계정 연결 금지. 13:26 1팀 조사 기준을 「단순 1만 뷰」에서 「구독자 대비 10배+ & 중국 선행 발굴」로 업그레이드했다.", path: 'work/china-radar/2027-01-01-douyin-top50-pilot.md' },
{ id: 'a548', date: '2027-01-01', cat: '공모전·문서', title: "🇨🇳 도우인 핫차트 TOP 50 + 종차오방 시범 수집 성공 — 열방 50/50건 · 매일 07:10 자동 루틴 등록", note: "공식 공개 JSON API(GET https://www.iesdouyin.com/web/api/v2/hotsearch/billboard/word/)가 로그인·캡차 없이 HTTP 200·3.8KB·50/50건. so-landing.douyin.com 종차오방(种草榜·쇼핑·소비 성향) 50건도 확보. 산출물 work/china-radar/2027-01-01-douyin-top50-pilot.md(23,258B)·.csv(7,953B)·raw/. 13:57 「매일 아침 07:10 자동 수집 루틴으로 붙이기(정치 제외)」 선택 → scheduled-actions/🇨🇳-도우인-핫차트-top50-아침-수집/ 등록(daily 07:10), 첫 실행 2027-01-02 07:11.", path: 'work/china-radar/2027-01-01-douyin-top50-pilot.md' },
{ id: 'a549', date: '2027-01-01', cat: '공모전·문서', title: "🎓 「애드(ED)」 1~3차(1~30편) 자막 분석 — 3차는 보류(적용 0건)", note: "1차 1~10편(65,444B): 8편 「알고리즘 변화·수익화」 125,752회(10편 합의 48.7%) vs 마인드셋 4편 4,500회 이하. 2차 11~20편(88,815B): 13번 「초보+치명적 실수 4가지」 113,601회(47.7%)·11번 59,644회. 3차 21~30편(101,417B·823줄): 합계 77,286회·평균 7,729회·외부 인용 31건 중 원문 링크 0건. 13:59 통합 카드에서 「애드는 보류」 선택 → 팀 전달·채널 적용 0건.", path: 'work/youtube-study/edward98777/video-catalog.md' },
{ id: 'a550', date: '2027-01-01', cat: '공모전·문서', title: "🎧 「잠깐 쉬어가기」 롱폼 8분~14분 50초 확정 — 15분 이내 인증 불필요 영상으로 먼저", note: "01-01 09:37 「롱폼 뭐지?」 질문 → 15분 초과·맞춤 썸네일은 채널별 중급 기능(전화 인증)이라는 설명 → 09:38 「당분간 15분 이내 영상으로만 먼저 올리기」 선택 → 8분~14분 50초(8분 이상 중간 광고 조건 동시 확보)+자동 대표 썸네일 기준·업로드 보류 해제. 편성은 쇼츠 주4(월·수·금·일 21:00)+롱폼 주2(화·토 22:00)." },
{ id: 'a551', date: '2027-01-01', cat: '공모전·문서', title: "✅ 01-01 아침 일괄 승인 — 오늘 뉴스 5호 · DW #04 최종 대본 · 차주차 partB · 티스토리 색인", note: "06:12 추천 일괄 승인: ① 오늘 뉴스 30초 5호(01-02 06:00) 「버스·지하철 40% 공제, 올해부터 없습니다」 ② Dealer's World #04 제육볶음 영어판 최종본(49.5초·10컷·127단어·원문 불일치 7건 보정) ③ 차주차(1/8~1/14) partB1·partB2 ④ 티스토리 5곳 네이버 서치어드바이저 5곳·구글 서치콘솔 4곳 소유확인·sitemap/rss 제출 + 부자의첫걸음 리디렉션 알림 2건 점검(1/7 재측정)." },
{ id: 'a552', date: '2027-01-01', cat: '공모전·문서', title: "📅 차주차(1/8~1/14) partA 18편 승인 — 자동차 3·신기한 동물들 3·Korean Car Lunch 3·잠깐 쉬어가기 6·생활 집안 3", note: "06:47 1팀 partA 5개 채널 18편 보고서(562줄·91,471B) → 07:54 전체 승인. 잠깐 쉬어가기 롱폼 2편은 전화 인증 확인 전 예약 보류·사전 준비만 한다." },
{ id: 'a553', date: '2027-01-01', cat: '공모전·문서', title: "🎯 콘텐츠 기준 「사람들이 몰랐던 걸 알게 하는 것」·채널당 월 50만 원 목표·4대 자가 업그레이드", note: "16:05 「중요한건 사람들이 몰랐던걸 알게하는거야」 — 조회수 배율보다 시청자가 모르던 사실·원리를 알게 하는 것을 전 채널 훅 기준으로 삼았다. 09:29 각 채널당 월 50만 원 수입 목표(롱폼 1,000회당 약 2,659원→약 18.8만 회·쇼츠 161원→약 310만 회), 09:28 4대 자가 업그레이드 습관(실수 방지 체크리스트·3중 셀프 검수·기록 연속성·잘 먹힌 패턴 누적)을 팀 공통 기준으로 정했다." },
{ id: 'a554', date: '2027-01-01', cat: '공모전·문서', title: "🔔 전 채널 일일 3회 보고 RSS 5곳 복구 — 유튜브 4곳 고유 번호·가요리뷰 주소 저장", note: "22:00 「Rss미확인은 뭐야?」 질문 → 미확인 원인 3가지(유튜브 4곳 UC 번호 누락·가요리뷰 주소 오류·일반 페이지 HTTP 429)를 쉬운 말로 설명 → 22:10 「지금 바로 빠진 채널 번호·가요리뷰 주소 찾아서 목록에 저장하기」 선택. 유튜브 4곳(Dealer's World UCXdmTvRav7u54Ot9aKLC1MQ·자동차 비밀노트 UCmey0PjC-iwJlIJdJzNBdKw·신기한 동물들 UCSqjIXf8jy3u6oRdTfiYEIg·생활 집안 비밀노트 UCycBWKOFOAsmnO5krlUyVWg)과 https://dealergayoreview.tistory.com/rss 모두 HTTP 200을 확인해 📊 전 채널 일일 3회 보고 action.md에 저장했다(2027-01-02 06:30 보고부터 자동 적용)." },
{ id: 'a555', date: '2027-01-01', cat: '웹앱', title: "🔥 쉬운비서 하루 01-01 트렌드·요즘 말 4건 라이브 반영 (1cfb50f)", note: "기초연금 4월부터 오릅니다…월 최대 38만 원(소득 하위 30% 3만 원↑·부부 감액률 10%), 정부 민원 전화 새해부터 110 하나로(15개 기관·무료·24시간), 요즘 말 「럭키맥싱」, 스타일·생활 「새해 첫곡」(우주소녀 「이루리」 6년 연속 1위) 4건을 갱신해 라이브에 반영했다." },
{ id: 'a556', date: '2027-01-01', cat: '공모전·문서', title: "📝 01-01 밤 10시 대화·결정 기록(598줄) + 검토 대기 228~243 정리", note: "그날의 결정·이유·취향을 「오늘의 대화·결정 기록」으로 남겼다(work/notes/2027-01-01-record-by-video.md). 검토 대기에 새 번호 228~243을 붙여 직접 선택 대기(19:04 애드센스 재검토 카드 미응답·미용의이론학 빈 계정 자리)·1팀 제작·공개 확인 대기(마트·편의점 1호·생활법 7편·오늘 뉴스 5호·DW #04·살림 장보기 노트 0주차)·도우인 첫 실행 대기로 나눴다." },
{ id: 'a557', date: '2027-01-01', cat: '공모전·문서', title: "💰 애드센스 재검토 19:00 알림 — 카드 미응답 대기 (딜러리세상 티스토리 기준 새 글 29편·총 88편)", note: "12-25 「담주에 하자」로 미뤄 01-01 19:00 재알림을 띄웠다. 딜러리세상(lkj7670.tistory.com) 기준 새 글 29편(#90~#118)·총 88편, 새 메일 없음. 5지선다 카드가 아직 답을 기다린다(응답 전 재신청 안 함)." },
{ id: 'a558', date: '2027-01-01', cat: '웹앱', title: "🧮 복비·세금 계산기 C6 양도소득세 구현·검증 164/164 — 토큰 만료로 배포 보류 · 확장 일시 중지", note: "10:34 주간 루틴이 C6 양도소득세(+ /guide/capital-gains-tax-2027/) 구현을 시작해 10:56 verify-c6.py 164/164·회귀 전원 통과로 끝났으나 Cloudflare 배포 토큰이 12-30 만료(HTTP 401)로 배포는 대기. 11:20 「이거 반응은 있어?」 질문에 구글 색인 미생성·네이버 미등록·방문 통계 미설치를 솔직히 안내 → 11:23 「유입 확인될 때까지 확장 잠시 멈추고 유튜브·쇼츠에 집중하기」 선택 → 주간 확장 paused: true·C7 설계도만 보관.", url: 'https://bokbi-calc-7o8.pages.dev/' },
{ id: 'a559', date: '2027-01-01', cat: '공모전·문서', title: "🖼️ 프로필 이미지 2종 — 마트·편의점 알짜표 프로필 · 신기한 동물들 엠블럼", note: "downloads/convenience-mart-profile.png(1.06MB)·downloads/strange-animals-profile.png(954KB·다크 네이비 원형 여우+부엉이·글자 없음) 제작. 신기한 동물들 로고 적용 여부는 확인 대기다." },
{ id: 'a560', date: '2027-01-01', cat: '공모전·문서', title: "📊 01-01 밤 21:10 전 채널 보고 — 티스토리 5/5편·딜러리리뷰 69회·유튜브 11곳·틱톡 3곳", note: "티스토리 5편(06:27·09:05·10:30·20:00·20:00)이 모두 공개(22:01 확인)되고 딜러리리뷰 《엄마가 미쳤어요》 69회가 11:20에 게시됐다. 01-01 공개된 유튜브 새 영상은 2편(딜러리세상 새해 첫 점심·자동차 비밀노트 3호)이고 나머지 제작분은 밤 작업 대기다. 틱톡 3곳 실시간 조회는 미확인." },
  ];

  /* =========================================================
     2. 상태
     ========================================================= */
  var state = null;
  var timers = [];
  var bubbleTimer = null;
  var undoAction = null;
  var toastTimer = null;

  function uid() { return Math.random().toString(36).slice(2, 9); }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1 < 10 ? '0' : '') + (d.getMonth() + 1) + '-' +
      (d.getDate() < 10 ? '0' : '') + d.getDate();
  }
  function normTitle(s) { return String(s == null ? '' : s).replace(/\s+/g, '').toLowerCase(); }

  function defaultTasks() {
    return DEFAULT_TASKS.map(function (t) { return { id: t.id, title: t.title, owner: t.owner, stage: t.stage }; });
  }
  function defaultContests() {
    return DEFAULT_CONTESTS.map(function (c) {
      return {
        id: c.id, title: c.title, org: c.org, kind: c.kind, due: c.due,
        reward: c.reward, status: c.status, memo: c.memo, url: c.url || '', dueLabel: c.dueLabel || ''
      };
    });
  }
  function defaultManual() {
    return DEFAULT_MANUAL.map(function (m) { return { id: m.id, title: m.title, text: m.text, copy: m.copy || '' }; });
  }
  function defaultArchive() {
    return DEFAULT_ARCHIVE.map(function (a) {
      return { id: a.id, date: a.date, cat: a.cat, title: a.title, note: a.note, url: a.url || '', path: a.path || '' };
    });
  }

  function defaults() {
    return {
      tasks: defaultTasks(),
      contests: defaultContests(),
      manual: defaultManual(),
      archive: defaultArchive(),
      removed: [],
      fxFilter: '전체',
      contestFilter: '전체',
      archiveCat: '전체',
      archiveQuery: '',
      view: 'office',
      rev: 2
    };
  }

  /* 저장본에 기본값을 "병합"한다.
     - 같은 id 는 저장본 것을 쓰고(사용자가 고친 내용 보존)
     - 예전(v1) 저장본에 랜덤 id 로 들어 있던 기본 항목은 제목으로 찾아 기본 id 를 준다
     - 사용자가 지운 기본 항목은 removed 에 남아 다시 살아나지 않는다 */
  function mergeSaved(saved) {
    var s = (saved && typeof saved === 'object') ? saved : {};
    var out = defaults();
    out.removed = Array.isArray(s.removed) ? s.removed.slice() : [];

    function build(list, defs, mapper) {
      var arr = Array.isArray(list) ? list.slice() : [];
      defs.forEach(function (d) {
        for (var i = 0; i < arr.length; i++) {
          if (normTitle(arr[i].title) === normTitle(d.title) && (!arr[i].id || String(arr[i].id).indexOf('d-') !== 0)) {
            arr[i].id = d.id;
            break;
          }
        }
      });
      defs.forEach(function (d) {
        var exists = arr.some(function (it) { return it.id === d.id; });
        if (!exists && out.removed.indexOf(d.id) < 0) arr.push(mapper(d));
      });
      return arr;
    }

    out.tasks = build(s.tasks, DEFAULT_TASKS, function (d) { return { id: d.id, title: d.title, owner: d.owner, stage: d.stage }; });
    out.contests = build(s.contests, DEFAULT_CONTESTS, function (c) {
      return {
        id: c.id, title: c.title, org: c.org, kind: c.kind, due: c.due,
        reward: c.reward, status: c.status, memo: c.memo, url: c.url || '', dueLabel: c.dueLabel || ''
      };
    });
    out.manual = build(s.manual, DEFAULT_MANUAL, function (m) { return { id: m.id, title: m.title, text: m.text, copy: m.copy || '' }; });
    out.archive = build(s.archive, DEFAULT_ARCHIVE, function (a) {
      return { id: a.id, date: a.date, cat: a.cat, title: a.title, note: a.note || '', url: a.url || '', path: a.path || '' };
    });
    // 사용자가 직접 넣은 항목이 빠지지 않게 한다(기본 id 가 없는 것들).
    if (Array.isArray(s.tasks)) out.tasks = out.tasks.concat(s.tasks.filter(function (t) {
      return t && t.id && !DEFAULT_TASKS.some(function (d) { return d.id === t.id; }) && !out.tasks.some(function (o) { return o.id === t.id; });
    }));
    if (Array.isArray(s.archive)) out.archive = out.archive.concat(s.archive.filter(function (a) {
      return a && a.id && !DEFAULT_ARCHIVE.some(function (d) { return d.id === a.id; }) && !out.archive.some(function (o) { return o.id === a.id; });
    }));

    // 내용이 바뀐 기본 카드는 마지막에 한 번 더 걸러 낸다(사용자 항목으로 되살아나지 않게).
    out.archive = out.archive.filter(function (a) { return RETIRED_IDS.indexOf(a.id) < 0; });

    out.fxFilter = s.fxFilter || '전체';
    out.contestFilter = s.contestFilter || '전체';
    out.archiveCat = s.archiveCat || '전체';
    out.archiveQuery = s.archiveQuery || '';
    out.view = ['office', 'motion', 'contest', 'archive'].indexOf(s.view) >= 0 ? s.view : 'office';
    out.rev = 2;
    return out;
  }

  function load() {
    var saved = null;
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (e) { saved = null; }
    if (!saved) {
      // v1 저장본(랜덤 id·archive 없음)을 그대로 이어받는다. v1 키는 백업으로 남긴다.
      try {
        var old = localStorage.getItem(KEY_V1);
        if (old) saved = JSON.parse(old);
      } catch (e) { saved = null; }
    }
    return mergeSaved(saved);
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 저장 실패는 조용히 넘어감 */ }
  }

  /* =========================================================
     3. 도우미
     ========================================================= */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function todayMidnight() {
    var d = new Date(); d.setHours(0, 0, 0, 0); return d;
  }
  function daysUntil(iso) {
    if (!iso) return null;
    var parts = iso.split('-');
    if (parts.length !== 3) return null;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(d.getTime())) return null;
    return Math.round((d.getTime() - todayMidnight().getTime()) / 86400000);
  }
  function ddayText(iso) {
    var n = daysUntil(iso);
    if (n === null) return { text: '일정 미정', cls: 'done' };
    if (n === 0) return { text: 'D-DAY', cls: 'hot' };
    if (n < 0) return { text: '지남', cls: 'done' };
    if (n <= 3) return { text: 'D-' + n, cls: 'hot' };
    if (n <= 7) return { text: 'D-' + n, cls: 'soon' };
    return { text: 'D-' + n, cls: '' };
  }
  function fmtDate(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    if (p.length !== 3) return iso;
    return Number(p[1]) + '/' + Number(p[2]);
  }
  function staffById(id) {
    for (var i = 0; i < STAFF.length; i++) if (STAFF[i].id === id) return STAFF[i];
    return STAFF[0];
  }
  function showToast(msg, undoFn) {
    var el = $('#toast');
    el.innerHTML = esc(msg) + (undoFn ? '<button class="undo" type="button">되살리기</button>' : '');
    el.hidden = false;
    undoAction = undoFn || null;
    var btn = $('.undo', el);
    if (btn && undoFn) {
      btn.addEventListener('click', function () {
        if (undoAction) { undoAction(); undoAction = null; }
        hideToast();
      });
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, undoFn ? 6000 : 2200);
  }
  function hideToast() { $('#toast').hidden = true; undoAction = null; }

  function accountText(t) {
    return esc(t).replace(/132103354631/g, '<span class="acct">132103354631</span>');
  }

  /* =========================================================
     4. 탭 · 날짜
     ========================================================= */
  function switchView(name) {
    ['office', 'motion', 'contest', 'archive', 'study'].forEach(function (v) {
      var sec = $('#view-' + v);
      if (sec) sec.hidden = (v !== name);
    });
    $$('.tab').forEach(function (b) {
      var on = b.getAttribute('data-view') === name;
      b.classList.toggle('is-active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    state.view = name;
    save();
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (name === 'motion') observeStages();
  }

  function renderToday() {
    var d = new Date();
    var wd = ['일', '월', '화', '수', '목', '금', '토'][d.getDay()];
    var soon = state.contests.filter(function (c) {
      var n = daysUntil(c.due);
      return c.status !== '제외' && n !== null && n >= 0 && n <= 3;
    }).length;
    $('#todayLine').textContent = d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + wd + '요일' +
      (soon ? ' · 임박 ' + soon + '건' : '');
  }

  /* =========================================================
     5. AI 사무실
     ========================================================= */
  function personHTML(s, isLeader) {
    return '<button class="person' + (isLeader ? ' leader' : '') + '" type="button" data-staff="' + s.id + '" ' +
      'aria-label="' + esc(s.name) + ' — ' + esc(s.role) + '">' +
      '<span class="bubble" data-bubble="' + s.id + '">' + esc(s.lines[0]) + '</span>' +
      '<span class="avatar" style="background:' + s.color + '" aria-hidden="true">' + s.emoji + '</span>' +
      '<span class="name">' + esc(s.name) + '</span>' +
      '<span class="desk" aria-hidden="true"></span>' +
      '</button>';
  }

  function renderOffice() {
    var leader = STAFF[0];
    $('#leaderDesk').innerHTML = personHTML(leader, true);
    $('#staffGrid').innerHTML = STAFF.slice(1).map(function (s) { return personHTML(s, false); }).join('');

    $$('.person').forEach(function (p) {
      p.addEventListener('click', function () { openStaff(p.getAttribute('data-staff')); });
    });

    clearInterval(bubbleTimer);
    bubbleTimer = setInterval(rotateBubbles, 5200);
  }

  function rotateBubbles() {
    STAFF.forEach(function (s) {
      var el = $('[data-bubble="' + s.id + '"]');
      if (!el) return;
      var pool = staffLines(s);
      if (pool.length < 2) return;
      el.style.opacity = '0';
      setTimeout(function () {
        var next = pool[(Math.floor(Math.random() * pool.length))];
        if (next && next !== el.textContent) el.textContent = next;
        el.style.opacity = '1';
      }, 280);
    });
  }

  function staffLines(s) {
    var mine = state.tasks.filter(function (t) { return t.owner === s.id && t.stage !== 'done'; });
    var pool = s.lines.slice();
    if (mine.length) pool.unshift(mine[0].title.length > 24 ? mine[0].title.slice(0, 23) + '…' : mine[0].title);
    return pool;
  }

  function openStaff(id) {
    var s = staffById(id);
    var mine = state.tasks.filter(function (t) { return t.owner === s.id; });
    var open = mine.filter(function (t) { return t.stage !== 'done'; });
    var done = mine.filter(function (t) { return t.stage === 'done'; });
    var list = open.concat(done).slice(0, 4);

    var rows = list.map(function (t) {
      var st = t.stage === 'doing' ? '#e6a23c' : t.stage === 'review' ? '#6b5cc4' : '#2c8b73';
      return '<div class="staff-task"><span class="dot" style="background:' + st + '"></span><span>' +
        esc(t.title) + '</span></div>';
    }).join('');
    if (!rows) rows = '<div class="empty">지금 맡은 일이 없어요. 아래 버튼으로 일을 맡겨 보세요.</div>';

    $('#staffTitle').textContent = s.name + ' · ' + s.role;
    $('#staffBody').innerHTML =
      '<div class="staff-hero"><span class="avatar" style="background:' + s.color + '" aria-hidden="true">' + s.emoji + '</span>' +
      '<div><h3>' + esc(s.name) + '</h3><p>' + esc(s.role) + '</p></div></div>' +
      '<p class="legend">맡은 일 ' + open.length + '건 진행 · 완료 ' + done.length + '건</p>' +
      rows +
      '<div class="staff-actions">' +
      '<button class="btn primary" type="button" id="assignBtn">일 맡기기</button>' +
      '<button class="btn ghost" type="button" id="staffManualBtn">📘 매뉴얼</button>' +
      '</div>';
    openSheet('#staffSheet');

    $('#assignBtn').addEventListener('click', function () {
      closeSheet('#staffSheet');
      switchView('office');
      $('#taskOwner').value = s.id;
      $('#taskTitle').focus();
      showToast(s.name + '에게 일을 맡겨 보세요');
    });
    $('#staffManualBtn').addEventListener('click', function () {
      closeSheet('#staffSheet');
      openManual();
    });
  }

  function renderStats() {
    var doing = state.tasks.filter(function (t) { return t.stage === 'doing'; }).length;
    var review = state.tasks.filter(function (t) { return t.stage === 'review'; }).length;
    var soon = state.contests.filter(function (c) {
      var n = daysUntil(c.due);
      return c.status !== '제외' && n !== null && n >= 0 && n <= 7;
    }).length;
    $('#officeStats').innerHTML =
      '<div class="stat"><b>' + doing + '</b><span>진행 중</span></div>' +
      '<div class="stat gold"><b>' + review + '</b><span>검토 대기</span></div>' +
      '<div class="stat urgent"><b>' + soon + '</b><span>7일 안 임박</span></div>';
  }

  function renderBoard() {
    var counts = { doing: 0, review: 0, done: 0 };
    state.tasks.forEach(function (t) { if (counts[t.stage] != null) counts[t.stage]++; });
    $('#boardCount').textContent = state.tasks.length + '개';

    $('#board').innerHTML = STAGES.map(function (st) {
      var list = state.tasks.filter(function (t) { return t.stage === st.id; });
      var cards = list.map(function (t) {
        var idx = STAGES.findIndex(function (s) { return s.id === t.stage; });
        var owner = staffById(t.owner);
        return '<article class="task' + (t.stage === 'done' ? ' done' : '') + '" data-id="' + t.id + '">' +
          '<div class="task-top"><p class="task-title">' + esc(t.title) + '</p></div>' +
          '<div class="task-meta"><span class="owner">' + owner.emoji + ' ' + esc(owner.name) + '</span></div>' +
          '<div class="task-actions">' +
          '<button class="mini tobox" type="button" data-act="archive" aria-label="보관실로 보내기" title="보관실로 보내기">📦</button>' +
          '<button class="mini" type="button" data-act="prev" aria-label="이전 단계로" ' + (idx === 0 ? 'disabled' : '') + '>◀</button>' +
          '<button class="mini" type="button" data-act="next" aria-label="다음 단계로" ' + (idx === STAGES.length - 1 ? 'disabled' : '') + '>▶</button>' +
          '<button class="mini del" type="button" data-act="del" aria-label="삭제">✕</button>' +
          '</div></article>';
      }).join('');
      return '<section class="col" data-stage="' + st.id + '">' +
        '<div class="col-head"><h3><span class="dot"></span>' + st.name + '</h3><span class="n">' + list.length + '</span></div>' +
        '<div class="col-list">' + (cards || '<div class="empty" style="padding:14px 8px;font-size:12px">비어 있어요</div>') + '</div>' +
        '</section>';
    }).join('');

    $$('#board .task').forEach(function (card) {
      card.addEventListener('click', function (ev) {
        var btn = ev.target.closest('button[data-act]');
        if (!btn) return;
        var id = card.getAttribute('data-id');
        var act = btn.getAttribute('data-act');
        var task = state.tasks.find(function (t) { return t.id === id; });
        if (!task) return;
        if (act === 'del') {
          var idx = state.tasks.indexOf(task);
          state.tasks.splice(idx, 1);
          if (String(task.id).charAt(0) === 't' && DEFAULT_TASKS.some(function (d) { return d.id === task.id; })) {
            state.removed.push(task.id);
          }
          save(); renderBoard(); renderStats();
          showToast('할 일을 지웠어요', function () {
            state.tasks.splice(Math.min(idx, state.tasks.length), 0, task);
            state.removed = state.removed.filter(function (r) { return r !== task.id; });
            save(); renderBoard(); renderStats();
          });
          return;
        }
        if (act === 'archive') {
          var at = state.tasks.indexOf(task);
          var owner = staffById(task.owner);
          state.tasks.splice(at, 1);
          var arch = {
            id: uid(), date: todayISO(), cat: catForOwner(task.owner),
            title: task.title, note: '작업 보드에서 보낸 카드 · ' + owner.name,
            url: '', path: ''
          };
          state.archive.unshift(arch);
          save(); renderBoard(); renderStats(); renderArchiveAll();
          showToast('보관실로 옮겼어요', function () {
            state.archive = state.archive.filter(function (a) { return a.id !== arch.id; });
            state.tasks.splice(Math.min(at, state.tasks.length), 0, task);
            save(); renderBoard(); renderStats(); renderArchiveAll();
          });
          return;
        }
        var cur = STAGES.findIndex(function (s) { return s.id === task.stage; });
        var next = act === 'next' ? Math.min(cur + 1, STAGES.length - 1) : Math.max(cur - 1, 0);
        if (next !== cur) {
          task.stage = STAGES[next].id;
          save(); renderBoard(); renderStats();
          showToast('「' + (task.title.length > 14 ? task.title.slice(0, 14) + '…' : task.title) + '」 → ' + STAGES[next].name);
        }
      });
    });
  }

  function initTaskForm() {
    $('#taskOwner').innerHTML = STAFF.map(function (s) {
      return '<option value="' + s.id + '">' + s.emoji + ' ' + s.name + '</option>';
    }).join('');
    $('#taskForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var title = $('#taskTitle').value.trim();
      if (!title) return;
      state.tasks.unshift({
        id: uid(), title: title,
        owner: $('#taskOwner').value,
        stage: $('#taskStage').value
      });
      save();
      $('#taskTitle').value = '';
      renderBoard(); renderStats();
      showToast('작업 보드에 올렸어요');
    });
  }

  /* =========================================================
     6. 모션 효과 사전
     ========================================================= */
  function renderMotionFilters() {
    var cats = ['전체', '등장', '퇴장', '강조', '자막', '카메라', '전환'];
    $('#motionFilters').innerHTML = cats.map(function (c) {
      var n = c === '전체' ? FX.length : FX.filter(function (f) { return f.cat === c; }).length;
      return '<button class="filter' + (state.fxFilter === c ? ' is-on' : '') + '" type="button" data-cat="' + c + '">' +
        c + ' ' + n + '</button>';
    }).join('');
    $$('#motionFilters .filter').forEach(function (b) {
      b.addEventListener('click', function () {
        state.fxFilter = b.getAttribute('data-cat');
        save(); renderMotionFilters(); renderMotion();
      });
    });
    $('#motionCount').textContent = FX.length + '종';
  }

  function renderMotion() {
    var list = state.fxFilter === '전체' ? FX : FX.filter(function (f) { return f.cat === state.fxFilter; });
    $('#motionGrid').innerHTML = list.map(function (f, i) {
      return '<article class="fx-card" data-fx="' + f.id + '">' +
        '<div class="stage" data-stage="' + f.id + '" role="img" aria-label="' + esc(f.name) + ' 미리보기">' +
        f.html + '</div>' +
        '<div class="fx-head"><span class="fx-name">' + esc(f.name) + '</span>' +
        '<span class="chip ' + catChip(f.cat) + '">' + f.cat + '</span></div>' +
        '<p class="fx-desc">' + esc(f.desc) + '</p>' +
        '<p class="fx-prompt" data-prompt="' + f.id + '">' + esc(f.prompt) + '</p>' +
        '<div class="fx-actions">' +
        '<button class="btn copy" type="button" data-copy="' + f.id + '">프롬프트 복사</button>' +
        '<button class="btn ghost replay" type="button" data-replay="' + f.id + '" aria-label="다시 보기">↻</button>' +
        '</div>' +
        '</article>';
    }).join('');
    bindMotionCards();
    observeStages();
  }

  function catChip(cat) {
    return cat === '등장' ? 'blue' : cat === '퇴장' ? 'dim' : cat === '강조' ? 'gold' :
      cat === '자막' ? 'coral' : cat === '카메라' ? 'violet' : 'soft';
  }

  function bindMotionCards() {
    $$('.fx-card').forEach(function (card) {
      var stage = $('.stage', card);
      stage.addEventListener('click', function () { playStage(stage); });
      var rep = $('[data-replay]', card);
      if (rep) rep.addEventListener('click', function (e) { e.stopPropagation(); playStage(stage); });
      var pr = $('.fx-prompt', card);
      if (pr) pr.addEventListener('click', function () { pr.classList.toggle('open'); });
      var cp = $('[data-copy]', card);
      if (cp) cp.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = cp.getAttribute('data-copy');
        var fx = FX.find(function (f) { return f.id === id; });
        copyText('[' + fx.name + ']\n' + fx.prompt, cp);
      });
    });
  }

  function playStage(stage) {
    if (!stage) return;
    stage.classList.remove('play');
    void stage.offsetWidth; // 애니메이션 재시작
    stage.classList.add('play');
    runSpecial(stage);
  }

  function runSpecial(stage) {
    var id = stage.getAttribute('data-stage');
    if (id === 'countup') {
      var num = $('.num', stage);
      if (!num) return;
      var target = Number(num.getAttribute('data-count') || 0);
      var small = num.querySelector('small');
      var start = null;
      var dur = 1200;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = Math.round(target * eased);
        num.firstChild.nodeValue = val.toLocaleString('ko-KR');
        if (small) small.textContent = '명';
        if (p < 1) requestAnimationFrame(step);
      }
      num.firstChild.nodeValue = '0';
      requestAnimationFrame(step);
    }
    if (id === 'typing') {
      var el = $('.mono', stage);
      if (!el) return;
      var text = el.getAttribute('data-type') || '';
      el.textContent = '';
      var i = 0;
      var t = setInterval(function () {
        i++;
        el.textContent = text.slice(0, i) + (i < text.length ? '|' : '');
        if (i >= text.length) {
          clearInterval(t);
          setTimeout(function () { el.textContent = text; }, 600);
        }
      }, 75);
      timers.push(t);
    }
    if (id === 'charpop') {
      // 글자별 애니메이션은 CSS 가 처리
      var chars = $('.chars', stage);
      if (chars) chars.classList.add('on');
    }
  }

  function observeStages() {
    if (!('IntersectionObserver' in window)) {
      $$('.stage').forEach(function (s) { playStage(s); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && !en.target.dataset.played) {
          en.target.dataset.played = '1';
          playStage(en.target);
        }
      });
    }, { threshold: 0.5 });
    $$('#motionGrid .stage').forEach(function (s) { io.observe(s); });
  }

  function copyText(text, btn, msg) {
    function done() {
      if (btn) {
        var old = btn.textContent;
        btn.classList.add('done');
        btn.textContent = '복사됨 ✓';
        setTimeout(function () { btn.classList.remove('done'); btn.textContent = old; }, 1600);
      }
      showToast(msg || '프롬프트를 복사했어요');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }
  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { showToast('복사하지 못했어요. 길게 눌러 복사해 주세요'); }
    document.body.removeChild(ta);
  }

  function renderCombos() {
    $('#comboList').innerHTML = COMBOS.map(function (c) {
      return '<div class="combo" data-combo="' + c.id + '">' +
        '<div class="combo-head"><span class="combo-title">🎬 ' + esc(c.title) + '</span>' +
        '<span class="chip gold">효과 ' + c.steps.length + '개</span></div>' +
        '<p class="fx-desc" style="margin-top:6px">' + esc(c.desc) + '</p>' +
        '<div class="combo-timeline">' + c.steps.map(function (s) {
          return '<span class="tl"><b>' + s.t + '</b> ' + esc(s.label) + '</span>';
        }).join('') + '</div>' +
        '<div class="combo-stage"><div class="stage" data-combo-stage="' + c.id + '">' + c.html + '</div></div>' +
        '<div class="combo-actions">' +
        '<button class="btn primary" type="button" data-combo-play="' + c.id + '">▶ 재생</button>' +
        '<button class="btn copy" type="button" data-combo-copy="' + c.id + '">타임라인 복사</button>' +
        '</div></div>';
    }).join('');

    $$('[data-combo-play]').forEach(function (b) {
      b.addEventListener('click', function () { playCombo(b.getAttribute('data-combo-play')); });
    });
    $$('[data-combo-copy]').forEach(function (b) {
      b.addEventListener('click', function () {
        var c = COMBOS.find(function (x) { return x.id === b.getAttribute('data-combo-copy'); });
        copyText('[' + c.title + ']\n' + c.prompt, b);
      });
    });
  }

  function playCombo(id) {
    var stage = $('[data-combo-stage="' + id + '"]');
    if (!stage) return;
    var demo = $('.cb', stage);
    if (!demo) return;
    timers.forEach(function (t) { clearTimeout(t); clearInterval(t); });
    timers = [];
    demo.classList.remove('on', 'on2', 'on3');
    // 초기화
    var num = $('.cb-num', demo);
    if (num) num.textContent = '0';
    void demo.offsetWidth;

    if (id === 'hook') {
      demo.classList.add('on');        // 줌 인 + 자막
      timers.push(setTimeout(function () { demo.classList.add('on2'); }, 1500)); // 형광펜
    } else {
      demo.classList.add('on');        // 와이프
      timers.push(setTimeout(function () {
        demo.classList.add('on2');
        var n = $('.cb-num', demo);
        if (!n) return;
        var target = 12480, start = null;
        function step(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / 1200, 1);
          n.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('ko-KR');
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      }, 800));
      timers.push(setTimeout(function () { demo.classList.add('on3'); }, 2200));
    }
  }

  function renderEsf() {
    $('#esfList').innerHTML = ESF_STYLES.map(function (s) {
      return '<div class="esf"><span class="no">' + s.no + '</span><div><b>' + esc(s.name) + '</b>' +
        '<span>' + esc(s.use) + ' · 추천: ' + esc(s.fx) + '</span></div></div>';
    }).join('');
  }

  /* =========================================================
     7. 공모전·체험단 판
     ========================================================= */
  function renderContestFilters() {
    var filters = ['전체', '공모전', '체험단', '임박(D-7)'];
    $('#contestFilters').innerHTML = filters.map(function (f) {
      return '<button class="filter' + (state.contestFilter === f ? ' is-on' : '') + '" type="button" data-cf="' + f + '">' + f + '</button>';
    }).join('');
    $$('#contestFilters .filter').forEach(function (b) {
      b.addEventListener('click', function () {
        state.contestFilter = b.getAttribute('data-cf');
        save(); renderContestFilters(); renderContest();
      });
    });
  }

  function renderContestStats() {
    var active = state.contests.filter(function (c) { return c.status !== '제외'; });
    var soon = active.filter(function (c) {
      var n = daysUntil(c.due); return n !== null && n >= 0 && n <= 7;
    }).length;
    var applied = active.filter(function (c) {
      return c.status === '신청 완료' || c.status === '발표 대기';
    }).length;
    var waiting = active.filter(function (c) { return c.status === '발표 대기'; }).length;
    $('#contestStats').innerHTML =
      '<div class="stat urgent"><b>' + soon + '</b><span>7일 안 임박</span></div>' +
      '<div class="stat"><b>' + applied + '</b><span>신청·대기</span></div>' +
      '<div class="stat gold"><b>' + waiting + '</b><span>발표 대기</span></div>';
  }

  function renderContest() {
    var list = state.contests.slice();
    if (state.contestFilter === '공모전' || state.contestFilter === '체험단') {
      list = list.filter(function (c) { return c.kind === state.contestFilter; });
    } else if (state.contestFilter === '임박(D-7)') {
      list = list.filter(function (c) {
        var n = daysUntil(c.due);
        return c.status !== '제외' && n !== null && n >= 0 && n <= 7;
      });
    }
    list.sort(function (a, b) {
      var ae = a.status === '제외' ? 1 : 0, be = b.status === '제외' ? 1 : 0;
      if (ae !== be) return ae - be;
      var an = daysUntil(a.due), bn = daysUntil(b.due);
      if (an === null && bn === null) return 0;
      if (an === null) return 1;
      if (bn === null) return -1;
      return an - bn;
    });

    $('#contestCount').textContent = state.contests.length + '건';
    if (!list.length) {
      $('#contestList').innerHTML = '<div class="empty">조건에 맞는 항목이 없어요.</div>';
      return;
    }
    $('#contestList').innerHTML = list.map(function (c) {
      var dd = ddayText(c.due);
      var past = daysUntil(c.due) !== null && daysUntil(c.due) < 0 && c.status !== '제외';
      var kindChip = c.kind === '공모전' ? 'gold' : 'soft';
      var statusChip = c.status === '제외' ? 'dim' : c.status === '신청 완료' ? 'blue' :
        c.status === '발표 대기' ? 'violet' : c.status === '준비 중' ? 'coral' : 'soft';
      return '<article class="contest' + (c.status === '제외' ? ' past' : '') + (past ? ' past' : '') + '" data-cid="' + c.id + '">' +
        '<div class="contest-top"><div><h3 class="contest-title">' + esc(c.title) + '</h3>' +
        '<p class="contest-sub">' + esc(c.org || '') + (c.due ? ' · ' + fmtDate(c.due) + ' ' + esc(c.dueLabel || (c.kind === '체험단' ? '발표' : '마감')) : '') + '</p></div>' +
        '<span class="dday ' + dd.cls + '">' + dd.text + '</span></div>' +
        '<div class="contest-meta"><span class="chip ' + kindChip + '">' + esc(c.kind) + '</span>' +
        '<span class="chip ' + statusChip + '">' + esc(c.status) + '</span></div>' +
        (c.reward ? '<p class="contest-reward">🎁 ' + esc(c.reward) + '</p>' : '') +
        '<textarea class="contest-memo" data-memo="' + c.id + '" rows="2" maxlength="300" aria-label="전략 메모">' + esc(c.memo || '') + '</textarea>' +
        '<div class="contest-foot">' +
        '<select class="status-select" data-status="' + c.id + '" aria-label="상태">' +
        CONTEST_STATUS.map(function (s) {
          return '<option value="' + s + '"' + (s === c.status ? ' selected' : '') + '>' + s + '</option>';
        }).join('') + '</select>' +
        '<div class="right">' +
        (c.url ? '<a class="c-link" href="' + esc(c.url) + '" target="_blank" rel="noopener">바로가기 ↗</a>' : '') +
        '<button class="c-del" type="button" data-cdel="' + c.id + '">지우기</button>' +
        '</div></div>' +
        '</article>';
    }).join('');
    bindContest();
  }

  function bindContest() {
    $$('[data-status]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var c = state.contests.find(function (x) { return x.id === sel.getAttribute('data-status'); });
        if (!c) return;
        c.status = sel.value;
        save(); renderContestStats(); renderContest();
        showToast('상태를 「' + sel.value + '」로 바꿨어요');
      });
    });
    $$('[data-memo]').forEach(function (ta) {
      ta.addEventListener('input', function () {
        var c = state.contests.find(function (x) { return x.id === ta.getAttribute('data-memo'); });
        if (!c) return;
        c.memo = ta.value;
        save();
      });
      ta.addEventListener('blur', function () { showToast('메모를 저장했어요'); });
    });
    $$('[data-cdel]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-cdel');
        var idx = state.contests.findIndex(function (x) { return x.id === id; });
        if (idx < 0) return;
        var removed = state.contests.splice(idx, 1)[0];
        if (String(removed.id).charAt(0) === 'c') state.removed.push(removed.id);
        save(); renderContestStats(); renderContest();
        showToast('판에서 지웠어요', function () {
          state.contests.splice(idx, 0, removed);
          state.removed = state.removed.filter(function (r) { return r !== removed.id; });
          save(); renderContestStats(); renderContest();
        });
      });
    });
  }

  function initContestForm() {
    $('#contestForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var title = $('#cTitle').value.trim();
      if (!title) return;
      var url = $('#cUrl').value.trim();
      if (url && !/^https?:\/\//i.test(url)) url = '';
      state.contests.push({
        id: uid(), title: title, org: $('#cOrg').value.trim(),
        kind: $('#cKind').value, due: $('#cDue').value,
        dueLabel: $('#cKind').value === '체험단' ? '발표' : '마감',
        reward: $('#cReward').value.trim(), status: '관심',
        memo: $('#cMemo').value.trim(), url: url
      });
      save();
      $('#contestForm').reset();
      renderContestStats(); renderContest();
      showToast('판에 올렸어요');
    });
  }

  /* =========================================================
     8. 매뉴얼 서랍
     ========================================================= */
  function renderManual() {
    var body = $('#manualBody');
    body.innerHTML = state.manual.map(function (m) {
      return '<div class="m-item" data-mid="' + m.id + '">' +
        '<div class="m-head"><b>' + esc(m.title) + '</b>' +
        '<div class="m-tools">' +
        (m.copy ? '<button class="mini" type="button" data-mcopy="' + m.id + '" aria-label="계좌번호 복사">복사</button>' : '') +
        '<button class="mini" type="button" data-medit="' + m.id + '" aria-label="수정">✎</button>' +
        '<button class="mini del" type="button" data-mdel="' + m.id + '" aria-label="삭제">✕</button>' +
        '</div></div>' +
        '<p class="m-text">' + accountText(m.text) + '</p>' +
        '</div>';
    }).join('') || '<div class="empty">매뉴얼이 비었어요.</div>';

    $$('[data-mcopy]').forEach(function (b) {
      b.addEventListener('click', function () {
        var m = state.manual.find(function (x) { return x.id === b.getAttribute('data-mcopy'); });
        copyText(m.copy, b);
      });
    });
    $$('[data-medit]').forEach(function (b) {
      b.addEventListener('click', function () { editManual(b.getAttribute('data-medit')); });
    });
    $$('[data-mdel]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-mdel');
        var idx = state.manual.findIndex(function (x) { return x.id === id; });
        if (idx < 0) return;
        var removed = state.manual.splice(idx, 1)[0];
        if (String(removed.id).charAt(0) === 'm') state.removed.push(removed.id);
        save(); renderManual();
        showToast('매뉴얼을 지웠어요', function () {
          state.manual.splice(idx, 0, removed);
          state.removed = state.removed.filter(function (r) { return r !== removed.id; });
          save(); renderManual();
        });
      });
    });
  }

  function editManual(id) {
    var m = state.manual.find(function (x) { return x.id === id; });
    if (!m) return;
    var item = $('[data-mid="' + id + '"]');
    var textEl = $('.m-text', item);
    item.classList.add('editing');
    textEl.outerHTML =
      '<div class="m-edit"><input type="text" value="' + esc(m.title) + '" maxlength="40" aria-label="매뉴얼 제목">' +
      '<textarea rows="3" maxlength="400" aria-label="매뉴얼 내용">' + esc(m.text) + '</textarea>' +
      '<div class="row"><button class="btn primary small" type="button" data-msave="' + id + '">저장</button>' +
      '<button class="btn ghost small" type="button" data-mcancel="' + id + '">취소</button></div></div>';
    $('[data-msave="' + id + '"]').addEventListener('click', function () {
      var t = $('.m-edit input', item).value.trim();
      var x = $('.m-edit textarea', item).value.trim();
      if (!t || !x) return;
      m.title = t; m.text = x;
      save(); renderManual(); showToast('매뉴얼을 고쳤어요');
    });
    $('[data-mcancel="' + id + '"]').addEventListener('click', renderManual);
  }

  function initManualForm() {
    $('#manualForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var t = $('#manualTitleInput').value.trim();
      var x = $('#manualTextInput').value.trim();
      if (!t || !x) return;
      state.manual.push({ id: uid(), title: t, text: x, copy: '' });
      save();
      $('#manualTitleInput').value = '';
      $('#manualTextInput').value = '';
      renderManual();
      showToast('매뉴얼에 추가했어요');
    });
    $('#manualReset').addEventListener('click', function () {
      var before = state.manual;
      state.manual = DEFAULT_MANUAL.map(function (m) {
        return { id: uid(), title: m.title, text: m.text, copy: m.copy || '' };
      });
      save(); renderManual();
      showToast('기본 매뉴얼로 되돌렸어요', function () {
        state.manual = before; save(); renderManual();
      });
    });
  }

  function openManual() { renderManual(); openSheet('#manualSheet'); }

  /* =========================================================
     8-B. 현황 배지 · 축 · 루틴
     ========================================================= */
  function renderSync() {
    var t = $('#syncTime');
    if (t) t.textContent = SYNCED_AT;
    var m = $('#syncMeta');
    if (m) m.textContent = '축 ' + AXES.length + '개 · 루틴 ' + ROUTINES.length + '개 가동 · 보관 ' + state.archive.length + '건';
  }

  function renderAxes() {
    var box = $('#axes');
    if (!box) return;
    box.innerHTML = AXES.map(function (a) {
      return '<article class="axis" data-axis="' + a.id + '">' +
        '<div class="axis-head"><span class="axis-ico" aria-hidden="true">' + a.icon + '</span>' +
        '<div class="axis-txt"><b>' + esc(a.name) + '</b><span>' + esc(a.sub) + '</span></div></div>' +
        '<span class="chip ' + a.tone + '">' + esc(a.state) + '</span>' +
        '<p class="axis-detail">' + esc(a.detail) + '</p>' +
        '<div class="axis-tools">' +
        (a.href ? '<a class="mini go" href="' + esc(a.href) + '" target="_blank" rel="noopener">열기 ↗</a>' : '') +
        (a.path ? '<button class="mini" type="button" data-copyaxis="' + a.id + '">경로 복사</button>' : '') +
        '</div></article>';
    }).join('');
    $$('[data-copyaxis]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-copyaxis');
        var a = AXES.filter(function (x) { return x.id === id; })[0];
        if (a) copyText(a.path, b, '경로를 복사했어요');
      });
    });
    var n = $('#axisCount');
    if (n) n.textContent = AXES.length + '개';
  }

  function renderRoutines() {
    var box = $('#routines');
    if (!box) return;
    box.innerHTML = ROUTINES.map(function (r) {
      return '<div class="routine">' +
        '<span class="r-time">' + esc(r.time) + '</span>' +
        '<div class="r-main"><b>' + esc(r.name) + '</b><span>' + esc(r.note) + '</span></div>' +
        '<span class="r-days">' + esc(r.days) + '</span>' +
        '</div>';
    }).join('');
    var off = $('#routinesOff');
    if (off) {
      off.textContent = PAUSED_ROUTINES.length
        ? '⏸ 지금은 꺼 둔 루틴 ' + PAUSED_ROUTINES.length + '개 — ' + PAUSED_ROUTINES.join(' · ')
        : '';
      off.hidden = !PAUSED_ROUTINES.length;
    }
    var n = $('#routineCount');
    if (n) n.textContent = '가동 ' + ROUTINES.length + ' · 정지 ' + PAUSED_ROUTINES.length;
  }

  /* =========================================================
     8-B-2. 📅 주간 일정표 (매일 공통 + 월~일 + 날짜 확인)
     ========================================================= */
  var DAY_EN = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  var DAY_KO = ['일', '월', '화', '수', '목', '금', '토'];
  var wdayFilter = '전체';

  function todayKey() { return DAY_EN[new Date().getDay()]; }
  function dayKoOf(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return '';
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return isNaN(d.getTime()) ? '' : DAY_KO[d.getDay()];
  }

  function renderWeekly() {
    /* ① 매일 공통 */
    var dbox = $('#weeklyDaily');
    if (dbox) {
      dbox.innerHTML = WEEKLY_DAILY.map(function (s) {
        return '<div class="wdaily">' +
          '<span class="wtime">' + esc(s.time) + '</span>' +
          '<div class="wdaily-main"><b>' + esc(s.name) + '</b><span>' + esc(s.note) + '</span></div>' +
          '</div>';
      }).join('');
    }
    var dc = $('#weeklyDailyCount');
    if (dc) dc.textContent = WEEKLY_DAILY.length + '개';

    /* ② 월~일 — 요일 칩으로 한 요일만 볼 수 있음 */
    var tk = todayKey();
    var chips = $('#weeklyChips');
    if (chips) {
      chips.innerHTML = ['전체'].concat(WEEKLY_DAYS.map(function (d) { return d.day; })).map(function (d) {
        var on = wdayFilter === d;
        var isToday = d !== '전체' && d === DAY_KO[new Date().getDay()];
        return '<button class="filter' + (on ? ' is-on' : '') + (isToday ? ' is-today' : '') + '" type="button"' +
          ' data-wday="' + d + '"' + (isToday ? ' aria-current="date"' : '') + '>' + d + (isToday ? '·오늘' : '') + '</button>';
      }).join('');
      $$('[data-wday]').forEach(function (b) {
        b.addEventListener('click', function () {
          wdayFilter = b.getAttribute('data-wday');
          renderWeekly();
        });
      });
    }

    var wbox = $('#weeklyDays');
    if (wbox) {
      wbox.innerHTML = WEEKLY_DAYS.filter(function (d) {
        return wdayFilter === '전체' || d.day === wdayFilter;
      }).map(function (d) {
        var isToday = d.key === tk;
        var body = d.items.length
          ? '<ul class="wday-list">' + d.items.map(function (it) {
            return '<li><span class="wtime">' + esc(it.time) + '</span>' +
              '<div><b>' + esc(it.name) + '</b>' + (it.note ? '<span class="wd-note">' + esc(it.note) + '</span>' : '') + '</div></li>';
          }).join('') + '</ul>'
          : '<p class="wday-empty">매일 공통 시간표만 돕니다.</p>';
        return '<article class="wday' + (isToday ? ' is-today' : '') + '" data-weekday="' + d.key + '">' +
          '<div class="wday-head"><b>' + esc(d.day) + '요일</b>' +
          (isToday ? '<span class="twoday">오늘</span>' : '') +
          '<span class="wday-n">' + d.items.length + '개</span></div>' + body + '</article>';
      }).join('');
    }
    var wc = $('#weeklyDayCount');
    if (wc) wc.textContent = wdayFilter === '전체' ? WEEKLY_DAYS.length + '일' : wdayFilter + '요일';

    /* ③ 날짜가 정해진 확인 */
    var bbox = $('#weeklyDates');
    if (bbox) {
      var list = WEEKLY_DATES.slice().sort(function (a, b) {
        if (a.date !== b.date) return a.date < b.date ? -1 : 1;
        return a.time < b.time ? -1 : a.time > b.time ? 1 : 0;
      });
      bbox.innerHTML = list.map(function (w) {
        var dd = ddayText(w.date);
        var p = String(w.date).split('-');
        var past = dd.cls === 'done' && dd.text === '지남';
        return '<div class="wdate' + (past ? ' is-past' : '') + '">' +
          '<span class="wd-date">' + p[1] + '-' + p[2] + '<em>(' + dayKoOf(w.date) + ')</em></span>' +
          '<div class="wd-main"><b>' + esc(w.name) + '</b><span>' + esc(w.time) +
          (w.note ? ' · ' + esc(w.note) : '') + '</span></div>' +
          '<span class="dday ' + dd.cls + '">' + dd.text + '</span></div>';
      }).join('');
    }
    var bc = $('#weeklyDateCount');
    if (bc) bc.textContent = WEEKLY_DATES.length + '건';

    var mc = $('#weeklyCount');
    if (mc) mc.textContent = '매일 ' + WEEKLY_DAILY.length + ' · 요일별 ' + WEEKLY_DAYS.length + '일';
  }

  /* =========================================================
     8-C. 보관실 (아카이브)
     ========================================================= */
  var OWNER_CAT = {
    content: '블로그·티스토리', shorts: '유튜브', market: '마켓',
    campaign: '공모전·문서', asset: '블로그·티스토리', contest: '공모전·문서', leader: '웹앱'
  };
  function catForOwner(owner) { return OWNER_CAT[owner] || '공모전·문서'; }

  function dateLong(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return iso || '날짜 없음';
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    if (isNaN(d.getTime())) return iso;
    var wd = ['일', '월', '화', '수', '목', '금', '토'][d.getDay()];
    return p[0] + '-' + p[1] + '-' + p[2] + ' (' + wd + ')';
  }

  function archiveFiltered() {
    var q = String(state.archiveQuery || '').trim().toLowerCase();
    var list = state.archive.filter(function (a) {
      if (state.archiveCat !== '전체' && a.cat !== state.archiveCat) return false;
      if (!q) return true;
      return [a.title, a.note, a.date, a.url, a.path, a.cat].join(' ').toLowerCase().indexOf(q) >= 0;
    });
    list.sort(function (x, y) {
      if (x.date !== y.date) return x.date < y.date ? 1 : -1;
      return 0;
    });
    return list;
  }

  function archCard(a) {
    var tone = a.cat === '웹앱' ? 'soft' : a.cat === '유튜브' ? 'coral' :
      a.cat === '마켓' ? 'gold' : a.cat === '공모전·문서' ? 'violet' :
      a.cat === '논문·성분' ? 'sci' : 'blue';
    return '<article class="arch" data-aid="' + a.id + '">' +
      '<div class="arch-top"><span class="chip ' + tone + '">' + esc(a.cat) + '</span>' +
      '<button class="mini del" type="button" data-adel="' + a.id + '" aria-label="보관 항목 지우기">✕</button></div>' +
      '<h3 class="arch-title">' + esc(a.title) + '</h3>' +
      (a.note ? '<p class="arch-note">' + esc(a.note) + '</p>' : '') +
      (a.url ? '<p class="arch-link">' + esc(a.url) + '</p>' : '') +
      (a.path ? '<p class="arch-path"><code>' + esc(a.path) + '</code></p>' : '') +
      '<div class="arch-tools">' +
      (a.url ? '<a class="btn open" href="' + esc(a.url) + '" target="_blank" rel="noopener">바로 열기 ↗</a>' : '') +
      (a.path ? '<button class="btn copy" type="button" data-acopy="' + a.id + '">경로 복사</button>' : '') +
      '</div></article>';
  }

  function renderArchiveCats() {
    var counts = {};
    ARCH_CATS.forEach(function (c) { counts[c] = 0; });
    counts['전체'] = state.archive.length;
    state.archive.forEach(function (a) { if (counts[a.cat] != null) counts[a.cat]++; });
    var box = $('#archCats');
    if (!box) return;
    box.innerHTML = ARCH_CATS.map(function (c) {
      return '<button class="filter' + (state.archiveCat === c ? ' is-on' : '') + '" type="button" data-acat="' + c + '">' +
        c + ' ' + counts[c] + '</button>';
    }).join('');
    $$('#archCats .filter').forEach(function (b) {
      b.addEventListener('click', function () {
        state.archiveCat = b.getAttribute('data-acat');
        save(); renderArchiveCats(); renderArchiveList();
      });
    });
    var n = $('#archCount');
    if (n) n.textContent = state.archive.length + '건';
  }

  function renderArchiveList() {
    var box = $('#archList');
    if (!box) return;
    var inp = $('#archSearch');
    if (inp && inp.value !== state.archiveQuery) inp.value = state.archiveQuery;

    var list = archiveFiltered();
    if (!list.length) {
      box.innerHTML = '<div class="empty">조건에 맞는 보관 항목이 없어요. 검색어를 지우거나 분야를 「전체」로 바꿔 보세요.</div>';
      return;
    }
    var html = '', last = '';
    list.forEach(function (a) {
      if (a.date !== last) {
        last = a.date;
        var n = list.filter(function (x) { return x.date === a.date; }).length;
        html += '<div class="arch-day"><b>' + esc(dateLong(a.date)) + '</b><span>' + n + '건</span></div>';
      }
      html += archCard(a);
    });
    html += '<p class="board-help">보관 ' + list.length + '건 표시 중 · 전체 ' + state.archive.length + '건</p>';
    box.innerHTML = html;

    $$('[data-acopy]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = state.archive.filter(function (x) { return x.id === b.getAttribute('data-acopy'); })[0];
        if (a) copyText(a.path, b, '경로를 복사했어요');
      });
    });
    $$('[data-adel]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-adel');
        var idx = state.archive.findIndex(function (x) { return x.id === id; });
        if (idx < 0) return;
        var removed = state.archive.splice(idx, 1)[0];
        if (String(removed.id).charAt(0) === 'a') state.removed.push(removed.id);
        save(); renderArchiveAll();
        showToast('보관실에서 지웠어요', function () {
          state.archive.splice(idx, 0, removed);
          state.removed = state.removed.filter(function (r) { return r !== removed.id; });
          save(); renderArchiveAll();
        });
      });
    });
  }

  function renderArchiveAll() {
    renderArchiveCats();
    renderArchiveList();
    renderSync();
  }

  function initArchiveForm() {
    var d = $('#aDate');
    if (d) d.value = todayISO();
    $('#archSearch').addEventListener('input', function (e) {
      state.archiveQuery = e.target.value;
      save(); renderArchiveList();
    });
    $('#archClear').addEventListener('click', function () {
      state.archiveQuery = '';
      state.archiveCat = '전체';
      $('#archSearch').value = '';
      save(); renderArchiveCats(); renderArchiveList();
      showToast('검색과 분야를 초기화했어요');
    });
    $('#archForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var title = $('#aTitle').value.trim();
      if (!title) return;
      var url = $('#aUrl').value.trim();
      if (url && !/^https?:\/\//i.test(url)) url = '';
      state.archive.unshift({
        id: uid(),
        date: $('#aDate').value || todayISO(),
        cat: $('#aCat').value,
        title: title,
        note: $('#aNote').value.trim(),
        url: url,
        path: $('#aPath').value.trim()
      });
      save();
      $('#aTitle').value = ''; $('#aUrl').value = ''; $('#aPath').value = ''; $('#aNote').value = '';
      state.archiveCat = '전체'; state.archiveQuery = '';
      renderArchiveAll();
      showToast('보관실에 넣었어요');
    });
  }

  /* =========================================================
     9. 서랍 열고 닫기
     ========================================================= */
  var lastFocus = null;
  function openSheet(sel) {
    lastFocus = document.activeElement;
    var el = $(sel);
    el.hidden = false;
    var first = $('button, input, textarea, select', el);
    if (first) setTimeout(function () { first.focus(); }, 40);
  }
  function closeSheet(sel) {
    var el = $(sel);
    if (!el) return;
    el.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* =========================================================
     10. 시작
     ========================================================= */
  function init() {
    state = load();

    renderToday();
    renderSync();
    renderAxes();
    renderRoutines();
    renderWeekly();
    renderOffice();
    renderStats();
    renderBoard();
    initTaskForm();

    renderMotionFilters();
    renderMotion();
    renderCombos();
    renderEsf();

    renderContestFilters();
    renderContestStats();
    renderContest();
    initContestForm();

    initArchiveForm();
    renderArchiveCats();
    renderArchiveList();

    initManualForm();

    switchView(state.view);
    save(); // v1 저장본을 v2 키로 옮기고, 채운 기본값을 바로 기록

    $$('.tab').forEach(function (b) {
      b.addEventListener('click', function () { switchView(b.getAttribute('data-view')); });
    });
    $('#manualBtn').addEventListener('click', openManual);

    $$('.sheet').forEach(function (sheet) {
      $$('[data-close]', sheet).forEach(function (b) {
        b.addEventListener('click', function () { closeSheet('#' + sheet.id); });
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        $$('.sheet').forEach(function (s) { if (!s.hidden) closeSheet('#' + s.id); });
        hideToast();
      }
    });

    // 서비스 워커 (http 로 열렸을 때만)
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(function () { /* 오프라인 캐시는 없어도 동작 */ });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
