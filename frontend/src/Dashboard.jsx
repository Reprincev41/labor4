import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box, Grid, Card, CardContent, Typography, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Select, MenuItem, FormControl,
  InputLabel, CircularProgress,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import AssignmentIcon from "@mui/icons-material/Assignment";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { toast } from "react-toastify";
import api from "./api";

function StatCard({ icon, label, value, bgColor, iconColor }) {
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box sx={{ bgcolor: bgColor, borderRadius: 2, p: 1.5, display: "flex" }}>
            <Box sx={{ color: iconColor }}>{icon}</Box>
          </Box>
          <Box>
            <Typography variant="h3" fontWeight={700} lineHeight={1}>{value}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{label}</Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, open: 0, closed: 0 });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ title: "", severity: "medium", description: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get("/incidents", { params: { size: 1 } }),
      api.get("/incidents", { params: { size: 1, status: "open" } }),
      api.get("/incidents", { params: { size: 1, status: "closed" } }),
    ]).then(([all, open, closed]) =>
      setStats({ total: all.data.total, open: open.data.total, closed: closed.data.total })
    );
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/incidents", form);
      toast.success("Инцидент создан");
      navigate(`/incidents/${data.id}`);
    } finally {
      setLoading(false);
    }
  }

  const set = k => e => setForm({ ...form, [k]: e.target.value });

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>Панель управления</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
          Новый инцидент
        </Button>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={4}>
          <StatCard icon={<AssignmentIcon />} label="Всего инцидентов"
                    value={stats.total} bgColor="#e3f2fd" iconColor="#1565c0" />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard icon={<WarningAmberIcon />} label="Открытых"
                    value={stats.open} bgColor="#fff8e1" iconColor="#f57c00" />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard icon={<CheckCircleOutlineIcon />} label="Закрытых"
                    value={stats.closed} bgColor="#e8f5e9" iconColor="#2e7d32" />
        </Grid>
      </Grid>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Новый инцидент</DialogTitle>
        <Box component="form" onSubmit={handleCreate}>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <TextField required label="Заголовок" value={form.title}
                       onChange={set("title")} fullWidth autoFocus />
            <FormControl fullWidth>
              <InputLabel>Критичность</InputLabel>
              <Select value={form.severity} onChange={set("severity")} label="Критичность">
                <MenuItem value="low">Низкая</MenuItem>
                <MenuItem value="medium">Средняя</MenuItem>
                <MenuItem value="high">Высокая</MenuItem>
                <MenuItem value="critical">Критическая</MenuItem>
              </Select>
            </FormControl>
            <TextField label="Описание" value={form.description}
                       onChange={set("description")} multiline rows={3} fullWidth />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setDialogOpen(false)}>Отмена</Button>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? <CircularProgress size={20} /> : "Создать"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}
