// src/ReportDetailsPage.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Typography,
  CircularProgress,
  Paper,
  Grid,
  Button,
  Divider,
  Stack,
  Chip,
  Alert,
} from "@mui/material";

import MapIcon from "@mui/icons-material/Map";
import DownloadIcon from "@mui/icons-material/Download";
import RoomIcon from "@mui/icons-material/Room";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

import { useNavigate, useParams } from "react-router-dom";

// --------------------------------------------------
const SurveyTag = ({ type }) => {
  if (!type) return <Chip label="Unknown" size="small" />;
  const color = type.toLowerCase() === "intersection" ? "error" : "primary";
  return <Chip label={type} size="small" color={color} />;
};

// --------------------------------------------------
function ReportDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // --------------------------------------------------
  const loadReport = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/reports/${id}`);
      setReport(res.data);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to load report");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, [id]);

  // --------------------------------------------------
  const downloadFile = async (which) => {
    try {
      const res = await axios.get(
        `/api/download/${id}?which=${which}`
      );
      window.open(res.data.url, "_blank");
    } catch (err) {
      console.error(err);
      alert("Download failed");
    }
  };

  // --------------------------------------------------
  if (loading) {
    return (
      <Box p={4} textAlign="center">
        <CircularProgress />
      </Box>
    );
  }

  if (errorMsg) {
    return (
      <Box p={4}>
        <Alert severity="error">{errorMsg}</Alert>
        <Box mt={2}>
          <Button onClick={() => navigate("/reports")}>
            Back to Reports
          </Button>
        </Box>
      </Box>
    );
  }

  if (!report) {
    return (
      <Box p={4} textAlign="center">
        <Typography variant="h5">Report not found</Typography>
      </Box>
    );
  }

  const hasGPS =
    Number.isFinite(report.lat) && Number.isFinite(report.lng);

  // --------------------------------------------------
  return (
    <Box p={4}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h4" color="primary">
          Report Details
        </Typography>

        <Button
          startIcon={<ArrowBackIcon />}
          variant="outlined"
          onClick={() => navigate("/reports")}
        >
          Back to Reports
        </Button>
      </Stack>

      <Box mt={3} />

      <Paper sx={{ p: 3 }}>
        <Grid container spacing={3}>
          {/* LEFT */}
          <Grid item xs={12} md={6}>
            <Typography variant="h6">Summary</Typography>
            <Divider sx={{ mb: 2 }} />

            <Stack spacing={1.5}>
              <Typography>
                <b>Survey Type:</b> <SurveyTag type={report.survey_type} />
              </Typography>
              <Typography><b>Job ID:</b> {report.job_name || "N/A"}</Typography>
              <Typography><b>Site:</b> {report.site_number || "N/A"}</Typography>
              <Typography><b>Client:</b> {report.client_name || "N/A"}</Typography>
              <Typography><b>Street:</b> {report.street_name || "N/A"}</Typography>
              <Typography><b>Suburb:</b> {report.suburb || "N/A"}</Typography>
              <Typography><b>Start Date:</b> {report.start_date || "N/A"}</Typography>
              <Typography><b>End Date:</b> {report.end_date || "N/A"}</Typography>
              <Typography><b>Speed Limit:</b> {report.speed_limit || "N/A"}</Typography>

              <Typography>
                <b>Location Description:</b><br />
                {report.location_desc || "N/A"}
              </Typography>

              <Typography>
                <b>Directions:</b> {report.directions || "N/A"}
              </Typography>
            </Stack>
          </Grid>

          {/* RIGHT */}
          <Grid item xs={12} md={6}>
            <Typography variant="h6">GPS & Files</Typography>
            <Divider sx={{ mb: 2 }} />

            <Stack spacing={1.5}>
              <Typography><b>Latitude:</b> {report.lat ?? "N/A"}</Typography>
              <Typography><b>Longitude:</b> {report.lng ?? "N/A"}</Typography>

              {hasGPS && (
                <Stack direction="row" spacing={2}>
                  <Button
                    variant="contained"
                    startIcon={<RoomIcon />}
                    onClick={() =>
                      window.open(
                        `https://www.google.com/maps?q=${report.lat},${report.lng}`,
                        "_blank"
                      )
                    }
                  >
                    Open in Google Maps
                  </Button>

                  <Button
                    variant="outlined"
                    startIcon={<MapIcon />}
                    onClick={() => navigate(`/map?id=${report.id}`)}
                  >
                    View on Map
                  </Button>
                </Stack>
              )}

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6">Downloads</Typography>

              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={() => downloadFile("summary")}
              >
                Download Summary Sheet
              </Button>

              {report.full_report ? (
                <Button
                  variant="outlined"
                  color="secondary"
                  startIcon={<DownloadIcon />}
                  onClick={() => downloadFile("full")}
                >
                  Download Full Report
                </Button>
              ) : (
                <Typography color="error">
                  Full report not uploaded.
                </Typography>
              )}
            </Stack>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
}

export default ReportDetailsPage;

