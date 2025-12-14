import React from "react";
import { useNavigate } from "react-router-dom";
import { Box, Button, Typography, Paper } from "@mui/material";

export default function Home() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #fcfffeff, #bdc2c1ff)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        p: 4,
      }}
    >
      <Paper
        elevation={8}
        sx={{
          p: 6,
          maxWidth: 650,
          width: "100%",
          textAlign: "center",
          borderRadius: 4,
          background: "rgba(255,255,255,0.9)",
        }}
      >
        {/* TITLE */}
        <Typography
          variant="h3"
          gutterBottom
          sx={{ fontWeight: "bold", color: "#0c004dff" }}
        >
          Matrix Visual Portal
        </Typography>

        <Typography variant="h6" sx={{ mb: 4, color: "#004d40" }}>
          Upload, visualise and manage all of your traffic survey reports in one place.
        </Typography>

        {/* BUTTONS */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            mt: 3,
          }}
        >
          <Button
            variant="contained"
            size="large"
            sx={{
              py: 1.5,
              background: "#00796b",
              "&:hover": { background: "#00695c" },
            }}
            onClick={() => navigate("/upload")}
          >
            Upload Excel Report
          </Button>

          <Button
            variant="contained"
            size="large"
            sx={{
              py: 1.5,
              background: "#021a88ff",
              "&:hover": { background: "#e3ebe3ff" },
            }}
            onClick={() => navigate("/map")}
          >
            View Map
          </Button>

          <Button
            variant="contained"
            size="large"
            sx={{
              py: 1.5,
              background: "#6a1b9a",
              "&:hover": { background: "#4a148c" },
            }}
            onClick={() => navigate("/reports")}
          >
            View Reports
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}
