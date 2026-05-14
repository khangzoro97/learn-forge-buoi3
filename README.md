# learn-forge-buoi3

Ứng dụng Forge cho Jira với module `jira:projectPage` **Project Health Dashboard**: tổng quan sức khỏe project, bảng issue, issue “cũ”, và biểu đồ bug theo priority.

## Chức năng

- Trang project **Project Health Dashboard** trong project navigation của Jira.
- Resolver `getProjectHealthDashboard` gọi Jira REST API **enhanced search** `POST /rest/api/3/search/jql` và đếm `POST /rest/api/3/search/approximate-count` (endpoint `POST /rest/api/3/search` cũ đã bị gỡ, trả 410).
- **Tabs**: Overview | Issues Table | Stale Issues | Bugs Chart.
- **Overview**: 4 ô thống kê (Total / In Progress / Done / Bugs) + `DonutChart` phân bố theo status category (To Do / In Progress / Done, và “Other” nếu cần).
- **Issues Table**: `DynamicTable` — 10 issue cập nhật gần nhất, cột Key sortable, `rowsPerPage={10}`, mặc định sort theo Key DESC.
- **Stale Issues**: issue có `updated < -7d`; nếu không có — `EmptyState` trong nền xanh (success); nếu có — bảng với phân trang 10/trang, sort Key ASC.
- **Bugs Chart**: `BarChart` số bug theo priority **Highest / High / Medium / Low** (Lowest gộp vào Low).
- Nút **Refresh** tải lại toàn bộ dữ liệu (không reload trang Jira).
- **Bốn trạng thái UI**: loading (`Spinner`), error (`SectionMessage` + Refresh), empty (project không có issue — `EmptyState` + Refresh), success (dashboard đầy đủ).

## Cấu trúc

| File | Mô tả |
| --- | --- |
| `manifest.yml` | `jira:projectPage` → resource `project-health-ui` |
| `src/index.js` | Resolver `getProjectHealthDashboard` |
| `src/frontend/project-page.jsx` | UI dashboard, tabs, charts, bảng |

## Yêu cầu

- Node.js 18+ (khuyến nghị 22)
- [Forge CLI](https://developer.atlassian.com/platform/forge/getting-started/)
- Jira Cloud site

## Cài đặt và chạy

```bash
npm install
forge login
forge register
forge deploy
forge install
```

Sau khi cài, mở project → chọn **Project Health Dashboard** trong sidebar project.

## Lệnh hữu ích

```bash
npm run lint
forge lint
forge deploy
forge install --upgrade
```
