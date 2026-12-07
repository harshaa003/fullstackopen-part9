import { SyntheticEvent, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";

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
  const [entryType, setEntryType] =
    useState<EntryWithoutId["type"]>("HealthCheck");
  const [healthCheckRating, setHealthCheckRating] = useState("0");
  const [dischargeDate, setDischargeDate] = useState("");
  const [dischargeCriteria, setDischargeCriteria] = useState("");
  const [employerName, setEmployerName] = useState("");
  const [sickLeaveStartDate, setSickLeaveStartDate] = useState("");
  const [sickLeaveEndDate, setSickLeaveEndDate] = useState("");
  const [diagnosisCodes, setDiagnosisCodes] = useState("");

  const parsedRating =
    healthCheckRating.trim().length > 0
      ? Number(healthCheckRating)
      : Number.NaN;

  const handleSubmit = async (event: SyntheticEvent) => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    if (!description.trim() || !date.trim() || !specialist.trim()) {
      onValidationError(
        "Description, date, and specialist are required."
      );
      return;
    }

    if (
      entryType === "HealthCheck" &&
      (!Number.isInteger(parsedRating) || parsedRating < 0 || parsedRating > 3)
    ) {
      onValidationError("Healthcheck rating must be an integer from 0 to 3.");
      return;
    }

    if (entryType === "Hospital" && (!dischargeDate.trim() || !dischargeCriteria.trim())) {
      onValidationError("Discharge date and criteria are required.");
      return;
    }

    if (entryType === "OccupationalHealthcare" && !employerName.trim()) {
      onValidationError("Employer name is required.");
      return;
    }

    const hasSickLeaveStartDate = sickLeaveStartDate.trim().length > 0;
    const hasSickLeaveEndDate = sickLeaveEndDate.trim().length > 0;
    if (
      entryType === "OccupationalHealthcare" &&
      hasSickLeaveStartDate !== hasSickLeaveEndDate
    ) {
      onValidationError("Provide both sick leave dates or neither.");
      return;
    }

    const parsedCodes = diagnosisCodes
      .split(",")
      .map((code) => code.trim())
      .filter((code) => code.length > 0);

    const commonFields = {
      description: description.trim(),
      date: date.trim(),
      specialist: specialist.trim(),
      ...(parsedCodes.length > 0 ? { diagnosisCodes: parsedCodes } : {}),
    };

    let entryPayload: EntryWithoutId;
    switch (entryType) {
      case "HealthCheck":
        entryPayload = {
          ...commonFields,
          type: "HealthCheck",
          healthCheckRating: parsedRating as HealthCheckRating,
        };
        break;
      case "Hospital":
        entryPayload = {
          ...commonFields,
          type: "Hospital",
          discharge: {
            date: dischargeDate.trim(),
            criteria: dischargeCriteria.trim(),
          },
        };
        break;
      case "OccupationalHealthcare":
        entryPayload = {
          ...commonFields,
          type: "OccupationalHealthcare",
          employerName: employerName.trim(),
          ...(hasSickLeaveStartDate && hasSickLeaveEndDate
            ? {
                sickLeave: {
                  startDate: sickLeaveStartDate.trim(),
                  endDate: sickLeaveEndDate.trim(),
                },
              }
            : {}),
        };
        break;
    }

    onValidationError(null);
    const success = await onSubmit(entryPayload);
    if (success) {
      setDescription("");
      setDate("");
      setSpecialist("");
      setEntryType("HealthCheck");
      setHealthCheckRating("0");
      setDischargeDate("");
      setDischargeCriteria("");
      setEmployerName("");
      setSickLeaveStartDate("");
      setSickLeaveEndDate("");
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
        Add a new {entryType} entry
      </Typography>
      {error && (
        <Alert severity="error" sx={{ marginBottom: 2 }}>
          {error}
        </Alert>
      )}
      <form onSubmit={(e) => void handleSubmit(e)}>
        <TextField
          select
          label="Entry type"
          fullWidth
          margin="dense"
          value={entryType}
          onChange={({ target }) => {
            if (
              target.value === "HealthCheck" ||
              target.value === "Hospital" ||
              target.value === "OccupationalHealthcare"
            ) {
              setEntryType(target.value);
            }
          }}
        >
          <MenuItem value="HealthCheck">HealthCheck</MenuItem>
          <MenuItem value="Hospital">Hospital</MenuItem>
          <MenuItem value="OccupationalHealthcare">
            OccupationalHealthcare
          </MenuItem>
        </TextField>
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
        {entryType === "HealthCheck" && (
          <TextField
            label="Healthcheck rating"
            helperText="Enter an integer from 0 to 3"
            type="number"
            slotProps={{ htmlInput: { step: "any" } }}
            fullWidth
            margin="dense"
            value={healthCheckRating}
            onChange={({ target }) => setHealthCheckRating(target.value)}
          />
        )}
        {entryType === "Hospital" && (
          <>
            <TextField
              label="Discharge date"
              fullWidth
              margin="dense"
              value={dischargeDate}
              onChange={({ target }) => setDischargeDate(target.value)}
            />
            <TextField
              label="Discharge criteria"
              fullWidth
              margin="dense"
              value={dischargeCriteria}
              onChange={({ target }) => setDischargeCriteria(target.value)}
            />
          </>
        )}
        {entryType === "OccupationalHealthcare" && (
          <>
            <TextField
              label="Employer name"
              fullWidth
              margin="dense"
              value={employerName}
              onChange={({ target }) => setEmployerName(target.value)}
            />
            <TextField
              label="Sick leave start date"
              helperText="Optional; provide both start and end dates"
              fullWidth
              margin="dense"
              value={sickLeaveStartDate}
              onChange={({ target }) => setSickLeaveStartDate(target.value)}
            />
            <TextField
              label="Sick leave end date"
              fullWidth
              margin="dense"
              value={sickLeaveEndDate}
              onChange={({ target }) => setSickLeaveEndDate(target.value)}
            />
          </>
        )}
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
