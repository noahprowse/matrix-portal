// src/UploadPage.js
import React, { useState } from "react";
import axios from "axios";
import {
  Box,
  Button,
  Card,
  Grid,
  TextField,
  Typography,
  Stepper,
  Step,
  StepLabel,
  LinearProgress,
  Alert,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TableContainer,
  MenuItem,
} from "@mui/material";

import DescriptionIcon from "@mui/icons-material/Description";
import ArchiveIcon from "@mui/icons-material/Archive";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";

import { useNavigate } from "react-router-dom";

function UploadPage() {
  const navigate = useNavigate();

  // Steps
  const [activeStep, setActiveStep] = useState(0);
  const steps = ["Upload Summary (.xlsx)", "Upload Full Report", "Review & Save"];

  // Files
  const [summaryFile, setSummaryFile] = useState(null);
  const [fullFile, setFullFile] = useState(null);

  // Parsed data (from backend)
  const [data, setData] = useState(null);

  // UI State
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Validators
  const validateSummary = (file) =>
    file && file.name.toLowerCase().endsWith(".xlsx");

  const validateFull = (file) => {
    if (!file) return false;
    const n = file.name.toLowerCase();
    return n.endsWith(".zip") || n.endsWith(".xlsm") || n.endsWith(".xlsx");
  };

  // Dropzones
  const dropSummary = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (!f) return;

    if (validateSummary(f)) {
      setSummaryFile(f);
      setMessage("");
    } else {
      setMessage("Summary sheet must be .xlsx");
    }
  };

  const dropFull = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (!f) return;

    if (validateFull(f)) {
      setFullFile(f);
      setMessage("");
    } else {
      setMessage("Full report must be .zip, .xlsm, or .xlsx");
    }
  };

  // ---------------------------------------------------------
  // UPLOAD SUMMARY (EXCEL) → BACKEND
  // FIX: correct endpoint = /api/upload-excel
  // ---------------------------------------------------------
  const uploadSummarySheet = async () => {
    if (!summaryFile) return setMessage("Please upload a summary .xlsx");

    setMessage("");
    setErrors({});
    setUploading(true);
    setUploadProgress(0);

    const form = new FormData();
    form.append("file", summaryFile);

    try {
      const res = await axios.post("/api/upload-excel", form, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (evt) => {
          if (evt.total) {
            const pct = Math.floor((evt.loaded * 100) / evt.total);
            setUploadProgress(pct);
          }
        },
      });

      // Clean dates to YYYY-MM-DD if backend sends ISO string or datetime-like
      const clean = (d) => {
        if (!d) return "";
        const s = String(d).trim();
        // if it's already YYYY-MM-DD or ISO, this keeps first 10 chars
        return s.length >= 10 ? s.substring(0, 10) : s;
      };

      const parsed = {
        ...res.data,
        start_date: clean(res.data.start_date),
        end_date: clean(res.data.end_date),
        survey_type: res.data.survey_type || "midblock",
      };

      setData(parsed);
      setActiveStep(1);
    } catch (err) {
      console.error("UPLOAD ERROR:", err);
      setMessage("Failed to read summary sheet.");
    } finally {
      setUploading(false);
    }
  };

  // ---------------------------------------------------------
  // UPLOAD FULL REPORT
  // ---------------------------------------------------------
  const uploadFull = async () => {
    if (!fullFile) return setMessage("Please upload the full report.");

    setMessage("");
    setErrors({});
    setUploading(true);
    setUploadProgress(0);

    const form = new FormData();
    form.append("file", fullFile);

    try {
      const res = await axios.post("/api/upload-full-report", form, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (evt) => {
          if (evt.total) {
            const pct = Math.floor((evt.loaded * 100) / evt.total);
            setUploadProgress(pct);
          }
        },
      });

      if (res.data?.error) {
        setMessage(res.data.error);
        return;
      }

      setData((prev) => ({
        ...prev,
        full_report_filename: res.data.full_report_filename,
        full_report_filepath: res.data.full_report_filepath,
      }));

      setActiveStep(2);
    } catch (err) {
      console.error(err);
      setMessage("Full report upload failed.");
    } finally {
      setUploading(false);
    }
  };

  // ---------------------------------------------------------
  // VALIDATE BEFORE SAVE
  // ---------------------------------------------------------
  const validate = () => {
    let e = {};

    if (!data?.job_name) e.job_name = "Required";
    if (!data?.site_number) e.site_number = "Required";
    if (!data?.client_name) e.client_name = "Required";
    if (!data?.start_date) e.start_date = "Required";
    if (!data?.full_report_filename) e.full_report = "Full report missing";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ---------------------------------------------------------
  // SAVE REPORT
  // FIX: remove double await + use /api/save-report
  // ---------------------------------------------------------
  const saveReport = async () => {
    if (!validate()) return;

    try {
      await axios.post("/api/save-report", data);
      setMessage("Saved successfully!");
      setTimeout(() => navigate("/reports"), 1200);
    } catch (err) {
      console.error(err);
      setMessage("Save failed.");
    }
  };

  // Update helper
  const update = (key, value) => setData((prev) => ({ ...prev, [key]: value }));

  // ---------------------------------------------------------
  // UI
  // ---------------------------------------------------------
  return (
    <Box p={4}>
      <Typography variant="h4" sx={{ mb: 3 }} color="primary">
        Upload ATC / Intersection Report
      </Typography>

      {/* STEPPER */}
      <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
        {steps.map((s) => (
          <Step key={s}>
            <StepLabel>{s}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {/* ALERTS */}
      {message && (
        <Alert
          severity={message.toLowerCase().includes("fail") ? "error" : "success"}
          sx={{ mb: 3 }}
        >
          {message}
        </Alert>
      )}

      {/* ==================== STEP 1 ==================== */}
      {activeStep === 0 && (
        <Card sx={{ p: 4, maxWidth: 700 }}>
          <Typography variant="h6">Upload Summary (.xlsx)</Typography>

          <DropZone
            label="Select or Drag Summary Sheet"
            file={summaryFile}
            onDrop={dropSummary}
            onSelect={(f) => {
              if (!f) return;
              if (validateSummary(f)) {
                setSummaryFile(f);
                setMessage("");
              } else {
                setMessage("Summary sheet must be .xlsx");
              }
            }}
            accept=".xlsx"
            icon={<DescriptionIcon sx={{ fontSize: 40 }} />}
          />

          <Button
            variant="contained"
            sx={{ mt: 3 }}
            onClick={uploadSummarySheet}
            disabled={uploading}
          >
            Upload Summary
          </Button>

          {uploading && (
            <>
              <LinearProgress
                variant="determinate"
                value={uploadProgress}
                sx={{ mt: 2 }}
              />
              <Typography sx={{ mt: 1 }}>{uploadProgress}%</Typography>
            </>
          )}
        </Card>
      )}

      {/* ==================== STEP 2 ==================== */}
      {activeStep === 1 && (
        <Card sx={{ p: 4, maxWidth: 700 }}>
          <Typography variant="h6">
            Upload Full Report (.zip / .xlsm / .xlsx)
          </Typography>

          <DropZone
            label="Select or Drag Full Report"
            file={fullFile}
            onDrop={dropFull}
            onSelect={(f) => {
              if (!f) return;
              if (validateFull(f)) {
                setFullFile(f);
                setMessage("");
              } else {
                setMessage("Full report must be .zip, .xlsm, or .xlsx");
              }
            }}
            accept=".zip,.xlsm,.xlsx"
            icon={<ArchiveIcon sx={{ fontSize: 40 }} />}
          />

          <Button
            variant="contained"
            sx={{ mt: 3 }}
            onClick={uploadFull}
            disabled={uploading}
          >
            Upload Full Report
          </Button>

          {uploading && (
            <>
              <LinearProgress
                variant="determinate"
                value={uploadProgress}
                sx={{ mt: 2 }}
              />
              <Typography sx={{ mt: 1 }}>{uploadProgress}%</Typography>
            </>
          )}
        </Card>
      )}

      {/* ==================== STEP 3 ==================== */}
      {activeStep === 2 && data && (
        <Card sx={{ p: 4 }}>
          <Typography variant="h5">Review & Edit</Typography>

          <Grid container spacing={2} sx={{ mt: 1 }}>
            {/* Survey Type */}
            <Grid item xs={6}>
              <TextField
                select
                fullWidth
                label="Survey Type"
                value={data.survey_type || "midblock"}
                onChange={(e) => update("survey_type", e.target.value)}
              >
                <MenuItem value="midblock">Midblock Count</MenuItem>
                <MenuItem value="intersection">Intersection Count</MenuItem>
              </TextField>
            </Grid>

            {/* Job ID */}
            <Grid item xs={6}>
              <TextField
                label="Job ID"
                fullWidth
                value={data.job_name || ""}
                error={!!errors.job_name}
                helperText={errors.job_name}
                onChange={(e) => update("job_name", e.target.value)}
              />
            </Grid>

            {/* Site ID */}
            <Grid item xs={6}>
              <TextField
                label="Site ID"
                fullWidth
                value={data.site_number || ""}
                error={!!errors.site_number}
                helperText={errors.site_number}
                onChange={(e) => update("site_number", e.target.value)}
              />
            </Grid>

            {/* Client */}
            <Grid item xs={6}>
              <TextField
                label="Client"
                fullWidth
                value={data.client_name || ""}
                error={!!errors.client_name}
                helperText={errors.client_name}
                onChange={(e) => update("client_name", e.target.value)}
              />
            </Grid>

            {/* Start Date */}
            <Grid item xs={6}>
              <TextField
                type="date"
                label="Start Date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={(data.start_date ?? "").substring(0, 10)}
                error={!!errors.start_date}
                helperText={errors.start_date}
                onChange={(e) => update("start_date", e.target.value)}
              />
            </Grid>

            {/* End Date */}
            <Grid item xs={6}>
              <TextField
                type="date"
                label="End Date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={(data.end_date ?? "").substring(0, 10)}
                onChange={(e) => update("end_date", e.target.value)}
              />
            </Grid>

            {/* Suburb */}
            <Grid item xs={6}>
              <TextField
                label="Suburb"
                fullWidth
                value={data.suburb || ""}
                onChange={(e) => update("suburb", e.target.value)}
              />
            </Grid>

            {/* Street Name */}
            <Grid item xs={6}>
              <TextField
                label="Street Name"
                fullWidth
                value={data.street_name || ""}
                onChange={(e) => update("street_name", e.target.value)}
              />
            </Grid>

            {/* Location Description */}
            <Grid item xs={12}>
              <TextField
                label="Location Description"
                fullWidth
                value={data.location_desc || ""}
                onChange={(e) => update("location_desc", e.target.value)}
              />
            </Grid>

            {/* Directions */}
            <Grid item xs={6}>
              <TextField
                label="Directions"
                fullWidth
                value={data.directions || ""}
                onChange={(e) => update("directions", e.target.value)}
              />
            </Grid>

            {/* Speed Limit */}
            <Grid item xs={6}>
              <TextField
                label="Speed Limit"
                fullWidth
                value={data.speed_limit || ""}
                onChange={(e) => update("speed_limit", e.target.value)}
              />
            </Grid>
          </Grid>

          {/* Files + GPS */}
          <Typography variant="h6" sx={{ mt: 4 }}>
            Files & GPS
          </Typography>

          <TableContainer component={Paper} sx={{ mt: 2 }}>
            <Table>
              <TableBody>
                <FileRow label="Summary Sheet" fileName={data.filename} />
                <FileRow label="Full Report" fileName={data.full_report_filename} />

                {errors.full_report && (
                  <TableRow>
                    <TableCell colSpan={2} sx={{ color: "red" }}>
                      {errors.full_report}
                    </TableCell>
                  </TableRow>
                )}

                <TableRow>
                  <TableCell>Latitude</TableCell>
                  <TableCell>{data.lat || "N/A"}</TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Longitude</TableCell>
                  <TableCell>{data.lng || "N/A"}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>

          <Box mt={3} display="flex" gap={2}>
            <Button variant="contained" onClick={saveReport}>
              Save Report
            </Button>

            <Button variant="outlined" onClick={() => navigate("/reports")}>
              Cancel
            </Button>
          </Box>
        </Card>
      )}
    </Box>
  );
}

// ----------------------------------------------------
// REUSABLE COMPONENTS
// ----------------------------------------------------
function FileRow({ label, fileName }) {
  return (
    <TableRow>
      <TableCell>{label}</TableCell>
      <TableCell>
        {fileName ? (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {String(fileName).toLowerCase().endsWith(".zip") && (
              <ArchiveIcon color="primary" />
            )}
            {String(fileName).toLowerCase().endsWith(".xlsm") && (
              <InsertDriveFileIcon color="secondary" />
            )}
            {String(fileName).toLowerCase().endsWith(".xlsx") && (
              <DescriptionIcon color="action" />
            )}
            {fileName}
          </Box>
        ) : (
          <span style={{ color: "red" }}>Missing</span>
        )}
      </TableCell>
    </TableRow>
  );
}

function DropZone({ label, file, onDrop, onSelect, accept, icon }) {
  // IMPORTANT: ids should not contain weird characters; but we’ll keep yours stable
  const inputId = label;

  return (
    <Box
      onDrop={onDrop}
      onDragOver={(e) => e.preventDefault()}
      onClick={() => document.getElementById(inputId)?.click()}
      sx={{
        border: "2px dashed #666",
        p: 4,
        borderRadius: 2,
        textAlign: "center",
        mt: 2,
        cursor: "pointer",
        background: "#fafafa",
      }}
    >
      {icon}
      <Typography>{label}</Typography>

      {file && (
        <Typography mt={1} fontWeight="bold">
          {file.name}
        </Typography>
      )}

      <input
        id={inputId}
        type="file"
        accept={accept}
        style={{ display: "none" }}
        onChange={(e) => onSelect(e.target.files?.[0])}
      />
    </Box>
  );
}

export default UploadPage;
