import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box, Paper, Typography, Chip, IconButton, TextField, Select, MenuItem,
  FormControl, InputLabel, Dialog, DialogTitle, DialogContent, DialogActions,
  Button, CircularProgress, Divider, Stack, Breadcrumbs, Link,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SendIcon from "@mui/icons-material/Send";
import { toast } from "react-toastify";
import api from "./api";

const SEV_COLOR  = { low: "default", medium: "warning", high: "error", critical: "error" };
const STAT_COLOR = { open: "warning", in_progress: "info", closed: "success" };
const SEV_LABEL  = { low: "Низкая", medium: "Средняя", high: "Высокая", critical: "Критическая" };
const STAT_LABEL = { open: "Открыт", in_progress: "В работе", closed: "Закрыт" };

function currentUserId() {
  try {
    const token = localStorage.getItem("access_token");
    if (!token) return null;
    return Number(JSON.parse(atob(token.split(".")[1])).sub);
  } catch { return null; }
}

export default function IncidentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [inc, setInc]             = useState(null);
  const [comments, setComments]   = useState([]);
  const [editOpen, setEditOpen]   = useState(false);
  const [delOpen, setDelOpen]     = useState(false);
  const [form, setForm]           = useState({});
  const [commentBody, setCommentBody] = useState("");
  const [saving, setSaving]       = useState(false);
  const userId = currentUserId();

  useEffect(() => {
    api.get(`/incidents/${id}`).then(r => {
      setInc(r.data);
      setForm({ title: r.data.title, description: r.data.description ?? "",
                severity: r.data.severity, status: r.data.status });
    });
    api.get(`/incidents/${id}/comments`).then(r => setComments(r.data));
  }, [id]);

  async function handleUpdate(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put(`/incidents/${id}`, form);
      setInc(data); setEditOpen(false);
      toast.success("Инцидент обновлён");
    } finally { setSaving(false); }
  }

  async function handleDelete() {
    await api.delete(`/incidents/${id}`);
    navigate("/incidents");
  }

  async function handleComment(e) {
    e.preventDefault();
    const { data } = await api.post(`/incidents/${id}/comments`, { body: commentBody });
    setComments([...comments, data]);
    setCommentBody("");
  }

  const set = k => e => setForm({ ...form, [k]: e.target.value });
  const canEdit = inc && inc.author_id === userId;

  if (!inc) return (
    <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
      <CircularProgress />
    </Box>
  );

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component="button" variant="body2" onClick={() => navigate("/incidents")}
              underline="hover" color="inherit" sx={{ cursor: "pointer", background: "none",
                                                      border: "none", p: 0 }}>
          Инциденты
        </Link>
        <Typography variant="body2" color="text.primary">#{inc.id} {inc.title}</Typography>
      </Breadcrumbs>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h5" fontWeight={700} gutterBottom>{inc.title}</Typography>
            <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
              <Chip label={SEV_LABEL[inc.severity] ?? inc.severity}
                    color={SEV_COLOR[inc.severity] ?? "default"} size="small" />
              <Chip label={STAT_LABEL[inc.status] ?? inc.status}
                    color={STAT_COLOR[inc.status] ?? "default"} size="small" />
            </Stack>
          </Box>
          {canEdit && (
            <Stack direction="row">
              <IconButton onClick={() => setEditOpen(true)} color="primary" title="Редактировать">
                <EditIcon />
              </IconButton>
              <IconButton onClick={() => setDelOpen(true)} color="error" title="Удалить">
                <DeleteIcon />
              </IconButton>
            </Stack>
          )}
        </Box>
        <Typography color={inc.description ? "text.primary" : "text.disabled"}>
          {inc.description || "Описание не указано"}
        </Typography>
        <Typography variant="caption" color="text.disabled" sx={{ mt: 2, display: "block" }}>
          Создан: {new Date(inc.created_at).toLocaleString("ru-RU")}
        </Typography>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          Комментарии ({comments.length})
        </Typography>
        <Divider sx={{ mb: 2 }} />
        {comments.length === 0 && (
          <Typography color="text.secondary" sx={{ mb: 2 }}>Комментариев пока нет</Typography>
        )}
        {comments.map(c => (
          <Box key={c.id} sx={{ mb: 2, p: 2, bgcolor: "grey.50", borderRadius: 2 }}>
            <Typography variant="body2">{c.body}</Typography>
            <Typography variant="caption" color="text.disabled">
              {new Date(c.created_at).toLocaleString("ru-RU")}
            </Typography>
          </Box>
        ))}
        <Box component="form" onSubmit={handleComment}
             sx={{ display: "flex", gap: 1, mt: 2, alignItems: "flex-end" }}>
          <TextField fullWidth required size="small" label="Комментарий"
                     value={commentBody} onChange={e => setCommentBody(e.target.value)}
                     multiline maxRows={4} />
          <Button type="submit" variant="contained" endIcon={<SendIcon />} sx={{ flexShrink: 0 }}>
            Отправить
          </Button>
        </Box>
      </Paper>

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Редактирование</DialogTitle>
        <Box component="form" onSubmit={handleUpdate}>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <TextField required label="Заголовок" value={form.title}
                       onChange={set("title")} fullWidth autoFocus />
            <TextField label="Описание" value={form.description}
                       onChange={set("description")} multiline rows={3} fullWidth />
            <FormControl fullWidth>
              <InputLabel>Критичность</InputLabel>
              <Select value={form.severity} onChange={set("severity")} label="Критичность">
                <MenuItem value="low">Низкая</MenuItem>
                <MenuItem value="medium">Средняя</MenuItem>
                <MenuItem value="high">Высокая</MenuItem>
                <MenuItem value="critical">Критическая</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Статус</InputLabel>
              <Select value={form.status} onChange={set("status")} label="Статус">
                <MenuItem value="open">Открыт</MenuItem>
                <MenuItem value="in_progress">В работе</MenuItem>
                <MenuItem value="closed">Закрыт</MenuItem>
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setEditOpen(false)}>Отмена</Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? <CircularProgress size={20} /> : "Сохранить"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog open={delOpen} onClose={() => setDelOpen(false)}>
        <DialogTitle sx={{ fontWeight: 700 }}>Удалить инцидент?</DialogTitle>
        <DialogContent>
          <Typography>
            Инцидент <strong>«{inc.title}»</strong> будет удалён без возможности восстановления.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDelOpen(false)}>Отмена</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Удалить</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
