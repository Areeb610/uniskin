# @uniskin/react

React 19 components that take MUI-style props and render Uniskin `ui-*`
classes, so an app can move off MUI one component at a time. Not published yet.

Needs Tailwind CSS 4.3.3 or later and React 19. Every `@import` must come before
`@plugin`:

```css
@import "tailwindcss";
@import "@uniskin/react/mui-theme.css"; /* only alongside a MUI theme */
@plugin "uniskin" { darkMode: false; }
@source "../node_modules/@uniskin/react/dist";
```

```tsx
import { Button } from "@uniskin/react"; // was: "@mui/material/Button"
```

**Included:** Button, IconButton, Card parts, Divider, Alert, Chip,
CircularProgress, LinearProgress, Skeleton, TextField, Checkbox, Radio, Switch,
FormControlLabel, Dialog parts, Drawer, Tabs, Tab and table parts.

**Differences from MUI:**

- No `sx` or `theme`; use `className`.
- `color="info"` looks like `primary`.
- `TextField select` takes `<option>` children, not `MenuItem`.
- `TextField` takes `startAdornment`/`endAdornment`, not `InputProps`.
- `TableCell` needs `header` to render a `<th>`.

**Not included:** menus, tooltips, autocomplete, date pickers, data grids,
snackbars, `Box`, `Grid`, `Typography`. Keep MUI or plain elements for these.
