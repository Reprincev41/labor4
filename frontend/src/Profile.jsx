import { useEffect, useState } from "react";
import {
  Box, Card, CardContent, Typography, Avatar, Divider, Chip, Stack, CircularProgress,
} from "@mui/material";
import api from "./api";

export default function Profile() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    api.get("/auth/profile").then(r => setUser(r.data));
  }, []);

  if (!user) return (
    <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
      <CircularProgress />
    </Box>
  );

  const initials = user.username.slice(0, 2).toUpperCase();

  return (
    <Box sx={{ maxWidth: 480 }}>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>Профиль</Typography>
      <Card>
        <CardContent>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2.5, mb: 3 }}>
            <Avatar sx={{ width: 72, height: 72, bgcolor: "primary.main",
                          fontSize: 28, fontWeight: 700 }}>
              {initials}
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight={700}>{user.username}</Typography>
              <Chip
                label={user.role === "admin" ? "Администратор" : "Пользователь"}
                color={user.role === "admin" ? "primary" : "default"}
                size="small" sx={{ mt: 0.5 }}
              />
            </Box>
          </Box>
          <Divider sx={{ mb: 2.5 }} />
          <Stack spacing={2}>
            <Box>
              <Typography variant="caption" color="text.secondary" fontWeight={600}
                          textTransform="uppercase" letterSpacing={0.5}>
                Email
              </Typography>
              <Typography variant="body1">{user.email}</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" fontWeight={600}
                          textTransform="uppercase" letterSpacing={0.5}>
                ID пользователя
              </Typography>
              <Typography variant="body1">#{user.id}</Typography>
            </Box>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
