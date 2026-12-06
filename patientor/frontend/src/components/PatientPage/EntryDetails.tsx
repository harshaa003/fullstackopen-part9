import { Box, Typography } from "@mui/material";
import { Favorite, LocalHospital, MedicalServices, Work } from "@mui/icons-material";

import {
  Entry,
  HealthCheckEntry,
  HealthCheckRating,
  HospitalEntry,
  OccupationalHealthcareEntry,
} from "../../types";

const assertNever = (value: never): never => {
  throw new Error(
    `Unhandled discriminated union member: ${JSON.stringify(value)}`
  );
};

const getHealthCheckRatingDisplay = (
  rating: HealthCheckRating
): { color: string; label: string } => {
  switch (rating) {
    case HealthCheckRating.Healthy:
      return { color: "green", label: "Healthy" };
    case HealthCheckRating.LowRisk:
      return { color: "#e6c200", label: "Low risk" };
    case HealthCheckRating.HighRisk:
      return { color: "orange", label: "High risk" };
    case HealthCheckRating.CriticalRisk:
      return { color: "red", label: "Critical risk" };
    default:
      return assertNever(rating);
  }
};

const HospitalEntryDetails = ({ entry }: { entry: HospitalEntry }) => (
  <Box sx={{ marginY: 0.5 }}>
    <Typography sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
      <LocalHospital fontSize="small" aria-label="Hospital" />
      Hospital
    </Typography>
    <Typography>
      Discharge: {entry.discharge.date} — {entry.discharge.criteria}
    </Typography>
  </Box>
);

const OccupationalHealthcareEntryDetails = ({
  entry,
}: {
  entry: OccupationalHealthcareEntry;
}) => (
  <Box sx={{ marginY: 0.5 }}>
    <Typography sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
      <Work fontSize="small" aria-label="Occupational healthcare" />
      Employer: {entry.employerName}
    </Typography>
    {entry.sickLeave && (
      <Typography>
        Sick leave: {entry.sickLeave.startDate} – {entry.sickLeave.endDate}
      </Typography>
    )}
  </Box>
);

const HealthCheckEntryDetails = ({ entry }: { entry: HealthCheckEntry }) => {
  const { color, label } = getHealthCheckRatingDisplay(entry.healthCheckRating);

  return (
    <Box sx={{ marginY: 0.5 }}>
      <Typography sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <MedicalServices fontSize="small" aria-label="Health check" />
        Health check
      </Typography>
      <Typography sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <Favorite fontSize="small" sx={{ color }} aria-label={label} />
        Health check rating: {entry.healthCheckRating} ({label})
      </Typography>
    </Box>
  );
};

const EntryDetails = ({ entry }: { entry: Entry }) => {
  switch (entry.type) {
    case "Hospital":
      return <HospitalEntryDetails entry={entry} />;
    case "OccupationalHealthcare":
      return <OccupationalHealthcareEntryDetails entry={entry} />;
    case "HealthCheck":
      return <HealthCheckEntryDetails entry={entry} />;
    default:
      return assertNever(entry);
  }
};

export default EntryDetails;
