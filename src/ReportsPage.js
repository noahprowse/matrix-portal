// src/ReportsPage.js
import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";

import {
  Box,
  Typography,
  TextField,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableSortLabel,
  IconButton,
  Tooltip,
  CircularProgress,
  Chip,
  Pagination,
  Checkbox,
  Button,
  Stack,
  MenuItem,
  Alert,
} from "@mui/material";

import DownloadIcon from "@mui/icons-material/Download";
import MapIcon from "@mui/icons-material/Map";
import DeleteIcon from "@mui/icons-material/Delete";
import InfoIcon from "@mui/icons-material/Info";
import { useNavigate } from "react-router-dom";

// -------------------------------------------------------------
// Sorting helper
// -------------------------------------------------------------
function sortData(data, orderBy, direction) {
  if (!orderBy) return data;

  return [...data].sort((a, b) => {
    let aVal = a[orderBy] ?? "";
    let bVal = b[orderBy] ?? "";

    if (typeof aVal === "string") aVal = aVal.toLowerCase();
    if (typeof bVal === "string") bVal = bVal.toLowerCase();

    if (aVal < bVal) return direction === "asc" ? -1 : 1;
    if (aVal > bVal) return direction === "asc" ? 1 : -1;
    return 0;
  });
}

// -------------------------------------------------------------
const SurveyTag = ({ type }) => {
  if (!type) return <Chip label="Unknown" size="small" />;
  const color = type.toLowerCase() === "intersection" ? "error" : "primary";
  return <Chip label={type} size="small" color={color} />;
};

