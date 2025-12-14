// src/theme.js
import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#003366", // dark Matrix blue
    },
    secondary: {
      main: "#00bfff", // light Matrix blue
    },
    background: {
      default: "#f4f7fb",
      paper: "#ffffff",
    },
  },
  typography: {
    fontFamily: "'Roboto', 'Helvetica', 'Arial', sans-serif",
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        colorPrimary: {
          backgroundColor: "#003366",
        },
      },
    },
  },
});

export default theme;
