---
name: workspace-editor-ui-components
description: Use when editing V4 components, .bychoi-icon SVG atoms, premium buttons, modals, popups, editable cells, bychoi-component wrappers, delete triggers, Molecules save/load UI, typography, canvas sizing, 1.6px borders, visual component styling, or Workspace Editor design-system rules.
---

# Workspace Editor UI Components

- **Screen Layout Layer Architecture**: 일반 캔버스 스크린에서는 모든 오브젝트가 iframe 내부의 `document.body` (또는 `.page`) 최상단 캔버스에 직접 위치하며, 반응형 스크린(PC & Mobile Frame)에서는 프레임 내부의 컨텐츠 캔버스인 `.pc-content-inner` 또는 `.mobile-content-inner` 내부의 절대좌표 레이어에 배치된다. 특정 템플릿 제약 없이 해당 캔버스 내부 어디서든 자유로운 배치, 이동, 스냅, 그룹화가 100% 보장된다.
- **Common Object Protocol (공통 오브젝트 12원칙)**: 모든 객체(텍스트, 도형, 선, 아톰 등)는 예외 없이 다음 동작을 보장해야 한다.
  1. 드래그(Marquee) 및 Shift+Click을 통한 **다중 선택, 그룹화(Ctrl+G), 해제** 보장
  2. 선택 상태에서 **화살표 키(`ArrowUp` 등)를 이용한 픽셀 단위 그룹 이동** 보장
  3. `Delete` 또는 `Backspace` 키보드 입력을 통한 **즉각 삭제** 보장
  4. 객체의 이동, 생성, 삭제, 그룹화 등 모든 상태 변경 전 **`V4UndoManager.saveState()` 호출을 통한 Ctrl+Z (Undo) 보장**
  5. **Ctrl+C / Ctrl+V / Ctrl+X 복사, 붙여넣기, 잘라내기 보장 (크로스 스크린 & 스마트 위치 결정)**:
     - **전역 SSOT**: 서로 다른 스크린 iframe 간 복사/붙여넣기를 완벽 지원하기 위해 `window.top.__bychoi_global_clipboard__`를 전역 클립보드 SSOT로 사용한다.
     - **그룹 내부 자식 컴포넌트 단독 복사 좌표 정규화**: 그룹(`.bychoi-group`) 내부의 자식 컴포넌트를 단일 선택하여 복사할 때, 조상 그룹 체인의 오프셋(`offsetLeft`, `offsetTop`)을 재귀적으로 누적 합산하여 캔버스/반응형 프레임 호스트 기준의 절대 위치(`absL`, `absT`)로 정규화하여 저장한다. 이를 통해 붙여넣기 시 스크린 최상단(0, 0)으로 튀는 현상을 원천 방지하고 독립 오브젝트로 안전하게 복제 생성한다.
     - **스마트 붙여넣기 위치 결정 (Smart Paste Positioning)**: 동일 스크린 및 동일 프레임 내 붙여넣기 시에는 원본 대비 겹침 방지 오프셋(+15px)을 적용하고, 다른 스크린이나 타 프레임으로 붙여넣을 때 또는 원본 위치가 스크롤 뷰포트를 벗어난 경우 현재 스크롤 뷰포트 정중앙(Viewport Center)에 지능적으로 자동 배치한다.
     - **붙여넣기 후 자동 선택 전환**: 복제 생성 완료 즉시 새로 생성된 객체들만 자동으로 선택(`.selected`) 상태로 전환하여 연속 이동 및 편집을 보장한다.
     - **잘라내기(Ctrl+X) 시 빈 그룹 자동 청소**: 원본 객체를 복사 후 즉시 삭제하되, 그룹 내 마지막 자식 요소를 잘라냈을 경우 껍데기만 남은 빈 그룹 컨테이너(`div.bychoi-group`)를 감지하여 캔버스에서 안전하게 자동 제거한다.
  6. **오브젝트 프로퍼티 플로팅 카드 (Object Properties Floating Card) 및 다중 선택**:
     - **플로팅 연동**: 선택 활성화 시 `#floating-inspector-card`가 노출되며, 현재 활성화된 속성 편집 섹션(예: `text-editor-section`) 및 툴바(`#selection-actions-bar`)가 `#floating-inspector-body` 내부로 동적으로 이동(`appendChild`)되어야 한다.
     - **DOM 복원 SSOT**: 선택 해제나 상태 변경 시, 동적 이동된 요소들의 상태 유실 및 파괴를 방지하기 위해 반드시 독립 저장소 컨테이너(`#inspector-panels-storage`)로 환원(`restorePropertiesSections()`)한 뒤 갱신해야 한다.
     - **오작동 방지**: 캔버스 드래그 및 줌 마우스 이벤트 등에서 플로팅 카드 내 클릭을 예외 처리(`e.target.closest('#floating-inspector-card')`)하여 편집 제어 도중 영역이 접히는 오작동을 차단한다.
     - **선택별 버튼 분기 제어**:
       - **단일 컴포넌트(비그룹)**: `GROUP`, `UNGROUP`, `ADD TO MOLECULES` 3종 버튼 모두 미노출 (`display: none !important`).
       - **단일 그룹**: `UNGROUP`, `ADD TO MOLECULES` 노출, `GROUP` 미노출.
       - **다중 선택(2개 이상)**: `GROUP` 및 정렬 도구 노출, `UNGROUP`, `ADD TO MOLECULES` 미노출.
  7. **F2 키 기반 도형 선택/텍스트 편집 상태 전환 및 포커스 제어 보장**:
     - F2 키 입력 시 선택 모드(이동/삭제 가능)와 텍스트 편집 모드(`contenteditable="true"`, 캐럿 깜빡임)가 토글(Toggle)되어야 한다.
     - **포커스 스왑 제어**: 텍스트 편집 모드로 진입 시 iframe 보안 격리를 극복하기 위해 `contenteditable` 영역을 포커스하기 전 반드시 iframe 자체(`window.top`에서 iframe `.contentWindow.focus()`) 또는 iframe 내부 `window.focus()`를 먼저 호출한 뒤 대상 요소를 포커스해야 캐럿(Caret)이 정상 노출된다.
     - **Input Hijacking 방지 & IME 가드**: 사이드바/폼 입력 중 키보드 가로채기를 막기 위해 부모 keydown 이벤트의 시작 지점에서 `F2` 키 입력을 최우선 가드하고, 한글 조합 입력 중 중복 발동 방지를 위해 `isComposing` 검증을 병행해야 한다.
  8. **도형 서식 복사 및 붙여넣기 보장 (Format Painter - `Ctrl + Shift + C` / `Ctrl + Shift + V`)**:
     - **단축키 및 플로팅 툴바 바인딩**: 선택된 컴포넌트의 스타일 서식을 `Ctrl + Shift + C`로 복사하고, 대상 컴포넌트(단일 또는 N개 다중 선택)에 `Ctrl + Shift + V`로 즉시 일괄 적용한다. 플로팅 인스펙터 내 `#selection-style-action-row`의 `[서식 복사]` 및 `[서식 붙여넣기]` 버튼과 100% 양방향 연동된다 (단일 그룹 선택 시에는 자동 숨김).
     - **심층 서식 추출 및 복원 범위**: 도형 배경색(RGBA 투명도 포함), 테두리(색상, 1.6px 보더 두께, solid/dashed/dotted 스타일, 코너 반경 0~100px), 불투명도뿐만 아니라 하위 텍스트 셀(`.v4-editable-cell`, `.v4-shape-text-content`) 및 인라인 요소의 타이포그래피(글꼴, 크기, 글자색, 두께, 정렬), 테이블 헤더/본문 색상, 아이콘 채색 컬러를 심층 추출하여 오차 없이 이식한다.
     - **전역 SSOT & 실행 취소**: 스크린 간 격리를 극복하기 위해 `(window.top || window).__bychoi_global_style_clipboard__`를 단일 진실 공급원으로 사용하며, 서식 적용 직전 `V4UndoManager.saveState()`를 자동 호출하여 `Ctrl + Z`로 즉시 롤백할 수 있다. 서식 복사 및 적용 상태는 토스트 알림(`BYCHOI_SHOW_TOAST`)으로 안내된다.
  9. **동일 컴포넌트/쉐입 전환 시 인스펙터 프로퍼티 갱신 무결성 보장 (Identical Shape Property Sync Protocol)**:
     - **문제 배경**: 캔버스에서 동일한 SHAPE(예: Rect A 100x100 ➔ Rect B 200x200)를 연속 선택할 때, 인스펙터의 `#shape-inspector-section`이 닫히지 않고 DOM 입력 필드가 그대로 유지되는 상황에서 부모 창 activeElement(`#prop-width` 등) 포커스 잔류나 상태 갱신 순서 불일치로 인해 새 객체의 크기 수치가 갱신되지 않는 버그가 발생하지 않도록 4중 안전망을 필수로 유지한다.
     - **1. 선택 라우터 선행 백업**: `vctrl_core_router.js`에서 `state.editingIndex` 대입 전 `isNewSelection`을 판별하고 부모 활성 인풋을 즉시 `blur()` 처리한 뒤 `updateProperties(data, isNewSelection)`로 신규 선택을 명시 전달한다.
     - **2. 인스펙터 3중 판정 및 직접 대입**: `vctrl_inspector.js`의 `updateProperties`에서 `isNewComp` 3중 판정식을 적용하여 `isTypingInInspector`를 리셋하고, `_syncCommonPropertyControls`에서 `DOM.propWidth.value = Math.round(compStyles.w)`, `DOM.propHeight.value = Math.round(compStyles.h)`로 값을 직접 대입하여 화면 표시를 100% 강제 동기화한다.
     - **3. 강제 프로퍼티 덮어쓰기 (`force = true`)**: `vctrl_properties.js`의 `BYCHOI_COMP_SELECTED` 리스너에서 컴포넌트 ID가 변경된 경우 `updateAllInputs(data.w, data.h, true)`를 호출하여 포커스 가드를 확실히 우회하고 가로/세로 수치를 강제 덮어쓴다.
     - **4. 캔버스 클릭 시 부모 잔류 포커스 즉시 정리**: `vctrl_iframe_script.js`에서 컴포넌트 `mousedown` 시 `window.parent?.document?.activeElement?.blur()`를 호출하여 부모 창 인풋에 남아있던 캐럿과 포커스를 즉각 정리한다.
  10. **레이어 4단계 정밀 순서 제어 보장 (Layer Ordering 4-Step Suite & Shortcuts SSOT)**:
     - **업계 표준 4대 단축키**: 맨 앞으로 가져오기(`Ctrl + Shift + ]`), 한 단계 앞으로(`Ctrl + ]`), 맨 뒤로 보내기(`Ctrl + Shift + [`), 한 단계 뒤로(`Ctrl + [`).
     - **티어 무결성 & 캡핑**: 일반 컴포넌트는 `Tier 2` 상한선인 `69,900`을 절대 초과하지 않으며, 바닥선은 `1,000` 이하로 떨어지지 않도록 보호된다.
     - **플로팅 툴바 및 Undo**: 플로팅 인스펙터(`#selection-actions-bar`) 버튼과 100% 양방향 동기화되며, `Ctrl + Z`로 1프레임 즉각 복원된다.
   11. **동일 컴포넌트 다중 선택 시 프로퍼티 일괄 수정 보장 (Multi-Selection Batch Property Update)**:
      - 드래그(Marquee) 또는 Shift+Click으로 동일한 아톰(버튼, 텍스트박스, 셀렉트박스 등)이나 도형을 다중 선택한 상태에서 프로퍼티 패널의 속성(크기, 활성/비활성, 텍스트, 색상 등)을 수정하면 선택된 모든 객체에 일괄 동기화되어야 한다.
      - `vctrl_properties.js`에서 다중 선택 시 타겟 ID 배열이 단일 요소로 축소되지 않도록 보존하고, `inspector_atoms.js`에서 IPC 메시지 전송 시 `id`와 `ids`를 동시에 전달하며, `vctrl_ui_atoms.js` 및 `vctrl_ui_atoms_inputs.js`에서 `_getTargetComponents(d)`를 통해 모든 대상을 순회 갱신한다.
      - 실행 취소(`Ctrl+Z`)는 단일 트랜잭션으로 원자적 롤백을 보장해야 한다.
  12. **오브젝트 위치 잠금(`Ctrl + Shift + L`, `data-locked="true"`) 및 확장 컨텍스트 인스펙터 규격 보장**:
      - 단축키 `Ctrl + Shift + L` 또는 플로팅 액션바 `#btn-lock-object-action` 토글을 통해 선택된 오브젝트(단일·다중·그룹, 커넥터 제외)의 `data-locked="true"` 상태를 전환하며, 잠금 상태에서는 드래그 이동·8방향 리사이즈 핸들·화살표 Nudge·`Delete`/`Backspace` 삭제가 차단되고 앰버 잠금 아도너(`.v4-locked-adorner-badge`)와 컨텍스트 헤더 `LOCKED` 뱃지가 노출되며 `Ctrl + Z` Undo를 보장한다.
      - 단일 오브젝트(`.v4-prop-input[data-prop="left"]`, `.v4-prop-input[data-prop="top"]`) 및 단일 그룹(`#prop-left-group`, `#prop-top-group`)의 `X/Y` 좌표 제어, 도형 테두리 스타일(`solid`/`dashed`/`dotted`)·두께, 라인 시작/끝 화살촉 마커(`#line-marker-start`, `#line-marker-end`)의 인스펙터 양방향 동기화를 보장한다.
  13. **오브젝트 외부 URL 링크(`data-link-url`) 연결 및 모드별 클릭 동작 보장**:
      - 도형·버튼·이미지(일러스트)·아이콘·그룹(커넥터 및 번호 핀 제외)에 인스펙터 `#object-link-inspector-section` 또는 플로팅 액션바 `#btn-link-object-action`을 통해 외부 URL(`https://`, `http://`, `mailto:`, `tel:`)을 설정·수정·해제할 수 있으며 `V4UndoManager.saveState()`를 통한 Undo 및 `Ctrl+C`/`Ctrl+V` 복제를 보장한다.
      - 편집 모드에서는 선택 아도너 우측 상단에 파란 링크 뱃지(`.v4-link-adorner-badge`)를 표시하고 `Ctrl + Click`(`Cmd + Click`) 시 드래그를 억제하며 새 탭(`_blank`)으로 이동하고, 뷰어(열람 전용) 모드·발표 전체화면(`F`) 모드·모바일 뷰어에서는 단일 클릭/탭으로 즉시 새 탭 이동한다.

