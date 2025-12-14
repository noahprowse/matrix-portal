// src/MapPage.js
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";

import {
  Box,
  CircularProgress,
  Typography,
  Alert,
  Card,
  CardContent,
  Divider,
  TextField,
  MenuItem,
  IconButton,
  Tooltip,
  Button,
  Stack,
} from "@mui/material";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

import RoomIcon from "@mui/icons-material/Room";
import RefreshIcon from "@mui/icons-material/Refresh";
import DownloadIcon from "@mui/icons-material/Download";
import MapIcon from "@mui/icons-material/Map";
import InfoIcon from "@mui/icons-material/Info";

// -----------------------------------------------------
// Fix Leaflet icons
// -----------------------------------------------------
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// -----------------------------------------------------
function FitToReports({ reports, focusId }) {
  const map = useMap();

  useEffect(() => {
    if (!reports.length) return;

    if (focusId) {
      const r = reports.find((x) => String(x.id) === String(focusId));
      if (r && Number.isFinite(r.lat) && Number.isFinite(r.lng)) {
        map.setView([r.lat, r.lng], 16);
        return;
      }
    }

    const bounds = reports
      .filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lng))
      .map((r) => [r.lat, r.lng]);

    if (bounds.length) {
      map.fitBounds(bounds, { padding: [80, 80] });
    }
  }, [reports, focusId, map]);

  return null;
}

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

// -----------------------------------------------------
function MapPage() {
  const navigate = useNavigate();
  const focusId = useQuery().get("id");

  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [searchText, setSearchText] = useState("");
  const [clientFilter, setClientFilter] = useState("all");
  const [suburbFilter, setSuburbFilter] = useState("all");
  const [startFilter, setStartFilter] = useState("");
  const [endFilter, setEndFilter] = useState("");

  // -----------------------------------------------------
  const loadReports = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/reports");

      const gpsReports = res.data.filter(
        (r) => Number.isFinite(r.lat) && Number.isFinite(r.lng)
      );

      setReports(gpsReports);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setErrorMsg("Cannot reach backend");
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  // -----------------------------------------------------
  const clientOptions = useMemo(
    () => [...new Set(reports.map((r) => r.client_name).filter(Boolean))].sort(),
    [reports]
  );

  const suburbOptions = useMemo(
    () => [...new Set(reports.map((r) => r.suburb).filter(Boolean))].sort(),
    [reports]
  );

  // -----------------------------------------------------
  useEffect(() => {
    let data = [...reports];

    if (searchText) {
      const s = searchText.toLowerCase();
      data = data.filter((r) =>
        [
          r.job_name,
          r.site_number,
          r.client_name,
          r.suburb,
          r.street_name,
        ]
          .join(" ")
          .toLowerCase()
          .includes(s)
      );
    }

    if (clientFilter !== "all")
      data = data.filter((r) => r.client_name === clientFilter);

    if (suburbFilter !== "all")
      data = data.filter((r) => r.suburb === suburbFilter);

    if (startFilter)
      data = data.filter((r) => r.start_date && r.start_date >= startFilter);

    if (endFilter)
      data = data.filter((r) => r.start_date && r.start_date <= endFilter);

    setFilteredReports(data);
  }, [
    reports,
    searchText,
    clientFilter,
    suburbFilter,
    startFilter,
    endFilter,
  ]);

  // -----------------------------------------------------
  const downloadSummary = async (id) => {
    try {
      const res = await axios.get(`/api/download/${id}?which=summary`);
      window.open(res.data.url, "_blank");
    } catch {
      alert("Download failed");
    }
  };

  // -----------------------------------------------------
  return (
    <Box p={3} sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Typography variant="h4" color="primary" mb={2}>
        Report Map
      </Typography>

      {loading && <CircularProgress />}
      {errorMsg && <Alert severity="error">{errorMsg}</Alert>}

      {!loading && !errorMsg && (
        <MapContainer
          center={[-27.47, 153.02]}
          zoom={10}
          style={{ height: "75vh", width: "100%" }}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <FitToReports reports={filteredReports} focusId={focusId} />

          {filteredReports.map((r) => (
            <Marker key={r.id} position={[r.lat, r.lng]}>
              <Popup>
                <Typography variant="subtitle2">
                  {r.job_name} — Site {r.site_number}
                </Typography>

                <Stack direction="row" spacing={1} mt={1}>
                  <IconButton onClick={() => navigate(`/report/${r.id}`)}>
                    <InfoIcon />
                  </IconButton>

                  <IconButton
                    onClick={() =>
                      window.open(
                        `https://www.google.com/maps?q=${r.lat},${r.lng}`,
                        "_blank"
                      )
                    }
                  >
                    <MapIcon />
                  </IconButton>

                  <IconButton onClick={() => downloadSummary(r.id)}>
                    <DownloadIcon />
                  </IconButton>
                </Stack>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      )}
    </Box>
  );
}

export default MapPage;
