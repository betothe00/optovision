# OptiVision (검안 정보 관리 시스템)

안경원 내부에서 사용하는 데스크탑 검안/처방 기록 관리 앱입니다.
로컬 SQLite 파일에만 저장되며 네트워크 연결 없이 동작합니다.

## Windows 실행 가이드

### 1) 필수 설치
1. **Node.js LTS 설치 (권장: 20 또는 22)**
   - https://nodejs.org 에서 LTS 다운로드 후 설치
2. (선택) Git 설치
   - https://git-scm.com/downloads

### 2) 프로젝트 준비
1. 이 폴더(프로젝트 루트)로 이동
2. 의존성 설치
```
npm install
```

### 3) 개발 실행
```
npm run dev
```
- 처음 실행 시 **SQLite DB 파일 경로**를 묻습니다.
- 경로를 입력하거나 파일 선택을 누르면 됩니다.
- 예시 경로: `C:\data\optivision.sqlite`

### 4) 사용 방법 요약
- **신규 기록**: 고객 정보/검안/처방/특이사항 입력 후 저장
- **기록 검색**: 고객 이름으로 검색 후 상세 보기/삭제
- **0.00 도수** 입력 가능

## 자주 발생하는 문제

### npm install 중 better-sqlite3 빌드 오류
- Node 버전이 너무 최신일 때(예: 24) 발생할 수 있습니다.
- LTS 버전으로 변경 후 재설치하세요.

```
node -v
nvm install 20
nvm use 20
npm install
```

### npm / nvm 명령이 안 잡힐 때
터미널을 새로 열고 다시 시도하세요.

## 스펙 요약
- 데스크탑 앱: Windows 우선, macOS 테스트 가능
- 기술: React + HTML + CSS + Node.js
- DB: 로컬 SQLite 파일 (경로 입력/선택)

