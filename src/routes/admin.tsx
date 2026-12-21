import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin")({
  component: AdminTest,
});

function AdminTest() {
  return <div style={{ padding: "2rem", fontSize: "1.5rem" }}>Admin Page Test</div>;
}
