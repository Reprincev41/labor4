import { Outlet, Link as RouterLink, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  AppBar, Toolbar, Typography, Drawer, List, ListItem, ListItemButton,
  ListItemIcon, ListItemText, Box, Button, CssBaseline, Divider,
  Badge, Tooltip,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import SecurityIcon from "@mui/icons-material/Security";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";
import ShieldIcon from "@mui/icons-material/Shield";
import api from "./api";

const DRAWER = 240;

const navItems = [
  { label: "Панель управления", to: "/dashboard", icon: <DashboardIcon /> },
  { label: "Инциденты",          to: "/incidents",  icon: <SecurityIcon />, badge: true },
  { label: "Профиль",            to: "/profile",    icon: <PersonIcon /> },
];

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [openCount, setOpenCount] = useState(0);

  useEffect(() => {
    api.get("/incidents", { params: { size: 1, status: "open" } })
       .then(r => setOpenCount(r.data.total))
       .catch(() => {});
  }, []);

  function logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    navigate("/login");
  }

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />

      <AppBar position="fixed" sx={{ zIndex: t => t.zIndex.drawer + 1,
                                     background: "linear-gradient(90deg,#1565c0,#1976d2)" }}>
        <Toolbar sx={{ gap: 1 }}>
          <ShieldIcon sx={{ mr: 1 }} />
          <Typography variant="h6" noWrap fontWeight={700} sx={{ flexGrow: 1 }}>
            Telecom Security
          </Typography>
          <Tooltip title="Выйти">
            <Button color="inherit" onClick={logout} startIcon={<LogoutIcon />}>
              Выход
            </Button>
          </Tooltip>
        </Toolbar>
      </AppBar>

      <Drawer variant="permanent" sx={{
        width: DRAWER, flexShrink: 0,
        "& .MuiDrawer-paper": { width: DRAWER, boxSizing: "border-box",
                                 borderRight: "1px solid #e0e0e0" },
      }}>
        <Toolbar />
        <Divider />
        <List sx={{ pt: 1 }}>
          {navItems.map(({ label, to, icon, badge }) => {
            const active = location.pathname.startsWith(to);
            return (
              <ListItem key={to} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  component={RouterLink} to={to}
                  selected={active}
                  sx={{
                    mx: 1, borderRadius: 2,
                    "&.Mui-selected": { bgcolor: "primary.main", color: "white",
                                        "& .MuiListItemIcon-root": { color: "white" } },
                    "&.Mui-selected:hover": { bgcolor: "primary.dark" },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    {badge && openCount > 0
                      ? <Badge badgeContent={openCount} color="error">{icon}</Badge>
                      : icon}
                  </ListItemIcon>
                  <ListItemText primary={label} primaryTypographyProps={{ fontSize: 14 }} />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3, bgcolor: "background.default",
                                   minHeight: "100vh" }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}
