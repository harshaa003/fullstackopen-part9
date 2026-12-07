import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { Alert, Box, Button, CircularProgress, Typography } from "@mui/material";
import { Female, Male, Transgender } from "@mui/icons-material";

import { Diagnosis, Entry, EntryWithoutId, Gender, Patient } from "../../types";
import patientService from "../../services/patients";
import EntryDetails from "./EntryDetails";
import AddEntryForm from "./AddEntryForm";

const GenderIcon = ({ gender }: { gender: Gender }) => {
  switch (gender) {
    case Gender.Male:
      return <Male aria-label="male" />;
    case Gender.Female:
      return <Female aria-label="female" />;
    case Gender.Other:
      return <Transgender aria-label="other" />;
    default:
      return null;
  }
};

interface Props {
  diagnoses: Diagnosis[];
}

const PatientPage = ({ diagnoses }: Props) => {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showEntryForm, setShowEntryForm] = useState<boolean>(false);
  const [entryError, setEntryError] = useState<string | null>(null);
  const [submittingEntry, setSubmittingEntry] = useState<boolean>(false);

  useEffect(() => {
    if (!id) {
      setError("Patient ID is missing");
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setShowEntryForm(false);
    setEntryError(null);

    const fetchPatient = async () => {
      try {
        const fetchedPatient = await patientService.getById(id);
        if (!cancelled) {
          setPatient(fetchedPatient);
        }
      } catch (e: unknown) {
        if (!cancelled) {
          if (axios.isAxiosError(e)) {
            const responseError = e.response?.data?.error;
            if (typeof responseError === "string" && responseError.trim().length > 0) {
              setError(responseError);
            } else if (e.response?.status === 404) {
              setError("Patient not found");
            } else {
              setError(e.message || "Failed to fetch patient details");
            }
          } else {
            setError("Failed to fetch patient details");
          }
          setPatient(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchPatient();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const submitNewEntry = async (values: EntryWithoutId): Promise<boolean> => {
    if (!id || submittingEntry) {
      return false;
    }

    setEntryError(null);
    setSubmittingEntry(true);

    try {
      const addedEntry = await patientService.createEntry(id, values);
      setPatient((prev) =>
        prev
          ? {
              ...prev,
              entries: prev.entries ? [...prev.entries, addedEntry] : [addedEntry],
            }
          : prev
      );
      setShowEntryForm(false);
      return true;
    } catch (e: unknown) {
      if (axios.isAxiosError(e)) {
        const responseError = e.response?.data?.error;
        if (typeof responseError === "string" && responseError.trim().length > 0) {
          setEntryError(responseError);
        } else if (typeof e.response?.data === "string" && e.response.data.trim().length > 0) {
          setEntryError(e.response.data);
        } else {
          setEntryError(e.message || "Failed to add entry");
        }
      } else {
        setEntryError("Failed to add entry");
      }
      return false;
    } finally {
      setSubmittingEntry(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, marginTop: 2 }}>
        <CircularProgress size={24} />
        <Typography>Loading patient details...</Typography>
      </Box>
    );
  }

  if (error || !patient) {
    return (
      <Box sx={{ marginTop: 2 }}>
        <Alert severity="error" sx={{ marginBottom: 2 }}>
          {error ?? "Patient not found"}
        </Alert>
        <Button component={Link} to="/" variant="outlined">
          Back to patient list
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h5" component="h2" sx={{ display: "flex", alignItems: "center", gap: 1, marginBottom: 1.5 }}>
        {patient.name}
        <GenderIcon gender={patient.gender} />
      </Typography>
      {patient.ssn && <Typography>ssn: {patient.ssn}</Typography>}
      {patient.dateOfBirth && <Typography>date of birth: {patient.dateOfBirth}</Typography>}
      <Typography>gender: {patient.gender}</Typography>
      <Typography>occupation: {patient.occupation}</Typography>

      <Typography variant="h6" sx={{ marginTop: 2.5, marginBottom: 1 }}>
        entries
      </Typography>
      {showEntryForm ? (
        <AddEntryForm
          diagnoses={diagnoses}
          onSubmit={submitNewEntry}
          onCancel={() => {
            setShowEntryForm(false);
            setEntryError(null);
          }}
          submitting={submittingEntry}
          error={entryError}
          onValidationError={setEntryError}
        />
      ) : (
        <Button
          variant="contained"
          sx={{ marginBottom: 2 }}
          onClick={() => {
            setEntryError(null);
            setShowEntryForm(true);
          }}
        >
          Add New Entry
        </Button>
      )}
      {patient.entries && patient.entries.length > 0 ? (
        patient.entries.map((entry: Entry) => (
          <Box
            key={entry.id}
            sx={{
              border: "1px solid #ccc",
              borderRadius: 1,
              padding: 1.5,
              marginBottom: 1.5,
            }}
          >
            <Typography>{entry.date}</Typography>
            <Typography>
              <em>{entry.description}</em>
            </Typography>
            <EntryDetails entry={entry} />
            {entry.diagnosisCodes && entry.diagnosisCodes.length > 0 && (
              <ul>
                {entry.diagnosisCodes.map((code) => {
                  const diagnosis = diagnoses.find((d) => d.code === code);
                  return (
                    <li key={code}>
                      {code}
                      {diagnosis ? ` ${diagnosis.name}` : ""}
                    </li>
                  );
                })}
              </ul>
            )}
            <Typography>diagnose by {entry.specialist}</Typography>
          </Box>
        ))
      ) : (
        <Typography color="text.secondary">No entries</Typography>
      )}

      <Button component={Link} to="/" variant="outlined" sx={{ marginTop: 3 }}>
        Back to patient list
      </Button>
    </Box>
  );
};

export default PatientPage;
