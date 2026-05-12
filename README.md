# learn-forge-buoi3

Ứng dụng Forge cho Jira với module `jira:issuePanel` hiển thị thông tin chi tiết issue qua Jira REST API.

## Chức năng

- Gọi resolver `getIssueDetails` để lấy dữ liệu từ `GET /rest/api/3/issue/{key}?fields=summary,status,priority,assignee,comment,created`.
- UI xử lý 4 trạng thái:
  - **Loading**: `Spinner` khi đang tải context hoặc issue.
  - **Error**: `SectionMessage` khi gọi API thất bại.
  - **No data**: `SectionMessage` khi không có issue key hoặc response không có dữ liệu.
  - **Success**: hiển thị summary, status (`Lozenge`), priority (`Badge`), assignee, số comments, ngày tạo.
- Nút **Refresh** fetch lại dữ liệu mà không reload trang.

## Cấu trúc

| File | Mô tả |
| --- | --- |
| `manifest.yml` | Module `jira:issuePanel`, scope `read:jira-work` |
| `src/index.js` | Resolver gọi Jira REST API |
| `src/frontend/index.jsx` | UI issue panel và xử lý trạng thái |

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

Mở một issue trên Jira (new issue view), bật panel **Issue Details** để xem dữ liệu.

## Ghi chú

- Issue key lấy từ `useProductContext().extension.issue.key`.
- Resolver dùng `api.asUser()` nên quyền đọc issue tuân theo quyền của người dùng hiện tại.
- Nút **Refresh** tăng `refreshToken` để gọi lại resolver mà không reload trang Jira.