- **Unified Marker Structure**: Text markers must include a `.bychoi-drag-handle` (drag handle), `.bychoi-delete-trigger` (delete), and `.v4-editable-cell` (content) inside their `.bychoi-component` wrapper. All markers are aligned to their **Top-Left** corner (0, 0) and use **px** units for consistent coordinate mapping with shapes and atoms.
- **Zero-Drift Measurement**: 크기 측정(`offsetWidth/Height`) 시에는 반드시 UI 핸들(.bychoi-drag-handle 등)을 일시적으로 숨겨서, 핸들 여백이 논리적인 객체 크기를 왜곡하지 않도록 처리해야 한다.
- Add `contenteditable="true"` and `.v4-editable-cell` to editor-linked text regions.
- Inject `.bychoi-delete-trigger` (`×`) whenever users must be able to delete an object.
- Keep editor canvas/page dimensions aligned to the Cover screen size, typically 1600x900 (legacy 1440x900 supported).
- **사이드바 크기 변경 시 컴포넌트 래퍼 크기 연동**: Textbox/Textarea처럼 내부 컨테이너로 스타일 리디렉션이 발생하는 컴포넌트의 경우, 가로/세로 크기(`width`, `height`)는 내부 컨테이너가 아니라 **최외곽 래퍼인 `.bychoi-component`**에 직접 할당해야 리사이저 핀과 드래그 핸들이 어긋나지 않는다. 이때 내부 컨테이너의 가로/세로는 `100%`로 지정 및 유지되어 부모 크기 변화에 유연하게 동조되도록 해야 한다.

## Icon And Atom Rules
- Include `.bychoi-icon` on every icon and atom component, including SVGs.
- Use inline SVG for button icons to avoid font ligature issues.
- Use `stroke-width="1.2"` for SVG atoms (library icons and canvas-inserted SVG atoms) unless existing context requires otherwise.
- Add `background-image: none !important;` when `.bychoi-icon` is applied to new SVG/custom atoms to avoid sprite interference.
- **Dual-Theme Icon Library Token Standard**: In `assets/ui_library/icon_cards.html`, sidebar preview SVGs and monochrome brand logos MUST use theme-adaptive `currentColor` or `var(--ed-lib-icon)` instead of hardcoded white (`#ffffff`) so icons remain clearly legible in both Dark and Light themes; after editing `assets/ui_library/icon_cards.html`, immediately run `powershell -ExecutionPolicy Bypass -File scripts/build_ui_fallback.ps1` to recompile `assets/ui_library_fallback.js`.
- **Vector Icon Outline / Filled Style Toggle (`#icon-fill-style-group`, `BYCHOI_UPDATE_ICON_FILL`)**: Standard SVG icons (`svg.bychoi-icon:not(.v4-logo-img)`) support switching between `[ 선형 ]` (`outline`, `fill="none"`) and `[ 채움 ]` (`filled`, `fill="currentColor"`, `data-icon-fill="filled"`, keeping open `<polyline>`/`<line>` strokes at `fill="none"`). Brand logos (`.v4-logo-img`) and choice atoms automatically hide `#icon-fill-style-group`.
- **Review Rating Atom (`v4-atom-rating`, `.v4-rating-container`)**: Dedicated e-commerce star rating & average score component managed by `assets/vctrl_ui_atoms_rating.js` (`window.v4UIAtomsRatingScript`) and `assets/inspector/inspector_rating.js` (`window.InspectorRating`, `#rating-inspector-section`). Supports 3 modes (`single`: 1 filled star + score `4.8`, `five`: 5-star fractional gauge + score, `stars`: 5-star fractional gauge only), `0.0~5.0` decimal partial fill via ID-collision-free CSS percentage-clipped dual-SVG slots (`.v4-rating-star-fill-clip`), `[ Y ] [ N ]` review count toggle (`#btn-rating-count-y`/`#btn-rating-count-n`), inline canvas editing (`BYCHOI_RATING_INLINE_SYNC`), Format Painter visual style copy/paste, and zero-drift auto dimension fitting (`fitRatingDimensions`).
- **Editor Shell Form Control Typography**: Inside `body.editor-page`, native shell controls (`<button>`, `<input>`, `<select>`, `<textarea>`, `.sidebar-tabs .tab-btn`) MUST inherit `font-family: inherit` (`Pretendard Variable`) so they never fall back to OS default UI fonts (`Malgun Gothic`/`Arial`).

## V4.2 신규 오브젝트 생성 기본값 통일 표준 (Unified Object Creation Defaults - `data-v4-std="2"`)
- **기존 스크린 100% 무오염 원칙**: 기존에 저장된 스크린 HTML 객체들은 기존 스타일을 그대로 보존하며, `vctrl_iframe_inserter.js`를 통해 새로 생성되는 컴포넌트에만 `data-v4-std="2"` 속성을 부여하여 CSS 토큰(`vctrl_typography.js`, `vctrl_iframe_styles.js`) 및 동적 서브 렌더러(`isStdV2`)에서 격리 적용한다.
- **4대 공통 생성 기본값**:
  1. **배경색 (Background)**: `#FFFFFF`
  2. **테두리색 (Border / Stroke)**: `#C8C8C8` (`1.6px solid`)
  3. **텍스트색 (Text Color)**: `#050505`
  4. **폰트 크기 (Font Size)**: `13px`
- **특수 컴포넌트 맞춤 표준**:
  - **계층형 서브 헤더·라벨셀·비활성 탭 배경**: `Table` 헤더(`th`), `Grid UI` 헤더(`th`)/푸터, `Query Item` 라벨셀/그룹헤더, `Popup`/`Alert` 상단 헤더바, `Web Editor` 상단 툴바, 비활성 `Tab`, `Stepper` 경계 비활성 버튼 배경은 무채색 **`#F0F0F0`** 적용.
  - **선·커넥터**: 일반 직선(`Line`, `.v4-shape-line`)은 `#C8C8C8` 및 기본 두께 **`1px`**(`data-line-width="1"`, `stroke-width: 1`), 포트 연결 플로우차트 선(`Connector`)은 화살촉 시인성을 위해 **`#646464`** (`1.6px`) 적용.
  - **순수 텍스트(`Text` 툴) / 이미지·일러스트 / 아이콘·로고**: 외부 배경·테두리는 `transparent` 유지 (텍스트 `#050505` / `13px`, 단색 아이콘·로고 `color: #050505`).
  - **상태형 폼 아톰**: 체크박스·라디오 선택(ON) 아이콘 박스 `#323232` 배경/테두리 + `#FFFFFF` 마크, 미선택(OFF) `#FFFFFF` 배경 + `#C8C8C8` 테두리; 토글 OFF 트랙 `#E6E6E6` 배경 + `#C8C8C8` 테두리; Placeholder·글자수 카운터 `#969696`.

