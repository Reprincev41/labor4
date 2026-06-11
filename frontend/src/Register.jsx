import { useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import {
  Box, Card, CardContent, TextField, Button, Typography, Link,
} from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { toast } from "react-toastify";
import api from "./api";

export default function Register() {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const navigate = useNavigate();
  const set = k => e => setForm({ ...form, [k]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    await api.post("/auth/register", form);
    toast.success("Регистрация успешна — войдите");
    navigate("/login");
  }

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center",
               justifyContent: "center", bgcolor: "grey.100" }}>
      <Card sx={{ width: 400, p: 2 }}>
        <CardContent>
          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mb: 3 }}>
            <Box sx={{ bgcolor: "secondary.main", borderRadius: "50%", p: 1.5, mb: 1.5,
                       display: "flex", color: "white" }}>
              <PersonAddIcon />
            </Box>
            <Typography variant="h5" fontWeight={700}>Регистрация</Typography>
            <Typography variant="body2" color="text.secondary">Telecom Security</Typography>
          </Box>
          <Box component="form" onSubmit={handleSubmit}
               sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField label="Логин" value={form.username}
                       onChange={set("username")} fullWidth required autoFocus />
            <TextField label="Email" type="email" value={form.email}
                       onChange={set("email")} fullWidth required />
            <TextField label="Пароль" type="password" value={form.password}
                       onChange={set("password")} fullWidth required
                       helperText="Минимум 8 символов" />
            <Button type="submit" variant="contained" fullWidth size="large" sx={{ mt: 1 }}>
              Создать аккаунт
            </Button>
            <Typography align="center" variant="body2">
              Уже есть аккаунт?{" "}
              <Link component={RouterLink} to="/login">Войти</Link>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
