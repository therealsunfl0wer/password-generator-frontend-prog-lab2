import React, { useState } from "react";
import {
  CssBaseline,
  Container,
  Paper,
  TextField,
  Slider,
  Button,
  Stack,
  Typography,
  Box,
  FormGroup,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import {
  stringRandom,
  iteratorTimeout,
} from "password-generator-frontend-prog-lab2";

const App = () => {
  const [password, setPassword] = useState("");
  const [passwordLength, setPasswordLength] = useState(16);
  const [isGenerating, setIsGenerating] = useState(false);

  const [charCategories, setCharCategories] = useState({
    lowercase: true,
    uppercase: true,
    numbers: true,
    symbols: true,
  });

  const getCharacterSet = () => {
    let chars = "";
    if (charCategories.lowercase) chars += "abcdefghijklmnopqrstuvwxyz";
    if (charCategories.uppercase) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (charCategories.numbers) chars += "0123456789";
    if (charCategories.symbols) chars += "!@#$%^&*()-_=+[]{};:'\",.<>?/\\|`~";
    return chars;
  };

  // preventing user from unchecking every single category
  const hasSelectedCategories = () => {
    return Object.values(charCategories).some((selected) => selected);
  };

  const generatePassword = () => {
    if (isGenerating) return;

    setIsGenerating(true);
    setPassword("");
    const characterSet = getCharacterSet();
    const generator = stringRandom(passwordLength, characterSet);

    // update UI on each iteration
    const uiIterator = {
      next() {
        const result = generator.next();
        if (!result.done) {
          setPassword(result.value);
        }
        return result;
      },
      [Symbol.iterator]() {
        return this;
      },
    };

    iteratorTimeout(uiIterator, passwordLength * 0.1, 50);

    // this is incorrect on so many levels one cannot comprehend the jankiness of this approach
    // this should be replaced with a Promise
    setTimeout(() => {
      setIsGenerating(false);
    }, passwordLength * 100 + 100); // Slightly longer than the iterator timeout
  };

  // event must remain in the handle function https://mui.com/material-ui/react-slider/
  const handleLengthChange = (e, newValue) => {
    if (isGenerating) return;
    setPasswordLength(newValue);
  };

  const handleCategoryChange = (category) => {
    if (isGenerating) return;

    // prevent unselecting if it's the last selected category
    const newCategories = {
      ...charCategories,
      [category]: !charCategories[category],
    };
    const wouldHaveNoCategories = !Object.values(newCategories).some(
      (selected) => selected,
    );

    if (wouldHaveNoCategories) {
      return;
    }

    setCharCategories(newCategories);
  };

  const copyToClipboard = async () => {
    if (password) {
      await navigator.clipboard.writeText(password);
    }
  };

  return (
    <>
      <CssBaseline />
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Password Generator
          </Typography>

          <Stack spacing={3}>
            <Box sx={{ display: "flex", gap: 1 }}>
              <TextField
                fullWidth
                label="Generated Password"
                value={password}
                input={{
                  readOnly: true,
                }}
                variant="outlined"
              />
              <Button
                variant="outlined"
                onClick={copyToClipboard}
                disabled={!password}
              >
                Copy
              </Button>
            </Box>

            <Box>
              <Typography gutterBottom>
                Password Length: <strong>{passwordLength}</strong>
              </Typography>
              <Slider
                value={passwordLength}
                onChange={handleLengthChange}
                min={8}
                max={32}
                step={1}
                marks
                valueLabelDisplay="auto"
                disabled={isGenerating}
              />
            </Box>

            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Character Categories
              </Typography>
              <FormGroup>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={charCategories.lowercase}
                      onChange={() => handleCategoryChange("lowercase")}
                      disabled={
                        isGenerating ||
                        (charCategories.lowercase &&
                          !Object.values({
                            ...charCategories,
                            lowercase: false,
                          }).some((selected) => selected))
                      }
                    />
                  }
                  label="Lowercase (a-z)"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={charCategories.uppercase}
                      onChange={() => handleCategoryChange("uppercase")}
                      disabled={
                        isGenerating ||
                        (charCategories.uppercase &&
                          !Object.values({
                            ...charCategories,
                            uppercase: false,
                          }).some((selected) => selected))
                      }
                    />
                  }
                  label="Uppercase (A-Z)"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={charCategories.numbers}
                      onChange={() => handleCategoryChange("numbers")}
                      disabled={
                        isGenerating ||
                        (charCategories.numbers &&
                          !Object.values({
                            ...charCategories,
                            numbers: false,
                          }).some((selected) => selected))
                      }
                    />
                  }
                  label="Numbers (0-9)"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={charCategories.symbols}
                      onChange={() => handleCategoryChange("symbols")}
                      disabled={
                        isGenerating ||
                        (charCategories.symbols &&
                          !Object.values({
                            ...charCategories,
                            symbols: false,
                          }).some((selected) => selected))
                      }
                    />
                  }
                  label="Symbols (!@#$...)"
                />
              </FormGroup>
            </Box>

            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={generatePassword}
              disabled={isGenerating || !hasSelectedCategories()}
            >
              {isGenerating ? "Generating..." : "Generate Password"}
            </Button>
          </Stack>
        </Paper>
      </Container>
    </>
  );
};

export default App;