// -------------------------------------------------------------
function ReportsPage() {
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [filtered, setFiltered] = useState([]);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [orderBy, setOrderBy] = useState("job_name");
  const [direction, setDirection] = useState("asc");

  const [search, setSearch] = useState("");
  const [clientFilter, setClientFilter] = useState("all");
  const [suburbFilter, setSuburbFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const [selected, setSelected] = useState([]);

  const [page, setPage] = useState(1);
  const rowsPerPage = 15;

  // -------------------------------------------------------------
  // LOAD REPORTS (CORRECT API)
  // -------------------------------------------------------------
  const loadReports = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await axios.get("/api/reports");
      setReports(res.data);
      setFiltered(res.data);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  // -------------------------------------------------------------
  // FILTER OPTIONS
  // -------------------------------------------------------------
  const clientOptions = useMemo(
    () => [...new Set(reports.map((r) => r.client_name).filter(Boolean))].sort(),
    [reports]
  );

  const suburbOptions = useMemo(
    () => [...new Set(reports.map((r) => r.suburb).filter(Boolean))].sort(),
    [reports]
  );

  const typeOptions = ["midblock", "intersection"];

  // -------------------------------------------------------------
  // APPLY FILTERS + SORT
  // -------------------------------------------------------------
  useEffect(() => {
    let data = [...reports];

    const s = search.toLowerCase();
    if (s) {
      data = data.filter((r) =>
        [
          r.job_name,
          r.site_number,
          r.client_name,
          r.suburb,
          r.street_name,
          r.survey_type,
        ]
          .join(" ")
          .toLowerCase()
          .includes(s)
      );
    }

    if (clientFilter !== "all") data = data.filter((r) => r.client_name === clientFilter);
    if (suburbFilter !== "all") data = data.filter((r) => r.suburb === suburbFilter);
    if (typeFilter !== "all") data = data.filter((r) => r.survey_type === typeFilter);

    setFiltered(sortData(data, orderBy, direction));
    setPage(1);
  }, [reports, search, clientFilter, suburbFilter, typeFilter, orderBy, direction]);

  // -------------------------------------------------------------
  // PAGINATION
  // -------------------------------------------------------------
  const paginated = filtered.slice((page - 1) * rowsPerPage, page * rowsPerPage);
  const totalPages = Math.ceil(filtered.length / rowsPerPage);

  // -------------------------------------------------------------
  // SELECTION
  // -------------------------------------------------------------
  const toggleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = (checked) => {
    setSelected(checked ? paginated.map((r) => r.id) : []);
  };

  const allSelected = selected.length === paginated.length && paginated.length > 0;

  // -------------------------------------------------------------
  // BULK DELETE
  // -------------------------------------------------------------
  const deleteSelectedReports = async () => {
    if (!selected.length) return;
    if (!window.confirm(`Delete ${selected.length} reports permanently?`)) return;

    try {
      await axios.post("/api/reports/bulk-delete", { ids: selected });
      setSelected([]);
      loadReports();
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  // -------------------------------------------------------------
  return (
    <Box p={4}>
      <Typography variant="h4" color="primary" mb={2}>
        Reports
      </Typography>

      {errorMsg && <Alert severity="error">{errorMsg}</Alert>}

      {/* FILTER BAR */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction="row" spacing={2} flexWrap="wrap">
          <TextField label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />

          <TextField select label="Client" value={clientFilter} onChange={(e) => setClientFilter(e.target.value)}>
            <MenuItem value="all">All</MenuItem>
            {clientOptions.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </TextField>

          <TextField select label="Suburb" value={suburbFilter} onChange={(e) => setSuburbFilter(e.target.value)}>
            <MenuItem value="all">All</MenuItem>
            {suburbOptions.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>

          <TextField select label="Survey Type" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <MenuItem value="all">All</MenuItem>
            {typeOptions.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
          </TextField>
        </Stack>
      </Paper>

      {/* BULK DELETE */}
      {selected.length > 0 && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          <Stack direction="row" justifyContent="space-between">
            <Typography>{selected.length} selected</Typography>
            <Button startIcon={<DeleteIcon />} color="error" variant="contained" onClick={deleteSelectedReports}>
              Delete Selected
            </Button>
          </Stack>
        </Alert>
      )}

      {/* TABLE */}
      {loading ? (
        <Box textAlign="center" mt={4}><CircularProgress /></Box>
      ) : (
        <Paper>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox checked={allSelected} onChange={(e) => toggleSelectAll(e.target.checked)} />
                </TableCell>

                {[
                  { id: "survey_type", label: "Type" },
                  { id: "job_name", label: "Job ID" },
                  { id: "site_number", label: "Site" },
                  { id: "client_name", label: "Client" },
                  { id: "suburb", label: "Suburb" },
                  { id: "street_name", label: "Street" },
                  { id: "start_date", label: "Start Date" },
                ].map((col) => (
                  <TableCell key={col.id}>
                    <TableSortLabel
                      active={orderBy === col.id}
                      direction={orderBy === col.id ? direction : "asc"}
                      onClick={() => {
                        if (orderBy === col.id) setDirection(direction === "asc" ? "desc" : "asc");
                        else { setOrderBy(col.id); setDirection("asc"); }
                      }}
                    >
                      {col.label}
                    </TableSortLabel>
                  </TableCell>
                ))}

                <TableCell align="center">Map</TableCell>
                <TableCell align="center">Download</TableCell>
                <TableCell align="center">Details</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {paginated.map((r) => (
                <TableRow key={r.id} hover>
                  <TableCell padding="checkbox">
                    <Checkbox checked={selected.includes(r.id)} onChange={() => toggleSelect(r.id)} />
                  </TableCell>

                  <TableCell><SurveyTag type={r.survey_type} /></TableCell>
                  <TableCell>{r.job_name}</TableCell>
                  <TableCell>{r.site_number}</TableCell>
                  <TableCell>{r.client_name}</TableCell>
                  <TableCell>{r.suburb}</TableCell>
                  <TableCell>{r.street_name}</TableCell>
                  <TableCell>{r.start_date}</TableCell>

                  <TableCell align="center">
                    <IconButton onClick={() => navigate(`/map?id=${r.id}`)}><MapIcon /></IconButton>
                  </TableCell>

                  <TableCell align="center">
                    <IconButton onClick={() => window.open(`/api/download/${r.id}`, "_blank")}>
                      <DownloadIcon />
                    </IconButton>
                  </TableCell>

                  <TableCell align="center">
                    <Tooltip title="View Details">
                      <IconButton onClick={() => navigate(`/report/${r.id}`)}>
                        <InfoIcon color="primary" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}

      {filtered.length > rowsPerPage && (
        <Box mt={3} display="flex" justifyContent="center">
          <Pagination count={totalPages} page={page} onChange={(e, v) => setPage(v)} />
        </Box>
      )}
    </Box>
  );
}

export default ReportsPage;