## 신규 도형·아톰·아이콘 공통 UI 준수 및 디자인 시스템 표준화 규격 (Common UI Conformance SSOT)
- **독단적/비표준 UI 개발 전면 금지**: 신규 도형, 아톰, 아이콘 추가 시 워크스페이스 공통 UI 규격을 벗어난 임의의 컨트롤(독자 체크박스, 단위 텍스트 내장 인풋 래퍼, 비표준 여백/폰트 등)을 혼자만 다르게 작성하는 행위를 엄격히 금지한다.
- **Y/N 세그먼트 토글 버튼 그룹 표준 (Segmented Toggle Buttons)**:
  - 카운터 표시, 활성화/비활성화, 읽기 전용, 닫기 버튼 노출 등 모든 이진 옵션은 체크박스를 지양하고 반드시 공통 규격인 `[ Y ] [ N ]` 세그먼트 버튼 그룹을 적용한다:
    ```html
    <div class="prop-group v4-section-header mb-8 top-divider-sm">
        <label class="v4-prop-label mb-0">옵션명 (Label)</label>
        <div class="v4-flex-gap-4 w-84">
            <button id="btn-atom-xxx-y" class="v4-inspector-btn v4-inspector-toggle-btn active">Y</button>
            <button id="btn-atom-xxx-n" class="v4-inspector-btn v4-inspector-toggle-btn">N</button>
        </div>
    </div>
    ```
  - 활성 상태 제어는 `highlightActive(btn, isActive)`를 사용하고, 클릭 이벤트는 직접 바인딩과 위임(Delegation)을 이중으로 지원한다.
- **수치 입력 및 동적 라벨 카운터 표준 (Standard Input & Dynamic Count Label)**:
  - 수치 입력창은 순수 공통 인풋 클래스 `.v4-prop-input-base`를 사용한다. 인풋 내부에 '자', 'px' 단위를 억지로 욱여넣는 복합 래퍼를 지양한다.
  - 라벨에는 `<label class="v4-prop-label">최대 글자수 (<span id="txt-atom-xxx-maxlength">100</span>자)</label>`와 같이 실시간 동적 연동 카운트 span을 포함하여 사용자가 숫자를 키인할 때 라벨 텍스트가 즉각 동기화되도록 한다.
- **드롭다운 셀렉트박스 좌측 정렬 표준**:
  - 모든 인스펙터 `<select>`는 `.v4-prop-select` 클래스를 적용하고 `text-align: left !important; text-align-last: left !important;`를 보장하여 드롭다운 텍스트가 우측으로 쏠리지 않고 단정하게 좌측 정렬되도록 한다.
- **오프라인 폴백 빌드 동기화**:
  - `assets/ui_library/inspector_panels.html` 수정 후 반드시 `powershell -ExecutionPolicy Bypass -File scripts/build_ui_fallback.ps1`을 실행하여 `assets/ui_library_fallback.js`를 재컴파일해야 한다.

## 아코디언 아톰(Accordion Atom) 비주얼 및 인스펙터 표준 규격
- **계층 구조 규격**: `.bychoi-component` ➔ `.v4-accordion-container` (`border: 1.6px solid var(--v4-border-color); border-radius: 6px;`) ➔ `.v4-accordion-item`. `1 Depth`(플랫 리스트), `2 Depth`(1티어 대분류 + 2티어 중분류), 및 `3 Depth`(1티어 대분류 + 2티어 중분류 + 3티어 소분류) 3대 계층 모드를 완벽 지원하며, `data-depth-type` 및 `data-hierarchy` 속성에 트리 구조와 선택 상태가 JSON으로 안전하게 영속화된다.
- **선택 인디케이터 표준**: 최하위 항목 좌측에 라디오 버튼(`.v4-accordion-radio`)이 제공되며, 선택 시 텍스트 밑줄(`text-decoration: underline`)이 실시간 적용된다. 전체 아코디언 트리 내에서 단 하나의 최하위 항목만 배타적으로 선택(`active = true`) 상태를 유지한다.
- **인스펙터 전용 패널 (`#accordion-inspector-section`)**: `inspector_accordion.js`를 통해 항목 추가/삭제, 1/2/3 Depth 간 무손실 스마트 마이그레이션(`setDepth`), 펼침/접힘 토글, 배경색, 테두리, 헤더/본문 폰트 스타일, 라디오 인디케이터를 단일 파이프라인으로 동기화한다.
- **동적 높이 자동 피팅 및 무손실 동기화**: 항목 추가/삭제 및 트리 전환 시 아이템 개수와 행 높이에 맞춰 컨테이너 높이(`height`)가 자동 재계산되어 여백 틀어짐을 방지하며, 캔버스 인라인 텍스트 수정 시에도 부모 인스펙터로 즉시 반영된다. `V4UndoManager.saveState()`를 통해 `Ctrl+Z` Undo가 100% 보장된다.

## 웹 에디터 아톰(Web Editor Atom) 비주얼 및 인스펙터 표준 규격
- **엔진 모듈 분리 SSOT**: 캔버스 내 `.v4-webeditor-container` 상태 동기화, 서식 툴바, 모드 탭 전환, 하단 높이 리사이저 및 `BYCHOI_UPDATE_PROP` 핸들러는 전용 iframe 모듈 `vctrl_ui_atoms_webeditor.js` (`window.v4UIAtomsWebEditorScript`)가 전담한다.
- **구조 규격**: `.bychoi-component` ➔ `.v4-webeditor-container` (`border: 1.6px solid var(--v4-border-color); border-radius: 6px;`) ➔ `.v4-webeditor-toolbar` (상단 서식 도구) + `.v4-webeditor-body` (본문 작성부) + `.v4-webeditor-statusbar` (글자수 표시).
- **인스펙터 전용 패널 (`#webeditor-inspector-section`)**:
  - 툴바 모드: `<select id="prop-webeditor-toolbar" class="v4-prop-select">` (`full` 전체, `minimal` 핵심, `none` 숨김).
  - 에디터 모드: `<select id="prop-webeditor-mode" class="v4-prop-select">` (`editor` 편집 모드, `readonly` 읽기 전용).
  - 글자수 카운터 표시: `[ Y ] [ N ]` 세그먼트 버튼 (`#btn-webeditor-counter-y`, `#btn-webeditor-counter-n`).
  - 읽기 전용 토글: `[ Y ] [ N ]` 세그먼트 버튼 (`#btn-webeditor-readonly-y`, `#btn-webeditor-readonly-n`).
  - 최대 글자수 설정: 순수 수치 인풋 `#prop-webeditor-maxlength` (`.v4-prop-input-base`) 및 동적 라벨 연동 span (`#txt-webeditor-maxlength`, 기본 2000자).
- **데이터 격리 원칙 (Zero Contamination)**: 웹 에디터 아톰의 기본 글자수(2000자)가 텍스트박스/텍스트에어리어 기본 최대글자수(100자)를 덮어쓰거나 오염시키지 않도록 `vctrl_iframe_style_extractor.js`에서 조건부 분기(`isWebEditor ? webeditorMaxLength : maxLength`)를 엄격히 유지해야 한다.

## 알럿 아톰(Alert Window, `.v4-alert-container`) 삽입 및 세로 크기 표준 규격
- **순정 구조 및 속성 계약 (Pure `.v4-alert-container` SSOT)**:
  - 알럿 아톰(`v4-atom-alert`)을 HTML에 직접 삽입하거나 수정할 때는 반드시 `.bychoi-component` ➔ `.v4-alert-container` ➔ `.v4-alert-desc-wrapper > .v4-alert-desc-badge` + `.v4-alert-dialog` 구조를 따르며 `data-message`, `data-show-desc`, `data-desc`, `data-btn-count`, `data-btn-text-1~3`, `data-btn-style-1~3`만 사용한다.
  - 임의의 `.v4-alert-callout-header` 및 `data-title-text` / `data-message-text` 속성을 사용 금지한다. 비표준 속성은 `enforceAlertToggleButtonLayouts()`(`vctrl_design_system_atoms.js`)에서 `data-show-desc` 누락(`descH = 0`)으로 판정되어 `height`가 `145px` 수준으로 축소되면서 하단 버튼이 잘리고 인스펙터(`inspector_atoms.js`)가 기본 예시 문구로 초기화되는 원인이 된다.
- **자동 피팅 및 세로 크기(`height`) 산정 기준**:
  - `.bychoi-component`에 `data-resized="true"`를 부여하지 않아야 로드 시 `enforceAlertToggleButtonLayouts()`가 실제 높이를 자동 계산해 동기화한다.
  - 정적 `height` 역시 실제 계산 공식(`32 + 32 + msgH + 14 + 28 + 2 + (showDesc ? descWrapperH + 8 : 0)`, 래핑 줄 포함)에 맞춰 `data-show-desc="true"`일 때 **1줄 `157~163px`, 2줄 `175~181px`, 3줄 `192~200px`** (`false`일 때 `-35px`)로 설정하며, `.v4-alert-desc-badge`(`white-space: nowrap`) 길이를 수용하도록 `width`(`250~320px+`)를 확보한다.

## Animated WebP Motion Component Rules
- **Format**: Motion components utilize Animated WebP format (`assets/illustrations/motion/*.webp`) for silky-smooth framerates, 60-80% smaller file sizes than GIF, and full 8-bit alpha transparency without fringe artifacts.
- **Wrapping Standard**: Standard 3-layer architecture **`.bychoi-component` ➔ `.v4-motion-container` ➔ `<img src="..." style="width: 100%; height: 100%; object-fit: contain; pointer-events: none; user-select: none;">`**.
- **Mouse & Canvas Event Guard**: Inner `<img>` must maintain `pointer-events: none; user-select: none;` to prevent native browser ghost dragging from colliding with canvas drag/resize handlers.
- **Dedicated Inspector Panel**: Selecting an illustration or motion component triggers `isIllustration: true` or `isMotion: true`, opening the dedicated **ILLUSTRATION / MOTION EDITOR** (`#illustration-inspector-section`). Aspect ratio lock (`#chk-preserve-aspect-ratio-illustration`) is active by default to prevent distortion, the ratio snap/reset button (`#btn-snap-illustration-ratio`) restores natural dimensions, and icon color controls are excluded.

## Cinematic Dual-Orbit Loader & Studio Docking Visual Standards
- **Dual-Orbit Precision Loader (`.loading-overlay`)**:
  - Background: Deep void background (`#0b0d14`).
  - Outer Orbit Ring (`.orbit-ring-outer`): 76px circle, 1.8px border with `var(--accent, #6e56cf)` top and `#38bdf8` right, glowing cyan drop shadow (`box-shadow: 0 0 16px rgba(56, 189, 248, 0.25)`), 2s clockwise linear orbit rotation.
  - Inner Orbit Ring (`.orbit-ring-inner`): 56px circle, 1.8px border with `var(--accent-light, #9e8cfc)` bottom and `#c084fc` left, 1.5s counter-clockwise linear orbit rotation.
  - Core Pulse Emblem (`.orbit-core-emblem`): 40px glassmorphic circle with inset white highlight and 2s scale/glow pulse (`corePulse`). Contains official logo (`.loading-core-logo`).
  - Ambient Glow (`.loading-ambient-glow`): 320px radial gradient (`rgba(110, 86, 207, 0.3)` to `#38bdf8`) with 45px blur, animating with a gentle 3.5s pulse.
  - Precision Progress Bar (`.loading-bar-progress`): 4px bar with glowing head (`.loading-bar-glow-head`), smooth 1.4s cubic-bezier motion (`loadingMotion`).
