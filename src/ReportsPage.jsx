import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Table, TableHead, TableBody, TableRow, TableCell,
  TextField, Paper, TableContainer
} from "@mui/material";

function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    const res = await axios.get("http://127.0.0.1:8000/reports");
    setReports(res.data);
  };

  // Filter reports by search text
  const filtered = reports.filter(r => {
    const text = `${r.job_name} ${r.site_number} ${r.client_name} ${r.start_date} ${r.filename}`.toLowerCase();
    return text.includes(search.toLowerCase());
  });

  return (
    <div style={{ padding: 20 }}>
      <h1>Saved Reports</h1>

      <TextField
        label="Search Reports"
        variant="outlined"
        fullWidth
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: 20 }}
      />

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow style={{ background: "#f0f0f0" }}>
              <TableCell><b>Job Name</b></TableCell>
              <TableCell><b>Site #</b></TableCell>
              <TableCell><b>Client</b></TableCell>
              <TableCell><b>Start Date</b></TableCell>
              <TableCell><b>Filename</b></TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filtered.map(r => (
              <TableRow key={r.id}>
                <TableCell>{r.job_name}</TableCell>
                <TableCell>{r.site_number}</TableCell>
                <TableCell>{r.client_name}</TableCell>
                <TableCell>{r.start_date}</TableCell>
                <TableCell>
                  <a
                    href={`http://127.0.0.1:8000/download/${r.id}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {r.filename}
                  </a>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>

        </Table>
      </TableContainer>
    </div>
  );
}

export default ReportsPage;
