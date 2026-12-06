import { SyntheticEvent, useState } from "react";
import { Alert, Box, Button, Grid, TextField, Typography } from "@mui/material";

import { EntryWithoutId, HealthCheckRating } from "../../types";

interface Props {
  onSubmit: (values: EntryWithoutId) => Promise<boolean>;
  onCancel: () => void;
  submitting: boolean;
  error: string | null;
  onValidationError: (message: string | null) => void;
}

const AddEntryForm = ({
  onSubmit,
  onCancel,
  submitting,
  error,
  onValidationError,
}: Props) => {
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [specialist, setSpecialist] = useState("");
  const [healthCheckRating, setHealthCheckRating] = useState("0");
  const [diagnosisCodes, setDiagnosisCodes] = useState("");

  const handleSubmit = async (event: SyntheticEvent) => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    if (
      !description.trim() ||
      !date.trim() ||
      !specialist.trim() ||
      !healthCheckRating.trim()
    ) {
      onValidationError(
        "Description, date, specialist, and healthcheck rating are required."
      );
      return;
    }

    onValidationError(null);

    const parsedCodes = diagnosisCodes
      .split(",")
      .map((code) => code.trim())
      .filter((code) => code.length > 0);

    const parsedRating = Number(healthCheckRating.trim());

    const entryPayload: EntryWithoutId = {
      type: "HealthCheck",
      description: description.trim(),
      date: date.trim(),
      specialist: specialist.trim(),
      healthCheckRating: parsedRating as HealthCheckRating,
      ...(parsedCodes.length > 0 ? { diagnosisCodes: parsedCodes } : {}),
    };

    const success = await onSubmit(entryPayload);
    if (success) {
      setDescription("");
      setDate("");
      setSpecialist("");
      setHealthCheckRating("0");
      setDiagnosisCodes("");
    }
  };

  return (
    <Box
      sx={{
        border: "1px dashed #999",
        borderRadius: 1,
        padding: 2,
        marginY: 2,
      }}
    >
      <Typography variant="h6" sx={{ marginBottom: 1.5 }}>
        Add a new HealthCheck entry
      </Typography>
      {error && (
        <Alert severity="error" sx={{ marginBottom: 2 }}>
          {error}
        </Alert>
      )}
      <form onSubmit={(e) => void handleSubmit(e)}>
        <TextField
          label="Description"
          fullWidth
          margin="dense"
          value={description}
          onChange={({ target }) => setDescription(target.value)}
        />
        <TextField
          label="Date"
          placeholder="YYYY-MM-DD"
          fullWidth
          margin="dense"
          value={date}
          onChange={({ target }) => setDate(target.value)}
        />
        <TextField
          label="Specialist"
          fullWidth
          margin="dense"
          value={specialist}
          onChange={({ target }) => setSpecialist(target.value)}
        />
        <TextField
          label="Healthcheck rating"
          helperText="0 = Healthy, 1 = Low risk, 2 = High risk, 3 = Critical risk"
          fullWidth
          margin="dense"
          value={healthCheckRating}
          onChange={({ target }) => setHealthCheckRating(target.value)}
        />
        <TextField
          label="Diagnosis codes"
          placeholder="Comma-separated codes, e.g. S62.5, Z57.1"
          fullWidth
          margin="dense"
          value={diagnosisCodes}
          onChange={({ target }) => setDiagnosisCodes(target.value)}
        />

        <Grid container justifyContent="space-between" sx={{ marginTop: 2 }}>
          <Grid size="auto">
            <Button
              type="button"
              variant="contained"
              color="error"
              onClick={onCancel}
              disabled={submitting}
            >
              Cancel
            </Button>
          </Grid>
          <Grid size="auto">
            <Button type="submit" variant="contained" disabled={submitting}>
              Add
            </Button>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};

export default AddEntryForm;