- **Studio Docking & Camera Settle Transitions (`body.res-wide.workspace-docked`)**:
  - Toolbar Dock (`studioToolbarDock`): Drops from `translateY(-20px)` to 0 in 0.4s cubic-bezier(0.16, 1, 0.3, 1).
  - Left & Right Sidebars Dock (`studioLeftDock`, `studioRightDock`): Slide in from -24px and +24px respectively in 0.4s (staggered by 0.05s).
  - Artboard Camera Settle (`canvasCameraIn`): Settles in from `filter: blur(4px); opacity: 0.7` to `filter: blur(0); opacity: 1` over 0.45s, creating a crisp, immersive camera focus effect.

## V4 Border Rule
- Keep all V4 component borders at `1.6px`.
- Use CSS `!important` where inline styles can interfere.
- Preserve or add `MutationObserver` correction only when the component can be mutated live; do not add broad observers speculatively.

## Line Shape Connector Visual Standard
- **Line SHAPE Hit-Area & Default Stroke (`.v4-shape-line`)**: Straight line shapes default to `1px` thickness (`data-line-width="1"`, `stroke-width: 1`) and use an edit-mode-only CSS pseudo-element (`html:not([data-v4-present-mode="true"]) .v4-shape-line::before`, `±8px` perpendicular / `-2px` endpoint buffer) to provide an `18px` click hit-area while preserving `2px` logical layout bounds, SmartGuide distances, and Inspector coordinates.
- **Dual Path Structure**: Connector lines inside `BYCHOI_RENDER_CONNECTORS` are rendered with two SVG paths: an invisible 40px hit-area path (`stroke="transparent" stroke-width="40"`) for easy selection, and a visible path (`stroke-width="1.6"` or `baseWidth + 1` when selected).
- **Magnetic Port Highlight**: When dragging connector endpoints near a component's port (30px threshold), the target port element (`.bychoi-connector-port`) scales up (`transform: scale(1.8)`) and highlights with a pink background (`#fb7185`).

## Premium Button And Popup Rules
- Match the compact JIRA-link button style: pill shape, 26-28px height, 13-14px radius, centered flex alignment, `gap: 8px`, and `padding: 0`.
- Use hierarchy classes consistently: `btn-accent` for core actions, `btn-primary` for major actions, `btn-secondary` for normal actions.
- Apply the same button standard inside modals and popups.
- In sidebars or spaces under 310px wide, prefer a two-row stacked layout over crowded one-line controls.
- **Sidebar Tab Synchronization**: 컴포넌트나 선(Connector)을 선택했을 때, 우측 사이드바가 닫혀있거나 다른 탭에 있을 수 있으므로 반드시 `window.switchSidebarTab('editor')`를 호출하여 편집기가 즉시 보이도록 보장하라.
- **Dedicated Inspector Sections**: 에디터 내의 서로 다른 유형의 컴포넌트(도형, 선, 표 등)는 독립적인 `#*-inspector-section`을 가져야 한다. 각 섹션은 `display: none`으로 시작하며, `toggleInspectors` 로직을 통해 상호 배타적으로 표시되어야 UI 복잡도와 이벤트 충돌을 줄일 수 있다.
- **Color Picker Clipping**: `.v4-color-wrapper`를 사용할 때는 반드시 `overflow: hidden`과 `border-radius: 4px`를 유지해야 한다. 내부의 `input[type="color"]`는 브라우저 기본 테두리를 숨기기 위해 부모 박스보다 크게 설정되어 있으므로, 클리핑 처리가 빠지면 레이아웃이 깨지고 주변 라벨과 겹치게 된다.
- **Inspector Layout Consistency**: 속성 편집기(Inspector) 내의 컬러 선택기나 수치 입력창은 가급적 `grid-template-columns: repeat(3, 1fr)` 레이아웃을 사용하여 다른 편집기 섹션과 시각적 일관성을 유지하고 컴팩트한 디자인을 제공한다.
- **아톰 이미지/아이콘 표준 및 채색 가이드 (Definitive Atom Image & Masking Unification)**:
  - **1. Replaced Element (<img>) 사용 절대 금지**: 브라우저 그래픽 최적화 특성상 `<img>` 태그에 `-webkit-mask-image`를 주입하고 `src`를 투명화하여 `background-color`를 주입하는 동적 조색 기법은 엘리먼트 증발을 초래합니다. 따라서 신규 이미지 기반 아톰은 절대 `<img>` 태그로 작성해서는 안 되며, **`<div>` 엘리먼트와 `background-image` 스타일 조합**으로 설계해야 합니다.
  - **2. <img>-to-<div> 자동 실시간 마이그레이션**: 스크린 로딩 및 DOM 감시(`enforceDesignSystem()`) 시 레거시 스크린 내의 구형 `<img>` 기반 아톰/로고는 스타일과 클래스를 100% 보존한 채 표준 `<div>`로 실시간 치환되도록 설계해야 합니다.
  - **3. 여백(Padding) 및 마스크 영역 정합 표준**: 여백이 내장된 스프라이트 기반 아이콘들과의 시각적 크기/균형 조화를 위해, 꽉 차게 잘린 신규 이미지 아톰(예: Share 등) 및 커스텀 아톰에는 반드시 **`padding: 8px !important;`** 및 **`box-sizing: border-box !important;`**를 적용해야 합니다. 여백 안쪽으로 마스크와 배경, 채색 영역이 완벽히 수축 안착하도록 **`background-origin/clip: content-box`**와 **`mask-origin/clip: content-box`** (및 `-webkit-` 프리픽스) 스타일 속성을 생성 템플릿(`vctrl_core.js`) 및 스타일 업데이트 핸들러(`BYCHOI_UPDATE_STYLE` in `vctrl_iframe_script.js`) 양쪽에 모두 누락 없이 강제 적용 및 보존해야 합니다.
  - **4. 인라인 brightness 필터 금지**: 생성 템플릿에 `filter: brightness(0)`와 같은 하드코딩 필터 주입을 배제해야 하며, 스타일 업데이트 시 `t.style.filter = 'none'`을 우선 처리하여 채색 렌더러가 온전한 원색을 왜곡 없이 표현할 수 있게 보장합니다.

