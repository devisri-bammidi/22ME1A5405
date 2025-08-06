import React, { useState } from "react";
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Alert,
} from "@mui/material";
import "../styles/URL.css";

const DEFAULT_VALIDITY = 30;

function generateShortcode(existing) {
  let code;
  do {
    code = Math.random().toString(36).substring(2, 8);
  } while (existing.has(code));
  return code;
}

function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export default function URLShortener() {
  const [url, setUrl] = useState("");
  const [validity, setValidity] = useState("");
  const [shortcode, setShortcode] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  // Load existing shortcodes from localStorage for uniqueness check
  const existingCodes = new Set(
    JSON.parse(localStorage.getItem("shortenedURLs") || "[]").map((item) => item.short)
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    setResult(null);
    setError("");

    // Validation
    if (!isValidUrl(url)) {
      setError("Enter a valid URL.");
      return;
    }

    let mins = validity ? Number(validity) : DEFAULT_VALIDITY;
    if (validity && (!Number.isInteger(mins) || mins <= 0)) {
      setError("Validity should be a positive integer.");
      return;
    }

    if (shortcode && !/^[a-zA-Z0-9]{3,12}$/.test(shortcode)) {
      setError("Shortcode must be 3-12 alphanumeric characters.");
      return;
    }

    // Shortcode uniqueness check
    let c = shortcode || generateShortcode(existingCodes);
    if (existingCodes.has(c)) {
      setError("Shortcode already exists. Please choose another.");
      return;
    }

    // Save new shortened URL entry in localStorage
    const expiryDate = new Date(Date.now() + mins * 60000).toISOString();
    const newEntry = { original: url, short: c, expiresAt: expiryDate };
    const saved = JSON.parse(localStorage.getItem("shortenedURLs") || "[]");
    saved.push(newEntry);
    localStorage.setItem("shortenedURLs", JSON.stringify(saved));

    setResult({
      url,
      short: c,
      expires: new Date(expiryDate).toLocaleString(),
    });

    // Clear form inputs
    setUrl("");
    setValidity("");
    setShortcode("");
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Paper elevation={5} className="url-paper" sx={{ padding: 3 }}>
        <Typography variant="h4" gutterBottom color="primary" align="center" sx={{ fontWeight: "bold" }}>
          URL Shortener
        </Typography>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                label="Long URL"
                fullWidth
                size="small"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
                error={Boolean(error && error.includes("URL"))}
                helperText={error && error.includes("URL") ? error : ""}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                label="Validity (minutes)"
                type="number"
                fullWidth
                size="small"
                value={validity}
                inputProps={{ min: 1 }}
                placeholder={`Default: ${DEFAULT_VALIDITY}`}
                onChange={(e) => setValidity(e.target.value)}
                error={Boolean(error && error.includes("Validity"))}
                helperText={error && error.includes("Validity") ? error : ""}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                label="Custom Shortcode"
                fullWidth
                size="small"
                value={shortcode}
                placeholder="Optional"
                onChange={(e) => setShortcode(e.target.value)}
                error={Boolean(error && error.includes("Shortcode"))}
                helperText={error && error.includes("Shortcode") ? error : ""}
              />
            </Grid>
            <Grid item xs={12}>
              <Button type="submit" variant="contained" color="primary" fullWidth sx={{ fontWeight: "bold" }}>
                Shorten URL
              </Button>
            </Grid>
          </Grid>
        </form>

        {result && (
          <Paper elevation={1} className="result-box" sx={{ mt: 3, p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Shortened Link
            </Typography>
            <a
              href={`/${result.short}`}
              target="_blank"
              rel="noopener noreferrer"
              className="short-link"
              style={{ wordBreak: "break-word" }}
            >
              http://localhost:3000/{result.short}
            </a>
            <Typography>
              Original: <b>{result.url}</b>
            </Typography>
            <Typography>
              Valid Until: <b>{result.expires}</b>
            </Typography>
          </Paper>
        )}

        {!result && error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Paper>
    </Container>
  );
}
