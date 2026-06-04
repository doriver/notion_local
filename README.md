# Notion Local

혼자 사용하는 로컬 Notion 클론 데스크톱 앱. 모든 데이터는 로컬에 저장됩니다.

---

## 기술 스택

| 구분 | 기술 |
|---|---|
| **데스크톱 앱** | Electron 33 |
| **빌드 도구** | Vite 6 + vite-plugin-electron |
| **프론트엔드** | React 18 + TypeScript |
| **에디터** | TipTap 2 (ProseMirror 기반) |
| **상태 관리** | Zustand |
| **데이터베이스** | SQLite (better-sqlite3) |
| **코드 하이라이팅** | lowlight |
| **패키징** | electron-builder |

---

## 구현 완료 기능

### 문서 관리
- 문서 생성 / 이름 변경 / 삭제
- 중첩 문서 (하위 페이지) 지원
- 사이드바 트리에서 펼치기 / 접기
- 문서 선택 시 에디터로 이동

### 블록 단위 편집기
- **텍스트** — 일반 단락
- **제목** — H1 / H2 / H3
- **목록** — 불릿 리스트 / 번호 리스트
- **할 일** — 체크박스 (완료 시 취소선)
- **구분선** — 수평 구분선
- **코드 블록** — 문법 하이라이팅 (lowlight)
- **이미지** — 로컬 파일 삽입 (`app-image://` 커스텀 프로토콜)
- **인라인 서식** — Bold / Italic / Inline Code

### `/` 커맨드 메뉴
- 에디터에서 `/` 입력 시 블록 선택 팔레트 표시
- 키워드 필터링 (예: `/제목`, `/불릿`)
- 키보드(↑↓ Enter) 및 마우스 클릭으로 선택

### 데이터 영속화
- SQLite 단일 파일 (`%APPDATA%/notion01/notion.db`)
- 타이핑 중 500ms debounce 자동저장
- 앱 재시작 후 내용 및 트리 상태 유지
- 이미지 파일은 `%APPDATA%/notion01/images/` 에 복사 저장

---

## 실행 방법

```bash
# 의존성 설치
npm install

# 개발 모드 (Vite 개발 서버 + Electron)
npm run dev

# 프로덕션 빌드
npm run build
```

---

## 프로젝트 구조

```
notion01/
├── electron/               # Electron 메인 프로세스 (Node.js)
│   ├── main.ts             # BrowserWindow, 커스텀 프로토콜
│   ├── preload.ts          # contextBridge IPC 노출
│   ├── db/                 # SQLite CRUD
│   └── ipc/                # IPC 핸들러
├── src/                    # 렌더러 프로세스 (React)
│   ├── components/
│   │   ├── Sidebar/        # 문서 트리
│   │   └── Editor/         # TipTap 에디터 + SlashMenu
│   ├── hooks/              # useDocuments
│   ├── store/              # Zustand (activeDocId)
│   └── styles/             # CSS
├── shared/
│   └── types.ts            # 메인/렌더러 공유 타입
└── dist-electron/          # 빌드 산출물 (gitignore)
```
