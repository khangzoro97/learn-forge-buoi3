# learn-forge-buoi3

Ứng dụng Forge cho Jira gồm issue panel xem chi tiết issue và issue action thêm quick note.

## Chức năng

### Issue panel `Issue Details`

- Gọi resolver `getIssueDetails` với `GET /rest/api/3/issue/{key}?fields=summary,status,priority,assignee,comment,created`.
- UI xử lý loading, error, no data và success.
- Nút **Refresh** fetch lại dữ liệu mà không reload trang.

### Issue action `Add Quick Note`

- Form gồm `TextArea` (note bắt buộc, tối đa 500 ký tự) và `DatePicker` (reminder date, tùy chọn).
- Validation note rỗng hiển thị `ErrorMessage`.
- Bộ đếm ký tự `123/500` cập nhật real-time khi gõ qua `onChange` của `useForm` (`@forge/react`).
- Submit gọi resolver `saveQuickNote`, lưu KVS với key `note:{accountId}:{issueKey}`.
- Sau khi lưu thành công: `SectionMessage` và nút **Thêm note mới** để reset form.

## Cấu trúc

| File | Mô tả |
| --- | --- |
| `manifest.yml` | `jira:issuePanel`, `jira:issueAction`, scopes `read:jira-work` và `storage:app` |
| `src/index.js` | Resolver đọc issue và lưu quick note vào KVS |
| `src/frontend/index.jsx` | UI issue panel |
| `src/frontend/quick-note-action.jsx` | UI form quick note |

## Yêu cầu

- Node.js LTS (khuyến nghị Node 22)
- [Forge CLI](https://developer.atlassian.com/platform/forge/getting-started/)

## Cài đặt và chạy

```bash
npm install
forge login
forge register
forge deploy
forge install
```

Nếu manifest có scope mới, chạy `forge install --upgrade`.

- Mở issue trên Jira (new issue view), bật panel **Issue Details** hoặc chọn **Add Quick Note** trong menu •••.

## Ghi chú

- `accountId` và `issue.key` lấy từ `useProductContext()`.
- Resolver `saveQuickNote` dùng `context.accountId` để tạo key KVS.
- Mỗi cặp user + issue chỉ giữ một bản ghi quick note mới nhất theo key trên.
