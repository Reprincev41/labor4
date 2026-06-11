import { useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import {
  Box, Card, CardContent, TextField, Button, Typography, Link,
} from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import api from "./api";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    const form = new URLSearchParams({ username, password });
    const { data } = await api.post("/auth/login", form);
    localStorage.setItem("access_token", data.access_token);
    localStorage.setItem("refresh_token", data.refresh_token);
    navigate("/dashboard");
  }

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center",
               justifyContent: "center", bgcolor: "grey.100" }}>
      <Card sx={{ width: 400, p: 2 }}>
        <CardContent>
          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mb: 3 }}>
            <Box sx={{ bgcolor: "primary.main", borderRadius: "50%", p: 1.5, mb: 1.5,
                       display: "flex", color: "white" }}>
              <LockOutlinedIcon />
            </Box>
            <Typography variant="h5" fontWeight={700}>Вход в систему</Typography>
            <Typography variant="body2" color="text.secondary">Telecom Security</Typography>
          </Box>
          <Box component="form" onSubmit={handleSubmit}
               sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField label="Логин" value={username}
                       onChange={e => setUsername(e.target.value)} fullWidth required autoFocus />
            <TextField label="Пароль" type="password" value={password}
                       onChange={e => setPassword(e.target.value)} fullWidth required />
            <Button type="submit" variant="contained" fullWidth size="large" sx={{ mt: 1 }}>
              Войти
            </Button>
            <Typography align="center" variant="body2">
              Нет аккаунта?{" "}
              <Link component={RouterLink} to="/register">Зарегистрироваться</Link>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
