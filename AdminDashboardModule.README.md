# AdminDashboardModule

A complete, reusable admin dashboard module with analytics, charts, and real-time metrics for Express.js + React applications.

## Features

- **Real-time Statistics**: User counts, KYC verification rates, total staked amounts
- **Interactive Charts**: ROI distribution, user role breakdown, growth metrics
- **Security**: RBAC-protected endpoints with permission-based access
- **Responsive Design**: Modern UI with Tailwind CSS and shadcn/ui components
- **Data Visualization**: Recharts integration for professional charts

## Quick Start

### 1. Backend Integration

```typescript
// server/routes.ts
import adminStatsRoutes from "./routes/adminStats.routes";

// Add to your Express app
app.use("/api/admin", adminLimiter, adminStatsRoutes);
```

### 2. Frontend Integration

```typescript
// client/src/App.tsx
import AdminDashboard from "./pages/AdminDashboard";

// Add protected route
<Route path="/admin" element={
  <RoleGuard requiredPermission="VIEW_ANALYTICS">
    <AdminDashboard />
  </RoleGuard>
} />
```

### 3. Navigation Setup

```typescript
// Add to admin navigation
{user?.role === 'admin' && (
  <Link to="/admin" className="nav-link">
    📊 Admin Dashboard
  </Link>
)}
```

## File Structure

```
AdminDashboardModule/
├── server/
│   ├── controllers/adminStats.controller.ts
│   ├── routes/adminStats.routes.ts
│   └── modules/AdminDashboardModule.ts
├── client/
│   └── src/pages/AdminDashboard.tsx
└── AdminDashboardModule.README.md
```

## API Endpoints

### GET /api/admin/stats

Returns comprehensive admin statistics:

```json
{
  "totalUsers": 150,
  "totalAdmins": 5,
  "verifiedUsers": 120,
  "activeUsers": 140,
  "totalStaked": 500000,
  "recentUsers": 15,
  "tierStats": [
    {
      "name": "Gold",
      "roiPercent": 65.41,
      "duration": 45,
      "minAmount": 5000,
      "maxAmount": 1000000
    }
  ],
  "roleDistribution": [
    { "role": "user", "count": 140 },
    { "role": "admin", "count": 5 }
  ],
  "recentSignups": [...],
  "summary": {
    "activePercentage": 93,
    "verifiedPercentage": 80,
    "adminPercentage": 3
  }
}
```

## Permissions Required

- `VIEW_ANALYTICS`: Access to admin dashboard
- `MANAGE_USER_ROLES`: User management features
- `MANAGE_STAKING_TIERS`: Tier management features

## Dependencies

### Backend
```json
{
  "express": "^4.18.0",
  "drizzle-orm": "^0.29.0",
  "jsonwebtoken": "^9.0.0"
}
```

### Frontend
```json
{
  "react": "^18.2.0",
  "recharts": "^2.8.0",
  "@tanstack/react-query": "^5.0.0",
  "lucide-react": "^0.263.0"
}
```

## Charts Included

1. **ROI Distribution**: Bar chart showing staking tier ROI percentages
2. **Role Distribution**: Pie chart displaying user role breakdown
3. **Platform Summary**: Key metrics with percentage indicators
4. **Recent Signups**: List of newest user registrations

## Security Features

- RBAC middleware protection
- Rate limiting on admin endpoints
- JWT token authentication
- Self-modification prevention
- Audit logging for sensitive actions

## Customization

The module is fully customizable:

- **Colors**: Modify chart colors in the component
- **Metrics**: Add/remove statistics in the controller
- **Permissions**: Adjust role requirements in RBAC config
- **Charts**: Replace Recharts with Chart.js or other libraries

## Integration Example

```typescript
// Complete integration example
import { AdminDashboardModule } from "./modules/AdminDashboardModule";

// Server setup
app.use("/api/admin", AdminDashboardModule.backend.router);

// Client setup with proper guards
<Route 
  path={AdminDashboardModule.frontend.route} 
  element={
    <RoleGuard requiredPermission={AdminDashboardModule.frontend.requiredPermission}>
      <AdminDashboard />
    </RoleGuard>
  } 
/>
```

## License

MIT License - Feel free to use in your projects!

## Support

This module was designed for the XNRT platform but is fully reusable for any Express.js + React application requiring admin analytics.