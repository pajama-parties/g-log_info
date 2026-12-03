# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- 서비스 사용자: 실내에서 화분을 키우는 사람. 화분에 꽂은 센서가 보낸 토양 수분 값을 보고, 건조·과습·센서 연결 끊김 알림을 받아 물을 줄 때를 정한다.
- 운영자: 회원 정지, 공지사항, 커뮤니티 글 숨김, 센서 인증 키 폐기를 어드민에서 처리한다.
- 이 저장소(`g-log_info`)의 독자: 수업에서 g-log를 평가하는 교수와, Apache와 PHP로 웹 서버를 배우는 단계인 다른 팀. 서비스 소개, 서버 구성도, API 명세, 서버 구성의 차별점을 읽거나 발표로 듣는다.

## Product Purpose

g-log는 화분에 꽂은 센서가 토양 수분을 주기적으로 기록하고, 사용자가 확인해야 하는 상황(건조, 과습, 센서 연결 끊김)을 알려 주는 실내 식물 수분 관리 서비스다. 수업 과제로 만들었지만 실제 서비스처럼 24시간 운영한다.

## Positioning

다른 팀이 서버 PC 한 대에 Apache와 PHP를 설치하는 구성으로 과제를 하는 것과 달리, g-log는 팀이 직접 운영하는 서버(Jetson)에서 역할별로 나눈 서버를 Docker 컨테이너로 실행하고, 도메인과 Cloudflare Tunnel로 HTTPS 공개하며, 실제 ESP32 센서가 측정값을 보낸다. 이 구성은 과제 요구사항이 아니라 팀이 선택한 것이다.

## Operating Context

- 운영 주소: https://parjama-parties.online (서비스), admin., device. 하위 도메인
- 서버: 내부망의 Jetson 장비(Ubuntu 18.04, arm64), 공유기 포트포워딩은 관리용 접속과 IP 직접 접속에만 씀
- 배포: dev → main merge 시 서버 안의 GitHub Actions self-hosted runner가 자동 배포
- 발표: 수업 발표 10분 내외, PowerPoint(.pptx) 파일로 진행

## Capabilities and Constraints

- 서버: 서비스 WEB(PHP 8.3 + nginx), 서비스 API(NestJS), auth 서버(NestJS), 어드민 WEB(PHP), 어드민 API(NestJS), PostgreSQL 17(`auth`, `service` 스키마)
- 로그인: 카카오 OAuth 2.0(인가 코드 방식, state 검사) + 이메일 로그인, JWT를 HttpOnly 쿠키로 발급
- DB 접근: TypeORM, Entity는 `g-log_entities` 저장소를 서브모듈로 공유, 테이블 변경은 마이그레이션으로만
- 데이터 입력: ESP32 센서 펌웨어와 센서 시뮬레이터가 서비스 API로 측정값을 보냄

## Brand Commitments

- 이름: g-log (소문자, 하이픈)
- 서비스 화면의 브랜드는 `g-log_design/DESIGN.md`(초록 계열, Noto Sans KR)와 `g-log_design/img/logo.png`에 있다. 발표 자료는 로고만 유지하고 별도의 발표 디자인을 쓰기로 했다(2026-12-02 결정).

## Evidence on Hand

- 서버 구성의 차별점: `SERVER-DIFFERENCES.md`
- 서버 구성도, 기능 목록: `README.md`
- API 명세: `openapi.yaml`, https://pajama-parties.github.io/g-log_info/
- DB 설계: `g-log_entities/entities/`
- 사용자 수, 트래픽, 성능 수치 같은 운영 지표는 없으므로 만들어 쓰지 않는다.

## Product Principles

- 과제를 실제 서비스처럼 운영한다: 항상 켜진 서버, 도메인, HTTPS, 자동 배포.
- 역할마다 서버를 나누고, 인증은 한 곳에서 처리한다.
- 모든 구성은 코드와 설정 파일로 남겨 누구나 같은 명령으로 재현할 수 있게 한다.
- 선택한 기술마다 그 이유를 설명할 수 있어야 한다.