## Text And Layout
- **도형 텍스트(SHAPE Text) 여백 핏(Fit) & 렌더링 아키텍처 정밀 규격 수칙 (SSOT)**:
  - **1. 명칭 및 기획 정의**: 우측 사이드바 `SHAPE` 카테고리의 첫 번째 항목인 **`T (Text)` (도형 텍스트)**를 가리키며, `ATOMIC LIBRARY`의 첫 번째 항목인 **`Textbox` (텍스트박스 아톰)**와 엄격하게 구분한다. 내부 클래스명인 `.v4-text-box`와 상관없이 UI 상의 명칭은 반드시 **'도형 텍스트'**로 통일한다.
  - **2. 핵심 소스코드 수정 위치 (File Map)**:
    - **[assets/vctrl_text_measurer.js](file:///c:/Users/sisun/ai_work/assets/vctrl_text_measurer.js)**: 전략/디스패처(Strategy/Dispatcher) 패턴 기반 컴포넌트 타입 분류기(`getComponentType`), 순수 오프스크린 측정 코어(`measureCellTextDimensions`), 그리고 타입별 100% 독립 전용 처리 엔진(`fitStandaloneTextShape`, `fitTextBox`, `fitShapeText`, `fitDefaultCell`)으로 텍스트 동적 테두리 피팅을 수행하는 핵심 로직 소유 파일.
    - **[assets/vctrl_iframe_styles.js](file:///c:/Users/sisun/ai_work/assets/vctrl_iframe_styles.js)**: 셀 기본 패딩(`padding: 4px !important;`) 및 FLEX 대칭 정렬 CSS 규칙 소유 파일.
  - **3. 정밀 박스-모델 수치 및 산술 공식 (Exact Math Spec)**:
    - **기본 차감 픽셀**: `box-sizing: border-box` 스펙 상 `1.6px` 보더(양쪽 3.2px) + `4px` 셀 패딩(양쪽 8.0px) = **`11.2px` 기본 차감**.
    - **순수 도형 텍스트(`isStandaloneTextShape`) 버퍼 할당**:
      - `addedW = 12` (가로 좌 6px + 우 6px) / `addedH = 8` (세로 상 4px + 하 4px)
      - **유효 공간 산식**: `(textW + 12px) - 11.2px = textW + 0.8px` (0.8px 서브픽셀 안전지대 확보 ➔ **텍스트 1줄 유지, 절대 2줄 분리 잘림 없음**).
      - **시각적 여백**: 상(4.0px), 하(4.0px), 좌(4.4px), 우(4.4px) ➔ **글자에 딱 밀착된 사방 ~4px 1:1 완벽 정대칭 핏 완성**.
  - **4. 재발 방지를 위한 5대 절대 금기 수칙 (Strict Anti-Patterns)**:
    - **[금기 1] 템플릿 리터럴 정규식 이중 백슬래시(`\\`) 필수**: `assets/vctrl_text_measurer.js`는 전체가 `window.v4TextMeasurerScript = \`...\``로 감싸져 있으므로 내부 정규식 작성 시 반드시 `\\u200B\\u00A0`, `<\\/span>`, `<br\\s*\\/?>`처럼 이중 백슬래시를 사용해야 한다. 단일 백슬래시 사용 시 iframe script 컴파일 오류(SyntaxError)로 이벤트 핸들러가 증발하여 **오브젝트 선택 불가(클릭 불능)** 버그가 일어난다.
    - **[금기 2] `!important` 속성의 `removeProperty()` 해제 필수**: `.bychoi-drag-handle` 등에 `setProperty('display', 'none', 'important')` 조치 후 복원 시 반드시 `removeProperty('display')`를 호출해야 한다. 단순 `style.display = ""`는 `!important`를 지우지 못해 이동 핸들이 영구 증발(선택 불가)하는 치명적 버그가 유발된다.
    - **[금기 3] `measureContainer` Quill CSS 클래스 상속 및 `display: inline` 필수**: 측정용 `div` 생성 시 `className = 'ql-editor v4-editable-cell'`을 부여하고 `targetDoc.body`에 주입해야 하며, 내부 하위 엘리먼트는 반드시 `display: inline !important`를 유지해야 부분 텍스트 컬러/서식 변경(`span`) 시 공백 폭(Space Width) 소실로 인한 의도치 않은 자동 줄바꿈 오측정 버그를 방지할 수 있다.
    - **[금기 4] 유니코드 특수 공백 정제 (`Line 123`)**: Quill 에디터가 주입하는 `.ql-cursor` 및 `\u200B`, `\u00A0` 특수 공백은 측정 전 `sanitizeHtml` 정규식으로 100% 정제하여 무효 공백 픽셀로 인한 좌우 여백 비대화 왜곡을 차단한다.
    - **[금기 5] 거대 단일 if-else 오버라이드 금지 및 전략 패턴(Strategy Pattern) 준수**: 컴포넌트별 피팅 로직 수정 시 하나의 거대 함수에 패치식 `if-else`를 누적하지 말고, `COMP_TYPES` 디스패처를 통해 전용 피터(`fitStandaloneTextShape`, `fitTextBox`, `fitShapeText`, `fitDefaultCell`)로 100% 독립 분리하여 타 컴포넌트 사이드이펙트를 원천 차단한다.
  - **5. 도형 텍스트 우측 하단 크기 조절 버튼(.bychoi-resizer) 완전 미노출 규격**:
    - 도형 텍스트(`.v4-text-shape`, `.v4-text-box`, `.text-marker`)는 폰트 크기 변경에 따른 동적 자동 핏(Fit)을 따르므로 우측 하단의 수동 크기 조절 버튼(`.bychoi-resizer`)은 완전히 불필요하다.
    - 이를 위해 `assets/vctrl_iframe_styles.js`에 `.v4-text-shape > .bychoi-resizer, .v4-text-box > .bychoi-resizer, .text-marker > .bychoi-resizer { display: none !important; }` CSS 선언부 및 `vctrl_text_measurer.js` 내의 `fitResult.hideResizer` 핸들러 제어 로직을 통해 리사이저 버튼을 완전히 숨겨야 한다.
- **컴포넌트 라이브러리 템플릿 SSOT (`vctrl_component_data.js`)**: 우측 사이드바 및 캔버스에 삽입되는 모든 V4 아톰(버튼, 뱃지, 텍스트박스, 텍스트에어리어 등)의 템플릿과 메타데이터는 `assets/vctrl_component_data.js`의 `window.V4_COMPONENT_LIBRARY`를 단일 진실 공급원으로 참조해야 합니다.
- **Quill 에디터 연속 공백 및 폰트 서식 보존 (`inspector_text_formatter.js`)**: 텍스트 에디터(Quill) 입력 중 들여쓰기 공백이나 2개 이상의 연속 공백이 브라우저에서 1개로 축약(collapsing)되는 것을 막기 위해 `window.InspectorTextFormatter.preserveConsecutiveSpaces`를 통해 선행 및 중복 공백을 `\u00A0` (NBSP)로 변환하고, 인라인 폰트 크기 누락 시 `normalizeHtmlForQuill`로 안전하게 보정해야 합니다.
- Use font sizes within the project scale: 18-20px for main titles, 15-16px for section/table headers, 14-15px for body/table cells, 13.5px for labels/help text, and minimum 13px for compact markers/tags (13px 미만 폰트 사용은 가독성 저하로 전면 금지).
- Apply `white-space: nowrap;` to dates and short labels that must stay on one line.
- In polygon/shape text, calculate padding and `line-height` so text remains centered.
- **양측 여백 및 테이블 크기 균형 가이드 (Balanced Layout Breathing Room & Exact Column Grid)**:
  - 열(Column) 개수가 줄어들거나 증가하더라도 테이블을 캔버스 크기에 꽉 채우기 위해 개별 열의 가로폭을 과도하게 늘려서 화면 끝단에 닿아 우측 여백이 잘리는 답답한 배치를 만들어서는 안 된다.
  - 컨텐츠 양에 맞게 각 열의 가로폭을 최적의 픽셀(예: 날짜 열 `140px` ~ `160px`)로 차분히 줄이고, 테이블 전체 가로폭(`comp-main-table`의 `width` 값) 역시 컴팩트하게 축소해야 한다.
  - 이때, 전체 페이지들의 일관성 있는 레이아웃 흐름을 유지하기 위해 테이블의 시작 위치는 항상 슬라이드 표준인 **`left: 40px`** (또는 프로젝트 표준인 **`left: 30px`**)로 엄격히 고정해야 하며, 임의로 테이블을 중앙 정렬하여 정렬선을 깨뜨려서는 안 된다. 여백은 오직 줄어든 테이블 너비에 따른 우측의 풍부한 여백(Breathing space)으로만 세련되게 표현되어야 한다.
  - **초정밀 열 간격 제어 규칙 (Exact Column Widths & Box-Sizing)**: 테이블의 열 개수가 많아 전체 가로폭(`width: 1380px` 등)을 가득 채워야 할 때, 브라우저가 패딩과 보더 두께를 더해 표가 컨테이너 바깥으로 삐져나가거나 짤리는 오버플로우 현상을 원천 차단해야 한다. 이를 위해 모든 테이블 셀(`th, td`)에는 반드시 **`box-sizing: border-box !important`**를 적용해야 하며, 각 열(`th`)의 `width` 합계가 메인 테이블 컨테이너의 전체 `width`를 절대 초과하지 않도록 개별 열의 가로폭을 정밀하게 나누어 제어하여(예: 8열의 경우 각 127px 등으로 균등 축소) 완벽히 맞닿는 그리드를 유지해야 한다.
- **[배송예정일 설정] 템플릿 작성 및 빌드 표준 (Shipping Notice Planning Standard)**:
  - **1. 좌측 정렬선 및 그리드 고정**: 타이틀 도형(`comp-title-shape`)과 메인 테이블(`comp-main-table`)은 반드시 전체 슬라이드 흐름 및 로고 시작점과 완벽히 일직선상에 정렬되도록 **`left: 30px`** (타이틀은 마진 보정으로 `left: 29.5px`)로 좌측 정렬을 엄격히 고정한다.
  - **2. 가로폭 규격 및 우측 여백 확보**: 날짜 개수에 무관하게 테이블 컨테이너의 가로폭은 1440px 규격 내에서 완벽한 30px 대칭 마진을 달성하도록 **`width: 1380px`**를 채우는 것을 원칙으로 한다. (날짜가 적을 때는 임의의 빈 공간을 중앙 정렬하지 않고 `width: 1120px`와 같이 축소하되, 시작 위치는 무조건 `left: 30px`로 유지하여 우측의 세련된 여백미를 살린다.)
  - **3. 요일 표기 및 주말/공휴일 하이라이트**: 날짜 칼럼 헤더는 날짜 뒤에 해당하는 요일을 괄호 형태로 표기한다. (예: `5/22 (금)`, `6/6 (토)`). 토요일, 일요일 및 공휴일 헤더는 캘린더 가독성을 직관적으로 극대화하기 위해 반드시 **`h-red`** 클래스 배경색을 입혀 붉은색으로 명확히 표현해야 한다.
  - **4. 특이 예외 케이스 감지 및 조색**: 안산 출고 여부, 택배 집하 여부 등 기본값이 `Y`인 데이터 중에서 특이 예외 상황(예: 집하/배송 불가 `N` 값, 혹은 마감 시간이 13시로 단축 조율된 케이스 등)이 발견되면, 해당 셀의 `<td>` 태그에 **`bg-peach`** 클래스(`#fee2e2 !important` 연분홍색 배경)를 강제 적용하여 특별한 주의가 필요함을 시각적으로 강력하게 소통해야 한다.
  - **5. 초정밀 열 간격 제어와 Box-Sizing의 병합**: 8일 이상의 복잡한 요일이 들어가더라도 열 간격이 테이블 컨테이너 밖으로 오버플로우되거나 짤려 보이지 않도록, 테이블의 모든 셀(`th, td`)에 반드시 **`box-sizing: border-box !important`**를 선언해야 한다. 또한, 각 열의 가로폭 지정 합계가 메인 테이블 컨테이너 너비(`1380px`)를 수학적으로 정확하게 일치하거나 미세하게 하회하도록(예: 8열의 경우 라벨 180px * 2, 날짜 127px * 8 = 1376px로 4px 여유) 칼럼별 픽셀을 정밀하게 분할 지정해야 한다.
  - **6. ISSUE 행 삽입 및 휴일/이벤트 표기**: 헤더(Header) 바로 아래이자 본문 첫 행(안산 출고 여부) 위에 **`ISSUE / 이슈`** 행을 필수로 삽입한다. 이 행의 셀들은 모두 `contenteditable="true"` 상태로 제공되어야 하며, 크리스마스, 명절, 현충일, 삼일절, 광복절, 선거일자, 대체휴무일 등 해당 날짜에 해당하는 공식 휴일이나 특이 이슈 명칭을 명확하게 텍스트로 기입해야 한다.


## Tab (탭) 컴포넌트 표준 규격 (V4 Tab Component Protocol)
- **전용 렌더링 및 인스펙터 모듈**: `assets/vctrl_iframe_tab.js` (Iframe 렌더링/인터랙션) 및 `assets/inspector/inspector_tab.js` (사이드바/플로팅 인스펙터).
- **데이터 구조 및 SSOT**: 탭 목록 데이터는 컴포넌트 루트 엘리먼트의 `data-tabs` 속성에 JSON 배열(예: `[{"title":"Tab 1"},{"title":"Tab 2"}]`) 형태로 저장되며, 활성 탭 인덱스는 `data-active-tab` ("0", "1" 등)에 배타적으로 보존됩니다.
- **인라인 편집 지원**: 각 탭 버튼(`.v4-tab-item`)은 `contenteditable="true"`와 `.v4-editable-cell` 클래스를 포함하여 캔버스 상에서 직접 더블클릭/포커스로 탭 제목을 수정할 수 있으며, 입력 즉시 `data-tabs` JSON 및 인스펙터 목록과 실시간 동기화됩니다.
- **동적 가변 및 보더 일치**: 탭 컴포넌트의 테두리는 `1.6px` 표준을 준수하며, 탭 추가/삭제/리사이즈 시 탭 컨테이너 전체의 너비 및 내부 탭 항목들의 균등/가변 배치가 부드럽게 유지되어야 합니다.

## 🪟 Popup (팝업) 컴포넌트 & 인스펙터 표준 규격 (V4 Popup Component Protocol)
- **전용 렌더링 및 인스펙터 모듈**: [assets/inspector/inspector_popup.js](file:///c:/Users/sisun/ai_work/assets/inspector/inspector_popup.js) (`window.InspectorPopup`) 및 `vctrl_ui_atoms.js` (`v4-atom-popup`).
- **표준 DOM 계층 구조**:
  - 최외곽 래퍼: `.bychoi-component.v4-atom-popup` (드래그 핸들, 리사이저, 삭제 트리거 포함).
  - 팝업 헤더 바: `.popup-header-bar` (타이틀 텍스트 `.popup-title` + 닫기 단추 `.popup-close-btn`).
  - 팝업 본문: `.popup-body` (자유로운 내부 컴포넌트 배치 및 텍스트 편집 영역).
- **인스펙터 양방향 동기화**:
  - 팝업 선택 시 전용 인스펙터 패널이 활성화되어 팝업 타이틀명 수정, 헤더 배경색 및 텍스트 색상 조색, 본문 배경색/테두리 스타일을 실시간으로 제어합니다.
  - 테두리는 시스템 표준 `1.6px solid`를 준수하며, 부드러운 박스 섀도우를 통해 캔버스 상에서 모달/팝업 레이어의 입체감을 유지합니다.

## 📊 Grid & Table 컬럼 하이라이트 표준 (Grid Column Highlight Protocol)
- **통신 프로토콜 및 모듈**: `BYCHOI_SET_GRID_COLUMN_HIGHLIGHT` 및 `BYCHOI_CLEAR_GRID_COLUMN_HIGHLIGHT`.
- **책임 분리**:
  - 인스펙터 측([assets/inspector/inspector_grid.js](file:///c:/Users/sisun/ai_work/assets/inspector/inspector_grid.js)): 그리드/테이블 컬럼 선택 UI, 하이라이트 토글 및 색상 피커 제어.
  - Iframe 측([assets/vctrl_iframe_grid.js](file:///c:/Users/sisun/ai_work/assets/vctrl_iframe_grid.js)): 대상 컬럼 셀(`th`, `td`)에 하이라이트 클래스 및 인라인 배경색(`rgba(...)`)을 정밀 주입/제거하고 원본 테두리와 정렬 상태 보존.
- **실행 취소(Undo) 보장**: 컬럼 하이라이트 적용 직전 `V4UndoManager.saveState()`를 자동 호출하여 `Ctrl + Z`로 즉시 되돌릴 수 있도록 설계합니다.

## 🔍 Query Item (조회조건) 4-컬럼 커스텀 비율 규격
- **표준 레이아웃 아키텍처**:
  - 조회조건 컨테이너(`.v4-query-container`, `.v4-query-row`) 내에 4개 컬럼(라벨 + 입력 컴포넌트 세트)이 배치될 때 가로폭 균형을 위한 커스텀 비율(Custom Ratio) 표준을 제공합니다.
  - 라벨 영역과 입력 영역(텍스트박스, 드롭다운, 데이트피커 등)의 너비 비율이 화면 해상도나 컨테이너 크기에 따라 찌그러지지 않도록 `grid-template-columns` 또는 유연한 Flexbox 비율을 적용합니다.
  - 내부 입력 폼 요소의 높이는 시스템 표준(`28px` 또는 `32px`)에 맞추고 폰트 안티앨리어싱을 필수로 적용합니다.

## Molecules
- When saving grouped elements to Molecules, store the container `innerHTML` only and save `width`, `height`, and `isGroup` as metadata.
- **Global Host Restoration**: 컴포넌트 삽입 시 호스트는 항상 `document.body`가 되어야 하며, 줌 배율을 고려하여 삽입 위치를 보정해야 한다.
- When loading Molecules, restore wrapper dimensions from metadata.
- For legacy HTML with absolute coordinates inside inserted content, reset internal coordinates to `0, 0`.

## Advanced Layout Controls & Snapping Optimization
- **SmartGuide Snapping Sensitivity**:
  - The default snapping magnetic threshold is set to **`5px`** to prevent excessive snapping stickiness and enable finer placement controls.
  - Non-canvas snapping targets must only activate when they are within a **`300px`** radius of the moving component to reduce lag. Global canvas boundaries (0, center, max width/height) remain active regardless of distance.
- **Enclosed Marquee Selection Criteria (PowerPoint Style)**:
  - Drag-select marquee requires objects and connectors to be **completely enclosed** within the marquee boundary rectangle to be selected (no simple edge intersections allowed).
  - For lines/connectors, both the start and end points must be inside the selection rectangle.
- **Default Shape Background & Borders**:
  - Default background color for `Rect`, `Circle`, `Triangle`, `Diamond`, and `Pattern` shape templates is **`rgb(255, 255, 255)`** (white).
  - Default border color is **`rgb(200, 200, 200)`** (light gray).
- **Distribute Alignments**:
  - Horizontal (`distribute_h`) and Vertical (`distribute_v`) distribution alignments require at least **3 selected objects**.
  - Distributes items evenly by computing identical distance gaps based on the outermost boundaries.
- **Group Component Selection Outline**:
  - Selected group components (`.bychoi-group`) display a **green outline (`#10b981`)** and green handles/resizers, differentiating them from the standard blue (`#6366f1`) single component selection border.
- **Group Component Property Hiding**:
  - For single selection of a grouped component (`.bychoi-group`), the OBJECT PROPERTIES floating card must hide all property editors and only show the group actions toolbar (`selection-actions-bar`) containing `[UNGROUP]`, `[ADD TO MOLECULES]`, `[BRING FRONT]`, and `[SEND BACK]`.
  - Recursive search queries inside groups during style retrieval must be bypassed to avoid false-positive sub-editor display.
- **Library Component Renderer & Dead Code Removal SSOT**:
  - `renderV4Shapes` 및 `renderAtomicLibrary`는 [assets/vctrl_component_library.js](file:///c:/Users/sisun/ai_work/assets/vctrl_component_library.js)가 단일 책임으로 전담합니다.
  - 사이드바 라이브러리 렌더링 시 과거 레거시 탭(`pane-atoms`, `pane-icons`)을 조작하는 사장된 코드는 완전히 정리되었으므로, 불필요한 레거시 탭 조작 코드를 임의로 복구하거나 추가해서는 안 됩니다.
  - `viewer.html`에서 [assets/vctrl_component_library.js](file:///c:/Users/sisun/ai_work/assets/vctrl_component_library.js)는 [assets/vctrl_inspector.js](file:///c:/Users/sisun/ai_work/assets/vctrl_inspector.js)보다 앞서 로드되어 DOM 바인딩 의존성을 완벽히 충족해야 합니다.
- **Inspector Atoms 동기화 모듈화 (`window.InspectorAtoms`)**:
  - 체크박스/라디오, 텍스트박스/텍스트에어리어, 서치바, 데이트피커 등 아톰 컴포넌트의 인스펙터 속성 양방향 동기화 로직은 [assets/inspector/inspector_atoms.js](file:///c:/Users/sisun/ai_work/assets/inspector/inspector_atoms.js) (`window.InspectorAtoms`)에서 배타적으로 모듈화되어 관리됩니다.
  - [assets/vctrl_inspector.js](file:///c:/Users/sisun/ai_work/assets/vctrl_inspector.js) 내부에 거대한 인라인 속성 제어 코드를 중복 누적하지 말고 `InspectorAtoms` 모듈의 도메인 메서드(`syncCheckboxRadio`, `syncTextboxTextarea`, `syncSearchBar`, `syncDatePicker`)에 위임하여 책임을 분리해야 합니다.
- **클릭 이벤트 리스너 중복 바인딩 금지 (전역 이벤트 위임 SSOT)**:
  - 테이블 셀 정렬 및 도형 텍스트 정렬 버튼 등 컴포넌트 내부 액션 요소들에 개별 인라인 클릭 리스너를 중복 바인딩하지 마세요. 전역 이벤트 위임(Event Delegation)을 통해 단일 리스너로만 처리하여 이벤트 누수와 다중 발화를 원천 차단해야 합니다.
- **Library English Name Unification & Dual-Language Search**:
  - All Atom, Icon, and Shape library cards displayed in the right sidebar must use English names.
  - To support Korean queries, each card must include a `data-ko` attribute containing Korean synonyms, and dynamic shape definitions must include a `koName` property. The search filtering logic must query both English titles and Korean metadata.
- **템플릿 리터럴 내 문자열 이스케이프 및 결합 표준 (Template Literal Collision Prevention)**:
  - `vctrl_iframe_script.js`와 같이 파일 전체가 큰 백틱(`` ` ``) 템플릿 문자열로 감싸진 채 부모 측 브라우저에서 동적으로 평가(eval)되는 파일의 경우, 내부 코드에서 또다시 백틱(`` ` ``)이나 변수 보간(`${}`) 구문을 사용하면 문법 충돌(SyntaxError)이 일어나 작동이 중단됩니다. 이를 방지하기 위해 내부 문자열 표현은 반드시 표준적인 따옴표(싱글/더블)와 덧셈 연산자(`"Sub Item " + (i + 1)`)를 활용해 문자열을 결합해야 합니다.
- **신규 아톰 추가 시 옵션 프로퍼티 플로팅 카드 통합 규칙 (Floating Card Registry Unification)**:
  - 신규 아톰의 설정 패널을 디자인할 때는 우측 사이드바가 아닌 옵션 프로퍼티 플로팅 카드(`Object Properties Floating Card`)에 노출되도록 `vctrl_inspector.js` 내의 `DOM` 매핑 등록, `restorePropertiesSections` 복원 대상 등록, `updateProperties`의 보이기/숨기기 처리 및 선택 해제(Deselect) 시 숨김 처리를 빠짐없이 세트로 적용하여 사이드바에 옵션 패널이 잔존하는 버그를 원천 차단해야 합니다.

## 🖼️ Canvas Background Setting Modal & Presets UI
- **사이드바 원터치 트리거 및 모달 구조**:
  - 우측 사이드바 `LIBRARY` 최상단에 알약형 `[배경 설정]` 버튼이 배치되어 클릭 시 `#canvas-bg-modal` 팝업을 호출합니다.
  - 모달 내에는 현재 배경 상태 배지(`canvas-bg-modal-status-badge`), 미리보기 창(`canvas-bg-preview-img`), 저채도 프리셋 목록(`canvas-bg-presets-container`), 투명도 조절 슬라이더(`canvas-bg-opacity-slider`), 파일 업로드 및 [배경 제거] 버튼이 구성되어 있습니다.
- **저채도 모노크롬 프리셋 2종**:
  1. `이커머스 FRONT UI 개선` (`assets/illustrations/ecommerce_ui_bg.jpg`): 상품/장바구니 와이어프레임 & 그리드 모티프
  2. `백엔드 / ADMIN 시스템 고도화` (`assets/illustrations/admin_backend_bg.jpg`): 어드민 대시보드 & 서버 API 아키텍처 모티프
- **클라이언트 브라우저 Canvas 이미지 최적화**:
  - 사용자 커스텀 이미지 업로드 시 브라우저 Canvas를 활용하여 해상도를 최대 1920px로 리사이징하고 JPEG 85% 품질(~200KB)로 자동 압축한 뒤 base64 데이터로 주입합니다.
- **최하단 무간섭 레이어 강제 규격 (`#canvas_bg_layer`)**:
  - 배경 이미지는 iframe 내부 캔버스 루트 `#canvas` 최상단 자식으로 삽입되며, **`pointer-events: none !important; user-select: none; overflow: hidden;`** 속성을 필수 적용하여 캔버스 상의 모든 오브젝트 선택 및 조작에 일절 간섭하지 않아야 합니다.

## 🎨 Illustration Library Component & Grid Standards
- **단일 진실 공급원(SSOT) 규칙 문서**:
  - 일러스트 제작 7대 불변 원칙, 유형별 기본 규격(3D/2D 240x240, 여정 200x200, 아토믹 240/320x240), 메타데이터 등록 규격은 **[docs/rules_illustration_library.md](file:///c:/Users/sisun/ai_work/docs/rules_illustration_library.md)**에서 통합 관리합니다.
- **2열 대칭 반응형 그리드 & 그룹 디바이더 (`#illustration-library-container`)**:
  - 우측 사이드바 `LIBRARY` 내 `ILLUSTRATION` 카테고리는 2열 대칭 그리드로 카드를 렌더링하며, 검색어가 없을 때는 4대 논리 그룹별 **`.illustration-group-divider`** (그룹 타이틀 + 배지 카운트, `grid-column: span 2`)를 렌더링하여 스타일별 영역을 구분합니다.
  - **표시 명칭 표준화**: 2열 카드(~130px) 가로폭에서 말줄임이 발생하지 않도록 카드 라벨은 `[태그] 핵심어` (예: `[3D] 상품관리`, `[여정 01] 입장`, `[아토믹 01] Atoms`)로 간결화하고, 상세 설명은 마우스 호버 `title` 툴팁으로 제공합니다.
- **4대 스타일 그룹 분류 및 정렬 순서 (총 25종)**:
  1. **🏢 Group 1: 3D Admin 시스템 (7종)**: 상품관리(PIM) ➔ 전시관리(CMS) ➔ 주문결제(Order) ➔ 클레임관리(Claim) ➔ 물류배송(Logistics) ➔ 회원멤버십(Membership) ➔ 프로모션(Promotion) (`240px × 240px` 투명 PNG).
  2. **📐 Group 2: 2D Admin 시스템 (3종)**: 상품관리(PIM) ➔ 전시관리(CMS) ➔ 배송물류(Logistics) (`240px × 240px` 투명 PNG).
  3. **🛍️ Group 3: 고객 구매 여정 (8종)**: 01.입장 ➔ 02.탐색 ➔ 03.선택 ➔ 04.멤버십 ➔ 05.할인혜택 ➔ 06.주문결제 ➔ 07.배송수령 ➔ 08.반품교환 (`200px × 200px` 투명 PNG).
  4. **🧬 Group 4: 아토믹 디자인 시스템 (7종)**: 01.Atoms ➔ 02.Molecules ➔ 03.Organisms ➔ 04.Layout ➔ 05.Pages (높이 `240px` 통일) 및 아토믹 구조도 ➔ 스토리북 허브 (`320px × 240px` 투명 PNG).
- **국영문 하이브리드 검색 필터링**:
  - `item.name`, `item.title`, `item.koName`(국문 동의어 키워드)을 모두 스캔하여 한글/영문 검색어 입력 시 즉각 필터링됩니다 (검색 시 디바이더는 자동 숨김).
- **표준 3계층 컴포넌트 구조**:
  - 클릭 삽입 시 캔버스 정중앙에 `.bychoi-component` ➔ `.v4-illustration-container` ➔ `<img style="object-fit: contain; pointer-events: none; user-select: none;">` 표준 3계층 구조로 주입되어 드래그, Nudge 이동, 크기 조절 점, 삭제, Undo를 100% 보장합니다.
- **라이브러리 접기/펼치기 아코디언 및 상태 영속화 (`V4SidebarAccordion`)**:
  - `ICON LIBRARY`, `ILLUSTRATION`, `COMPONENTS` 3대 패널 헤더는 클릭 가능한 아코디언(`.collapsible-header`)으로 동작하며, 클릭 시 우측의 Chevron 화살표가 180도 회전(`transform: rotate(-90deg)`)하며 바디 영역을 숨기거나 노출합니다.
  - **기본값은 '모두 접은 상태 (Collapsed)'**: 화면 초기 로딩 시 3개 섹션 모두 기본 접힌 상태(`is-collapsed`)로 시작하여 사이드바 공간을 깔끔하게 유지하며, 사용자가 필요한 섹션만 펼쳐서 사용합니다.
  - **상태 영속화 (`localStorage`)**: 접힘 상태(`vctrl_sidebar_accordion_state_v2`)를 브라우저에 저장하여 새로고침(F5) 후에도 사용자 선호 상태가 유지됩니다.
  - **검색 시 자동 펼침 및 복원**: 상단 검색창에 검색어 입력 시 매칭 결과가 있는 섹션은 자동으로 펼쳐서 즉각 노출하고, 검색어를 지우면 사용자가 설정해둔 원래 접힘 상태로 자동 복구됩니다.
  - **실시간 에셋 수량 뱃지**: 헤더 타이틀 우측에 `.section-count-badge` (아이콘 `36`, 일러스트 `25`, 컴포넌트 `N`)를 실시간 카운팅하여 노출합니다.
  - **일러스트 4대 서브 그룹 아코디언**: 일러스트 내부 스타일 디바이더(`.illustration-group-divider`) 클릭 시 해당 스타일 그룹의 카드만 개별 접기/펼치기를 지원합니다.

## 📱 Responsive Frame UI Components, Styling & Typography
- **PC & Mobile Frame Specs**:
  - **PC Frame**: 너비 **`1160px`** (외부 프레임 `.pc-browser-frame` `1172px`, 내부 캔버스 `.pc-content-inner` `1160px`, 스크롤바 `12px`), 브라우저 헤더(`.pc-browser-header`) + 3단 도트 + Mac 스타일 URL 탭. 내부 스크롤 컨테이너(`.pc-content-area`) + 캔버스(`.pc-content-inner`).
  - **Mobile Frame**: 너비 **`360px`** (외부 프레임 `.mobile-frame` `382px`, 내부 캔버스 `.mobile-content-inner` `360px`), 스마트폰 탑바(`.mobile-top-bar`) + 노치/상태바. 내부 스크롤 컨테이너(`.mobile-content-area`) + 캔버스(`.mobile-content-inner`).
- **Frame Label Bar Standards (`.frame-label-bar`)**:
  - 배경: `#141720` 솔리드 다크 테마 (절대 `backdrop-filter: blur` 금지).
  - 보더: `1.6px solid rgba(255, 255, 255, 0.12)`.
  - 높이: `32px`, 패딩 `0 12px`, 둥글기 `8px`.
  - **Z-Index**: **Tier 7 (`350,000 !important;`)** - 캔버스 내 일반 컨텐츠, 드롭다운, 스티키 HUD, 디스크립션 핀보다 위에 떠서 프레임 메타정보를 상시 표시하며 최상위 전역 모달(Tier 8)에 가려지지 않음.
  - 화면명 입력창(`.frame-title-input`): `font-size: 11px; font-weight: 600; color: #f8fafc; padding: 1px 5px; width: 170px;`.
  - 높이 제어창(`.frame-label-input`): `width: 50px; height: 20px; background: #0f131a; border: 1.2px solid rgba(0, 229, 255, 0.35); color: #38bdf8; font-weight: 600; font-size: 10.5px; font-family: 'Inter', monospace; text-align: center;`.
  - 폰트 안티앨리어싱: `-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; text-rendering: optimizeLegibility;`.
- **Dual File Sync Rule**:
  - `assets/responsive_frame.js`와 `assets/responsive_frame.css`를 항상 100% 동일하게 유지해야 한다.

## 🔤 Typography & Subpixel Sharpness Standards (텍스트 100% 선명도 유지 대원칙)
- **1:1 픽셀 스케일 스냅 (`if (s >= 0.96) s = 1;`)**: 뷰포트 센터링 및 리사이즈 시 화면 스케일 `s`가 0.96 이상일 때는 소수점 축소로 인한 폰트 다운샘플링 왜곡(Blurring)을 원천 차단하기 위해 **정확히 `1.0 (100%)` 1:1 픽셀로 강제 스냅**한다.
- **물리 픽셀 렌더링 및 DPR 스냅 (`Math.round(val * dpr) / dpr`)**: 캔버스 `stage`의 `translate(x, y)` 연산 시 `window.devicePixelRatio`를 고려하여 `Math.round(val * dpr) / dpr`로 물리 디스플레이 픽셀 그리드에 1:1로 안착시키며, 100% 해상도에서는 불필요한 `scale(1)` 없이 순수 2D 이동만 적용한다.
- **글로벌 폰트 안티앨리어싱 및 서브픽셀 무결성 보장**: 모든 텍스트 컴포넌트, 테이블 셀, 입력 폼, iframe 내부 스타일에는 DirectWrite ClearType RGB 서브픽셀 렌더링을 위해 `-webkit-font-smoothing: subpixel-antialiased !important;`, `text-rendering: geometricPrecision !important;`, `font-synthesis: none;`을 필수로 적용 및 유지한다.
- **블러 필터 지양**: `backdrop-filter: blur(...)`처럼 캔버스 줌/스케일 환경에서 폰트 서브픽셀 래스터화를 뭉개는 속성은 텍스트 영역에 사용을 금지한다.

## 📌 Scroll Pin Inspector UI & Dynamic Effect Controls (#selection-scroll-pin-bar)
- **3+2 Row Layout Hierarchy**:
  - 사이드바(너비 270px 이하) 내에서 5개 버튼이 한 줄에 배치될 경우 한글 텍스트가 `플...`, `스...`처럼 단일 글자로 잘리는 문제를 방지하기 위해 **3+2 2단 그리드 구조**를 엄격 준수한다.
  - **1행 (3버튼)**: `[일반]` (Scroll), `[상단]` (Top), `[하단]` (Bottom) - 2글자 컴팩트 버튼으로 균등 분할.
  - **2행 (2버튼)**: `[플로팅]` (Floating), `[스티키]` (Sticky) - 3글자 버튼으로 ~110px의 여유로운 폭 확보.
- **Dynamic Effect Selection Bar (`#scroll-pin-effect-bar`)**:
  - `[상단]` 또는 `[하단]` 고정 모드 활성화 시 표시되는 드롭다운 컨트롤.
  - 선택 옵션 3종:
    1. `상시 고정 (기본)` (`always`): 스크롤 방향과 무관하게 항상 뷰포트에 밀착 노출.
    2. `스크롤 내릴 때 숨김` (`hide-down`): 스크롤 다운 시 상단 헤더가 위로 부드럽게 숨겨지고, 스크롤 업 시 즉각 다시 슬라이드 다운되어 노출.
    3. `스크롤 올릴 때 숨김` (`hide-up`): 스크롤 업 시 요소가 화면 밖으로 숨겨지고 스크롤 다운 시 다시 노출.
  - 다크 테마 기반 `#0b0e14` 배경, `rgba(0, 229, 255, 0.4)` 포커스 링, 실시간 변경 시 `BYCHOI_SET_SCROLL_EFFECT`를 iframe으로 즉시 발행.
- **Dynamic Offset Controls (`#scroll-pin-offset-bar`)**:
  - `[플로팅]` 선택 시: 현재 요소의 뷰포트 상대 $Y$ 좌표를 자동 캡처하여 표시하며, 수동 조절 가능 (`#scroll-pin-offset-input`).
  - `[스티키]` 선택 시: 헤더 아래 임계 여백 오프셋(`px`)을 직접 입력 가능.
- **Pin Marker Dynamic Inspector Mode**:
  - 선택 대상이 디스크립션 핀(번호 마커 `.pin-marker`)인 경우, `#selection-scroll-pin-bar`는 핀 전용 2단 토글(`[ 본문 배치 (일반) ]` vs `[ 화면 핀 고정 📌 ]`)로 다형성 전환되어 뷰포트 고정 핀(`data-scroll-fixed="viewport"`)을 원터치 설정/해제 가능.

## 📌 Description Pin Dedicated Overlay (.v4-pin-layer) & Marker Visual Standards
- **Dedicated Pin Overlay Container (`.v4-pin-layer`)**:
  - 반응형 스크린(`isResponsiveDocument`)의 `.pc-content-inner` 및 `.mobile-content-inner` 최상단에 자동으로 배치되는 전용 오버레이 컨테이너.
  ```css
  .v4-pin-layer {
      position: absolute !important;
      top: 0 !important;
      left: 0 !important;
      width: 100% !important;
      height: 100% !important;
      pointer-events: none !important;
      z-index: 250000 !important;
      overflow: visible !important;
  }
  ```
  - **Stacking Context 면역성**: 어드민 테이블, 카드, 모달 래퍼 등의 CSS 격리 컨텍스트(`isolation: isolate; contain: paint; transform: translateZ(0);`)와 상관없이 모든 핀이 항상 캔버스 최상위에 칼같이 선명하게 노출됩니다.
- **Pin Marker Atoms (`.pin-marker`)**:
  - 오버레이 내부 자식으로 존재하되, 사용자 클릭/드래그를 수신할 수 있도록 **`pointer-events: auto !important;`**를 필수로 가집니다.
  - 일반 본문 추종 핀: `z-index: 200000`.
  - 뷰포트 고정 및 호스트 추종 핀(`data-scroll-fixed="viewport"`, `data-fixed-host`): `z-index: 200050`.
  - 마커 원형 배지(`pin-number-badge`): 22px 원형, `#0ea5e9` 블루 또는 `#f59e0b` 앰버 엠블럼, 흰색 볼드 넘버링, 미세 그림자(`box-shadow: 0 2px 6px rgba(0,0,0,0.3)`).
- **DOM 생성 및 자가 치유 (Self-Healing)**:
  - 핀 생성 함수(`vctrl_responsive_pins.js`의 `createResponsivePinMarker`) 실행 시 `ensurePinLayer(container)`가 자동 실행되어 오버레이 부재 시 즉시 생성합니다.
  - 컨테이너 내부에 직접 주입되어 있던 기존 레거시 핀이 발견되면 즉시 `.v4-pin-layer`의 자식 노드로 자동 이전(`layer.appendChild(p)`)되어 레거시 화면에서도 핀 가려짐이 100% 자동 치유됩니다.
- **클립보드 붙여넣기 침범 차단 (`trailingRef`)**:
  - `vctrl_clipboard_objects.js`의 붙여넣기 파이프라인에서 신규 오브젝트가 `.v4-pin-layer` 뒤로 주입되어 핀 레이어가 덮이지 않도록 `trailingRef` 판별 시 `.v4-pin-layer`를 감지하여 반드시 핀 레이어 직전(Before) 형제 위치로 삽입합니다.

## 🏷️ Dashboard (`index.html`) & Viewer Shell (`viewer.html`) Visual Hierarchy Standards
- **8-Category Semantic Classification SSOT (`window.PROJECT_CATEGORIES` in `assets/app.js`)**:
  - 프로젝트 분류(`front_ui`, `admin`, `front_admin`, `project`, `roadmap`, `executive`, `policy`, `etc`)와 듀얼톤 SVG 아이콘(`svgIcon`), 액센트 컬러(`color`, `bgLight`, `borderColor`), 자동 추론 함수(`inferCategoryFromProject`, `resolveProjectCategory`)는 `assets/app.js`에서 단일 진실 공급원(SSOT)으로 관리한다.
- **Dashboard White Card & Row Top-Alignment Rules (`assets/dashboard.css`, `assets/dashboard.js`)**:
  - 카드 본체(`.project-card-clean`)는 `#ffffff` 화이트 서피스 + 상단 파스텔 카테고리 헤더 배너(`.card-category-header`) + `#0f172a` 딥 슬레이트 타이틀로 구성하여 다크 캔버스(`#0a0c10`) 위에서 선명한 시각적 계층을 형성한다.
  - **Top-Alignment Guard**: `.card-info-clean`은 반드시 `justify-content: flex-start`를 사용하고 `.card-meta-clean`의 `margin-top: auto`를 배제하여, 동일 행(Row) 내 이웃 카드의 높이 차이와 무관하게 모든 카드의 제목·화면 구성 요약·하단 메타 칩이 상단 기준으로 일직선 정렬되도록 유지한다.
  - **Single-Line 4 Meta Chips**: `.card-meta-clean`은 `flex-wrap: nowrap; gap: 4px;`를 유지하고 동일 연도 기간은 `YYYY.MM.DD ~ MM.DD`(`formatCompactPeriod`)로 축약하여 `[담당자]`, `[기간]`, `[Figma]`, `[Notion]` 4개 칩이 항상 1줄에 수납되도록 보장한다.
- **Viewer Shell Modular Renewal Blocks (`assets/viewer.css`, `assets/vctrl_screen_manager.js`)**:
  - `assets/viewer.css` 하단의 `[VIEWER-RENEWAL-1]`(헤더 카테고리 배지 및 캡슐 칩), `[VIEWER-RENEWAL-2]`(좌측 접힘 사이드바 `.chip-pad-num` `01`~`99` 2자리 숫자 칩 + 3px 액센트 바), `[VIEWER-RENEWAL-3]`(우측 라이브러리 섹션 타이틀 및 컴포넌트 타일 입체화), `[VIEWER-RENEWAL-4]`(우측 상단 보조 버튼 vs `변경사항 저장` 메인 CTA 분리) 블록은 상호 독립된 모듈 구조를 유지하여 개별 튜닝 및 롤백이 즉시 가능하도록 관리한다.

## Shape Corner Direction, Empty Text Cleanup, Textbox Placeholder & Group Adorner Guards
- **Rect SHAPE 방향별 모서리 둥글기 (`data-corner-dir`, `inspector_shapes.js`)**:
  - `Rect` 도형은 전체(`all`), 상단(`top`), 하단(`bottom`), 좌측(`left`), 우측(`right`) 5종 모서리 방향(`data-corner-dir`)과 반경(`border-radius`) 조합을 `window.InspectorShapes.buildCornerRadiusStyle(radius, dir)` 단일 헬퍼로 계산하여 인스펙터와 캔버스 양쪽에 일관되게 동기화한다.
- **빈 도형 텍스트(`Text SHAPE`) 자동 정리 및 Quill 서식 유지 (`inspector_quill.js`, `vctrl_object_shape.js`, `vctrl_common.js`)**:
  - Quill 에디터에서 전체 삭제 시에도 기존 폰트 크기·색상·굵기(`Sticky Format`)와 에디터 포커스를 그대로 보존하되, 포커스 해제·선택 변경·저장(`ScreenSanitizer.cleanDOM` 및 `BYCHOI_CLEANUP_EMPTY_TEXT_SHAPES`) 시 텍스트가 완전히 비어 있는 순수 도형 텍스트(`.v4-text-shape` / `.v4-text-box`)는 유령 박스로 남지 않도록 자동 제거한다. (단, 오브젝트 단순 클릭 선택 시에는 자동 `quill.focus()`를 호출하지 않아 방향키 이동 단축키가 정상 동작하도록 보장한다.)
- **Textbox / Textarea 빈 Placeholder(`""`) 보존 및 고아 `<br>` 자가 치유 (`vctrl_design_system.js`, `vctrl_iframe_style_extractor.js`, `vctrl_ui_atoms_inputs.js`)**:
  - `data-placeholder=""`(빈 문자열)일 때 falsy 폴백(`|| "Placeholder"`)으로 덮어쓰지 않고 `getAttribute('data-placeholder') !== null` 명시적 검사로 빈 값을 보존한다.
  - `contenteditable` 입력창 내부의 고아 `<br>`·개행·제로폭 공백을 `_isTextInputDomEmpty`로 판별 및 자동 정제하고, `input._v4UpdateTextInputUI()`를 통해 인스펙터에서 Placeholder 재입력 시 즉시 화면에 재노출되도록 보장한다.
- **SelectionAdorner 그룹 드래그 실시간 추종 및 자식 반경 오염 차단 (`vctrl_iframe_adorner.js`, `vctrl_iframe_drag.js`)**:
  - 마우스 드래그 이동 중 매 프레임 `window.updateHandles(window.activeEl)`를 호출하여 아도너 오버레이 잔상을 차단하고, `.bychoi-group` 선택 시 내부 손자 뱃지/원형의 `border-radius`(예: `999px`)가 그룹 직사각형 외곽선으로 전염되지 않도록 `!isGroup` 가드로 격리한다.

## ☑️ Check Box & Radio Button 다중 옵션 표준 규격 (Multi-Option Choice Atom Protocol)
- **데이터 모델 및 역호환성 SSOT (`.v4-checkbox-container`, `.v4-radio-container`)**:
  - 기존 단일 항목(`count = 1`) 스크린의 100% 무오염 역호환을 보장하며, 다중 옵션 설정 시 `data-item-count`(`1~20`), `data-item-gap="10"`(항목 간 고정 가로 간격 `10px`), `data-items`(`[{"text":"항목 1","checked":true}, ...]`) 속성과 직계 자식 `.v4-choice-item[data-index][data-checked]` 구조로 영속화된다.
  - 다중 항목(`count >= 2`)일 때는 구형 템플릿 내장 스타일(`.v4-checkbox-container[data-checked="false"] svg { display: none !important; }`)과의 간섭을 차단하기 위해 루트 컨테이너는 `data-checked="true"`를 유지하고 각 `.v4-choice-item[data-checked="false"]` 단위로 체크마크(`svg`) 및 라디오 도트(`.v4-radio-dot`) 노출을 제어한다.
- **인스펙터 제어 및 양방향 동기화 (`#checkbox-radio-inspector-section`, `inspector_atoms_inputs.js`, `vctrl_ui_atoms.js`)**:
  - `항목 수량 (Option Count)` 스테퍼(`1~20개`, 가로 간격 `10px`)를 통해 수량을 변경하면 즉시 스크린에 N개 항목이 가로 배열 생성되며, 체크박스는 항목별 독립 활성/비활성 토글 및 `[전체선택]`/`[전체해제]`, 라디오버튼은 단일 활성 선택(활성 항목 재클릭 또는 `[전체해제]`로 전체 미선택 상태 포함)과 항목별 라벨 편집·개별 삭제(`×`)를 지원한다.
  - 캔버스 인라인 텍스트 수정(`BYCHOI_CHOICE_ITEMS_SYNC`)과 인스펙터 입력(`BYCHOI_UPDATE_CHOICE_ITEMS`) 모두 `resizeAtomToFitText`(`vctrl_text_measurer.js`)를 통해 전체 가로 폭을 실시간 자동 피팅한다.
