# learn-forge-buoi3

Ứng dụng Forge riêng cho Jira với module `jira:issuePanel`, dùng UI Kit (`@forge/react`) để hiển thị bảng thông tin debug từ product context.

## Chức năng

- Thêm issue panel **Debug Info** trên issue view (new issue view).
- Gọi `useProductContext()` để đọc context của người dùng và issue hiện tại.
- Khi context chưa load: hiển thị `Spinner`.
- Khi context đã load: hiển thị bảng gồm `accountId`, `cloudId`, `locale`, `timezone`, `issue.key`, `project.key`.

## Cấu trúc

| File | Mô tả |
| --- | --- |
| `manifest.yml` | Khai báo module `jira:issuePanel` và resource frontend |
| `src/frontend/index.jsx` | UI issue panel, `useProductContext`, bảng debug |
| `src/index.js` | Resolver backend (bắt buộc theo manifest) |

## Yêu cầu

- [Node.js](https://nodejs.org/) LTS
- [Forge CLI](https://developer.atlassian.com/platform/forge/getting-started/)

## Cài đặt và chạy

```bash
npm install
forge login
forge register
forge deploy
forge install
```

Sau khi cài, mở một issue trên Jira (new issue view), bấm biểu tượng panel **Debug Info** để xem bảng debug.

## Ghi chú

- `useProductContext()` trả về `undefined` trong lúc load; UI chỉ render bảng khi đã có context.
- `issue.key` và `project.key` lấy từ `context.extension` theo [extension data của issue panel](https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-issue-panel/).
