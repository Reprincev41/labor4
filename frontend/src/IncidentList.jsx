import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, TablePagination, Chip, Typography, Select, MenuItem,
  FormControl, InputLabel, Fab, Dialog, DialogTitle, DialogContent,
  DialogActions, Button, CircularProgress, Stack, TextField,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { toast } from "react-toastify";
import api from "./api";

const SEV_COLOR  = { low: "default", medium: "warning", high: "error", critical: "error" };
const STAT_COLOR = { open: "warning", in_progress: "info", closed: "success" };
const SEV_LABEL  = { low: "Низкая", medium: "Средняя", high: "Высокая", critical: "Критическая" };
const STAT_LABEL = { open: "Открыт", in_progress: "В работе", closed: "Закрыт" };

export default function IncidentList() {
  const [data, setData]         = useState({ items: [], total: 0 });
  const [page, setPage]         = useState(0);
  const [rowsPerPage, setRPP]   = useState(10);
  const [status, setStatus]     = useState("");
  const [severity, setSeverity] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ title: "", severity: "medium", description: "" });
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  function load() {
    api.get("/incidents", {
      params: { page: page + 1, size: rowsPerPage,
                status: status || undefined,
                severity: severity || undefined },
    }).then(r => setData(r.data));
  }

  useEffect(() => { load(); }, [page, rowsPerPage, status, severity]);

  async function handleCreate(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/incidents", form);
      toast.success("Инцидент создан");
      setCreateOpen(false);
      setForm({ title: "", severity: "medium", description: "" });
      navigate(`/incidents/${data.id}`);
    } finally {
      setLoading(false);
    }
  }

  const set = k => e => setForm({ ...form, [k]: e.target.value });

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>Инциденты</Typography>

      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction="row" spacing={2}>
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Статус</InputLabel>
            <Select value={status} label="Статус"
                    onChange={e => { setStatus(e.target.value); setPage(0); }}>
              <MenuItem value="">Все</MenuItem>
              <MenuItem value="open">Открыт</MenuItem>
              <MenuItem value="in_progress">В работе</MenuItem>
              <MenuItem value="closed">Закрыт</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Критичность</InputLabel>
            <Select value={severity} label="Критичность"
                    onChange={e => { setSeverity(e.target.value); setPage(0); }}>
              <MenuItem value="">Все</MenuItem>
              <MenuItem value="low">Низкая</MenuItem>
              <MenuItem value="medium">Средняя</MenuItem>
              <MenuItem value="high">Высокая</MenuItem>
              <MenuItem value="critical">Критическая</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: "grey.50" }}>
              {["#", "Заголовок", "Критичность", "Статус", "Дата"].map(h => (
                <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {data.items.map(inc => (
              <TableRow key={inc.id} hover sx={{ cursor: "pointer" }}
                        onClick={() => navigate(`/incidents/${inc.id}`)}>
                <TableCell sx={{ color: "text.secondary", width: 48 }}>{inc.id}</TableCell>
                <TableCell sx={{ fontWeight: 500 }}>{inc.title}</TableCell>
                <TableCell>
                  <Chip label={SEV_LABEL[inc.severity] ?? inc.severity}
                        color={SEV_COLOR[inc.severity] ?? "default"} size="small" />
                </TableCell>
                <TableCell>
                  <Chip label={STAT_LABEL[inc.status] ?? inc.status}
                        color={STAT_COLOR[inc.status] ?? "default"} size="small" />
                </TableCell>
                <TableCell sx={{ color: "text.secondary" }}>
                  {new Date(inc.created_at).toLocaleDateString("ru-RU")}
                </TableCell>
              </TableRow>
            ))}
            {data.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4, color: "text.secondary" }}>
                  Инцидентов не найдено
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={data.total}
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={(_, p) => setPage(p)}
          onRowsPerPageChange={e => { setRPP(+e.target.value); setPage(0); }}
          rowsPerPageOptions={[5, 10, 25]}
          labelRowsPerPage="Строк:"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} из ${count}`}
        />
      </TableContainer>

      <Fab color="primary" sx={{ position: "fixed", bottom: 32, right: 32 }}
           onClick={() => setCreateOpen(true)}>
        <AddIcon />
      </Fab>

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth>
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
            <Button onClick={() => setCreateOpen(false)}>Отмена</Button>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? <CircularProgress size={20} /> : "Создать"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}
