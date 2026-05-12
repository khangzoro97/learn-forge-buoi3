# learn-forge-buoi3

Ứng dụng Forge cho Jira với module `jira:projectPage`, hiển thị danh sách issues của project hiện tại bằng UI Kit.

## Chức năng

- Tab **Project Issues** trong project navigation của Jira.
- Tải issues của project qua resolver `getProjectIssues` (Jira REST API, scope `read:jira-work`).
- Bảng `DynamicTable` với 5 cột: **Key** (sortable), **Summary**, **Status** (`Lozenge`), **Priority** (`Badge`), **Assignee**.
- Phân trang tự động với `rowsPerPage={10}`.
- Ba nút lọc **All** / **Open** / **Bugs** trên dữ liệu đã tải, không gọi API lại.
- Nút filter đang chọn dùng `appearance="primary"` và chữ **bold**.

## Cấu trúc

| File | Mô tả |
| --- | --- |
| `manifest.yml` | Khai báo `jira:projectPage`, resolver và quyền `read:jira-work` |
| `src/index.js` | Resolver lấy issues theo `context.extension.project.key` |
| `src/frontend/project-page.jsx` | UI bảng issues, filter client-side, pagination |

## Yêu cầu

- Node.js 18+
- [Forge CLI](https://developer.atlassian.com/platform/forge/getting-started/)
- Jira Cloud site để cài và thử app

## Cài đặt và chạy

```bash
npm install
forge login
forge register
forge deploy
forge install
```

Khi `forge install`, chọn site Jira cần cài app.

## Kiểm tra

1. Mở một project trên Jira.
2. Chọn tab **Project Issues** trong project navigation.
3. Xác nhận bảng có đủ 5 cột và phân trang 10 dòng mỗi trang.
4. Bấm **Open** và **Bugs** để lọc; **All** để xem lại toàn bộ.
5. Bấm header **Key** để sắp xếp theo issue key.

## Lọc client-side

- **All**: mọi issue đã tải về.
- **Open**: issue chưa thuộc status category `done`.
- **Bugs**: issue có `issuetype` là `Bug`.

## Lệnh hữu ích

```bash
npm run lint
forge lint
forge deploy
forge install --upgrade
```
