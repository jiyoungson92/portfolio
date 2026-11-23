# Decisions

## 보류된 결정 (Deferred decisions)

| Decision | Review when | Until then |
| --- | --- | --- |
| **Tailwind 도입** (adopting Tailwind) | After the first loop (Step 2–7) is done | Keep tokens as CSS variables so they can be connected to Tailwind later. |
| **최종 스타일** (final style) | After the first loop (Step 2–7) is done | All primitive values are temporary. Replace them with the final style values then. |
| **Dark 전환 방식** (how dark mode is switched) | dark 값을 디자인할 때 결정 (when dark values are designed). 후보: OS 설정 기본 + 토글로 덮어쓰기 (candidate: follow the OS setting by default, with a toggle to override) | Dark is applied only with `[data-theme="dark"]`. Dark values are a copy of light. |
