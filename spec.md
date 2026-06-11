# ThreatCube MVP Specification for Codex

## 1. Product Concept

Build a local-first web application named **ThreatCube**.

ThreatCube supports threat modeling by visualizing and editing a 4-dimensional STRIDE analysis model:

```text
Asset × Interface / Data Flow × STRIDE × Risk Level
```

The core idea is to move beyond the common 2D STRIDE matrix and help users analyze threats from three structural dimensions, while using color and size to represent risk.

```text
X-axis: Asset
Y-axis: Interface / Data Flow
Z-axis: STRIDE category
Color: Risk level
Size: Risk score or priority
Shape / opacity: status
```

The application should be especially useful for embedded medical devices, product security, manufacturing environments, service workflows, PKI, secure boot, and firmware/code-signing workflows.

## 2. Target Users

Primary users:

- Product security engineers for embedded medical devices
- Cybersecurity architects
- Threat modeling facilitators
- Embedded software / firmware security teams
- Medical device manufacturing security teams
- Service and maintenance security teams
- PKI / code-signing infrastructure owners

The tool should feel lighter than enterprise threat modeling platforms and more structured than Excel.

## 3. MVP Goals

The MVP must allow users to:

1. Register assets.
2. Register interfaces or data flows.
3. Define relationships between assets and interfaces.
4. Automatically generate STRIDE analysis cells only for relevant Asset × Interface pairs.
5. Visualize cells in a rotatable 3D cube.
6. Color cells by risk level.
7. Click a cell and edit threat details in a side panel.
8. Filter the cube by asset, interface, STRIDE category, risk level, and status.
9. Export the analysis to Markdown, JSON, and CSV.
10. Store data locally first.

## 4. Recommended Tech Stack

Use the following stack unless there is a strong reason not to:

```text
Frontend: React + Vite + TypeScript
3D View: Three.js or React Three Fiber
State Management: Zustand
UI Components: Tailwind CSS + shadcn/ui if convenient
Local Storage: IndexedDB via Dexie.js
Export: client-side Markdown / JSON / CSV generation
Testing: Vitest + React Testing Library
Linting: ESLint + Prettier
```

This should be a browser-based local-first app. No backend is required for the MVP.

## 5. Core Domain Model

### 5.1 Asset

```ts
type Asset = {
  id: string;
  name: string;
  description?: string;
  type?: AssetType;
  criticality: 'low' | 'medium' | 'high' | 'critical';
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

type AssetType =
  | 'secret_key'
  | 'certificate'
  | 'firmware'
  | 'sbom'
  | 'audit_log'
  | 'configuration'
  | 'personal_data'
  | 'source_code'
  | 'build_artifact'
  | 'device_identity'
  | 'patient_safety_function'
  | 'clinical_data'
  | 'service_tool'
  | 'manufacturing_test_result'
  | 'secure_boot_key'
  | 'calibration_data'
  | 'other';
```

### 5.2 Interface / Data Flow

```ts
type InterfaceFlow = {
  id: string;
  name: string;
  description?: string;
  type?: InterfaceType;
  trustBoundary?: string;
  source?: string;
  destination?: string;
  protocol?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

type InterfaceType =
  | 'api'
  | 'usb'
  | 'web_ui'
  | 'admin_ui'
  | 'ci_cd'
  | 'network'
  | 'factory_network'
  | 'cloud_service'
  | 'file_import'
  | 'manual_operation'
  | 'service_port'
  | 'maintenance_tool'
  | 'hospital_network'
  | 'serial_debug'
  | 'firmware_update'
  | 'hl7_dicom'
  | 'device_pairing'
  | 'other';
```

### 5.3 Asset-Interface Relationship

Only relationships that matter should generate STRIDE cells.

```ts
type AssetInterfaceRelation = {
  id: string;
  assetId: string;
  interfaceId: string;
  interactionType: 'read' | 'write' | 'transfer' | 'execute' | 'sign' | 'verify' | 'manage' | 'store';
  description?: string;
  createdAt: string;
  updatedAt: string;
};
```

### 5.4 Threat Cell

```ts
type StrideCategory =
  | 'spoofing'
  | 'tampering'
  | 'repudiation'
  | 'information_disclosure'
  | 'denial_of_service'
  | 'elevation_of_privilege';

type RiskLevel = 'not_assessed' | 'low' | 'medium' | 'high' | 'critical';

type ThreatStatus =
  | 'not_started'
  | 'in_review'
  | 'mitigation_defined'
  | 'accepted'
  | 'closed'
  | 'not_applicable';

type ThreatCell = {
  id: string;
  assetId: string;
  interfaceId: string;
  stride: StrideCategory;
  title?: string;
  scenario?: string;
  impact?: string;
  existingControls?: string;
  requiredMitigation?: string;
  riskLevel: RiskLevel;
  riskScore?: number;
  status: ThreatStatus;
  reviewer?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};
```

## 6. STRIDE Generation Logic

When a user creates an AssetInterfaceRelation, generate six ThreatCell records:

```text
Spoofing
Tampering
Repudiation
Information Disclosure
Denial of Service
Elevation of Privilege
```

Default values:

```ts
riskLevel: 'not_assessed'
status: 'not_started'
```

Do not generate duplicate cells if they already exist.

If a relationship is deleted, ask the user whether to:

1. Keep existing threat cells as archived records.
2. Delete related threat cells.

For the MVP, implement soft deletion or keep them and mark as `not_applicable`.

## 7. 3D Visualization Requirements

### 7.1 Axes

Use a 3D coordinate system:

```text
X-axis: Assets
Y-axis: Interfaces / Data Flows
Z-axis: STRIDE categories
```

Each ThreatCell appears as a 3D object at the coordinate:

```text
(asset index, interface index, stride index)
```

### 7.2 Cell Appearance

Use visual encoding:

```text
Risk level -> color
Risk score -> size
Status -> shape / opacity / outline
```

Suggested risk colors:

```text
not_assessed: gray
low: blue or green
medium: yellow / orange
high: red
critical: dark red / purple
```

Suggested status encoding:

```text
not_started: low opacity
in_review: outlined / pulsing
mitigation_defined: cube
accepted: sphere with check marker if possible
closed: smaller or muted
not_applicable: transparent / hidden by default
```

Keep accessibility in mind. Do not rely on color alone; show legends and labels.

### 7.3 Interactions

The 3D view must support:

- Rotate
- Pan
- Zoom
- Hover tooltip
- Click cell to open editor
- Click axis label to filter
- Reset camera
- Toggle labels
- Toggle grid

### 7.4 Tooltip

On hover, show:

```text
Asset: <name>
Interface: <name>
STRIDE: <category>
Risk: <level>
Status: <status>
Title: <title or empty>
```

### 7.5 Side Panel Editor

Clicking a cell opens a right-side editor with:

- Asset name
- Interface name
- STRIDE category
- Threat title
- Threat scenario
- Impact
- Existing controls
- Required mitigation
- Risk level
- Risk score
- Status
- Reviewer
- Notes
- Save button

Autosave is acceptable, but the MVP should at least have explicit Save.

## 8. Main Screens

### 8.1 Dashboard

Show summary cards:

```text
Assets: count
Interfaces: count
Threat cells: count
High/Critical risks: count
Not assessed: count
In review: count
```

Show quick filters:

```text
High risk only
Not assessed only
In review only
By asset
By interface
By STRIDE
```

### 8.2 Asset Management

CRUD screen for assets.

Fields:

- Name
- Description
- Type
- Criticality
- Tags

### 8.3 Interface Management

CRUD screen for interfaces / data flows.

Fields:

- Name
- Description
- Type
- Trust boundary
- Source
- Destination
- Protocol
- Tags

### 8.4 Relationship Management

Screen to connect assets and interfaces.

Example UI:

```text
Asset: Secret Key
Interface: CI/CD Signing API
Interaction: sign
Description: Build pipeline requests firmware signing
```

After saving, generate the six STRIDE cells.

### 8.5 Threat Cube View

Main 3D analysis screen.

Layout:

```text
+----------------------------------------------------+
| Toolbar / Filters                                  |
+-------------------------------+--------------------+
|                               |                    |
|  3D Threat Cube               |  Cell Editor       |
|                               |                    |
+-------------------------------+--------------------+
```

### 8.6 Table View

Provide a non-3D fallback table.

Columns:

```text
Asset | Interface | STRIDE | Title | Risk | Status | Reviewer | Updated
```

This is important because users will still need efficient review and bulk editing.

### 8.7 Export Screen

Export formats:

- JSON: full project data
- CSV: flat threat cell table
- Markdown: readable report

## 9. Markdown Export Format

Generate a Markdown report like this:

```md
# ThreatCube Report

## Summary

- Assets: 10
- Interfaces: 12
- Threat cells: 240
- High/Critical risks: 8
- Not assessed: 35

## High and Critical Risks

| Asset | Interface | STRIDE | Risk | Status | Threat |
|---|---|---|---|---|---|
| Secret Key | CI/CD Signing API | Spoofing | High | In Review | Unauthorized signing request |

## Threat Details

### Secret Key × CI/CD Signing API × Spoofing

- Risk: High
- Status: In Review
- Scenario: ...
- Impact: ...
- Existing Controls: ...
- Required Mitigation: ...
- Notes: ...
```

## 10. Sample Seed Data

Include a sample project for an embedded medical device demonstration.

The sample should not look like a generic web application. It should represent a connected medical device with embedded firmware, secure boot, service maintenance, hospital connectivity, manufacturing provisioning, and regulated auditability.

### Sample Project

```text
Project name: Embedded Medical Device Threat Model
Device example: Network-connected endoscopic imaging processor / surgical imaging controller
Context: Embedded Linux device used in a clinical environment and provisioned in a manufacturing line
```

### Assets

```text
- Device identity private key
- Secure boot public key hash / root of trust data
- Firmware image
- Firmware update package
- Code signing certificate chain
- Patient-related image metadata
- Device configuration
- Calibration data
- Manufacturing provisioning record
- Service access credential
- Audit log
- SBOM
- Safety-critical control parameter
```

### Interfaces / Data Flows

```text
- Firmware update USB port
- Firmware update over hospital network
- Service maintenance tool connection
- Manufacturing provisioning station
- Factory test network
- HSM-backed signing workflow
- Secure boot verification path
- Hospital network interface
- DICOM image export
- HL7 / hospital system integration
- Local operator touch panel
- Remote service VPN gateway
- Debug UART / serial port
- Audit log export function
- SBOM import / compliance review function
```

### Asset-Interface Relations

```text
Device identity private key × Manufacturing provisioning station × store/manage
Device identity private key × Service maintenance tool connection × verify/manage
Secure boot public key hash / root of trust data × Secure boot verification path × verify
Firmware update package × Firmware update USB port × transfer/execute
Firmware update package × Firmware update over hospital network × transfer/execute
Firmware image × HSM-backed signing workflow × sign
Code signing certificate chain × HSM-backed signing workflow × sign/manage
Patient-related image metadata × DICOM image export × transfer
Device configuration × Local operator touch panel × read/write
Device configuration × Remote service VPN gateway × read/write
Calibration data × Manufacturing provisioning station × write
Calibration data × Service maintenance tool connection × read/write
Manufacturing provisioning record × Factory test network × transfer/store
Service access credential × Service maintenance tool connection × manage
Audit log × Audit log export function × read/transfer
SBOM × SBOM import / compliance review function × read/store
Safety-critical control parameter × Local operator touch panel × read/write
Safety-critical control parameter × Service maintenance tool connection × read/write
```

### Example Threats

```text
Device identity private key × Manufacturing provisioning station × Spoofing
A rogue provisioning station impersonates an authorized factory station and injects an unauthorized device identity.
Risk: Critical
Existing controls: Mutual authentication between provisioning station and device, HSM-backed key issuance, factory network segmentation.
Required mitigation: Bind provisioning authorization to station identity, operator role, device serial number, and signed production order.

Firmware update package × Firmware update USB port × Tampering
An attacker modifies an offline update package before installation through the USB update workflow.
Risk: Critical
Existing controls: Signed update package and secure boot verification.
Required mitigation: Enforce signature verification before unpacking, anti-rollback checks, and update package integrity logging.

Firmware update package × Firmware update over hospital network × Denial of Service
Repeated malformed update requests or interrupted update sessions prevent normal clinical operation.
Risk: High
Existing controls: Update mode requires local confirmation.
Required mitigation: Rate-limit update attempts, isolate update service, support safe rollback, and ensure the device remains clinically safe on update failure.

Service access credential × Service maintenance tool connection × Elevation of Privilege
A service account or tool session gains privileges beyond the approved maintenance scope.
Risk: High
Existing controls: Role-based service accounts.
Required mitigation: Implement least privilege, time-bound service tokens, command allow-listing, and session audit logging.

Patient-related image metadata × DICOM image export × Information Disclosure
Patient-related metadata is exported to an unintended destination on the hospital network.
Risk: High
Existing controls: Configured DICOM destination list.
Required mitigation: Validate destination identity, restrict export targets, log disclosure events, and provide configurable metadata minimization.

Audit log × Audit log export function × Repudiation
Maintenance or configuration changes cannot be reliably attributed after log export or rotation.
Risk: Medium
Existing controls: Local audit log.
Required mitigation: Sign exported logs, include monotonic sequence numbers, and protect log time synchronization.

Calibration data × Service maintenance tool connection × Tampering
Incorrect calibration parameters are written during service maintenance and affect device performance.
Risk: High
Existing controls: Service procedure and operator training.
Required mitigation: Require signed calibration package, dual confirmation for safety-relevant parameters, and automatic plausibility checks.

Secure boot public key hash / root of trust data × Debug UART / serial port × Tampering
Debug access is abused to alter boot configuration or bypass secure boot assumptions.
Risk: Critical
Existing controls: Debug port disabled in production.
Required mitigation: Fuse/lock debug access for production units, verify production state at boot, and record debug enablement events.

SBOM × SBOM import / compliance review function × Information Disclosure
The SBOM reveals component versions and known vulnerable dependencies to unauthorized users.
Risk: Medium
Existing controls: Local access only.
Required mitigation: Restrict SBOM access by role, separate public and internal SBOM views, and redact sensitive build metadata.

Safety-critical control parameter × Local operator touch panel × Tampering
An unauthorized local operator changes a safety-relevant parameter outside approved clinical limits.
Risk: Critical
Existing controls: Basic operator role separation.
Required mitigation: Enforce parameter bounds, require privileged workflow for safety-critical settings, and log before/after values.
```

### Demo Risk Distribution

Use this distribution for seed data so that the 3D cube looks meaningful:

```text
Critical: 5 cells
High: 8 cells
Medium: 10 cells
Low: 6 cells
Not assessed: remaining generated cells
Not applicable: hide by default
```

## 11. Suggested File Structure

```text
src/
  app/
    App.tsx
    routes.tsx
  components/
    layout/
    ui/
    cube/
      ThreatCubeCanvas.tsx
      ThreatCellMesh.tsx
      AxisLabels.tsx
      CubeLegend.tsx
      CameraControls.tsx
    editor/
      ThreatCellEditor.tsx
    tables/
      ThreatCellTable.tsx
  domain/
    types.ts
    stride.ts
    risk.ts
    seedData.ts
  store/
    useProjectStore.ts
  db/
    dexie.ts
    repositories.ts
  export/
    exportMarkdown.ts
    exportCsv.ts
    exportJson.ts
  pages/
    DashboardPage.tsx
    AssetsPage.tsx
    InterfacesPage.tsx
    RelationsPage.tsx
    CubePage.tsx
    TablePage.tsx
    ExportPage.tsx
  tests/
```

## 12. Implementation Tasks for Codex

### Phase 1: Project Setup

- Create a React + Vite + TypeScript project.
- Add Tailwind CSS.
- Add Zustand.
- Add Dexie.js.
- Add React Three Fiber and Drei, or plain Three.js.
- Add Vitest.
- Configure ESLint and Prettier.

### Phase 2: Domain and Storage

- Implement domain types.
- Implement Dexie schema.
- Implement CRUD repositories.
- Implement seed data import.
- Implement Zustand project store.

### Phase 3: CRUD Screens

- Implement Asset Management screen.
- Implement Interface Management screen.
- Implement Relationship Management screen.
- Generate STRIDE cells when a relation is created.

### Phase 4: Table and Filtering

- Implement ThreatCell table.
- Implement filters by asset, interface, STRIDE, risk, and status.
- Implement inline or side-panel editing.

### Phase 5: 3D Threat Cube

- Implement 3D coordinate mapping.
- Render one object per ThreatCell.
- Encode risk level by color.
- Encode risk score by size.
- Implement hover tooltip.
- Implement click-to-edit behavior.
- Add axis labels and legend.
- Add camera reset.

### Phase 6: Export

- Implement JSON export.
- Implement CSV export.
- Implement Markdown report export.

### Phase 7: Polish

- Add sample project loading.
- Add empty states.
- Add confirmation dialogs.
- Add basic responsive layout.
- Add unit tests for STRIDE generation and export functions.

## 13. Acceptance Criteria

The MVP is complete when:

- A user can create assets and interfaces.
- A user can connect an asset to an interface.
- Six STRIDE cells are generated for each relationship.
- The 3D cube shows those cells.
- Cell color changes according to risk level.
- A user can click a cell and edit threat details.
- Filters work.
- Table view works.
- Markdown, CSV, and JSON exports work.
- Data persists locally after browser refresh.

## 14. Non-Goals for MVP

Do not implement these in the first version:

- Multi-user collaboration
- Cloud backend
- Authentication
- AI-generated threats
- Enterprise SSO
- Full DFD editor
- Permission model
- Audit log backend
- Jira integration
- IriusRisk integration

These can be considered after the MVP validates the concept.

## 15. Future Enhancements

Potential future features:

- AI-assisted threat suggestion
- DFD import
- Mermaid export
- Threat pattern library
- Embedded medical device profile
- IEC 81001-5-1 / FDA cybersecurity profile
- IEC 62443 manufacturing profile
- PKI / code-signing profile
- Secure boot / firmware update profile
- Service maintenance profile
- Review workflow
- Evidence attachment
- Git-based project storage
- Local encrypted project file
- Browser PWA support
- Risk heatmap view
- 2D slice view of the 3D cube
- Compare two model versions

## 16. UX Principle

The 3D cube should be used primarily as a navigation and discovery interface, not as the only editing method.

Users should be able to switch between:

```text
3D Cube View: see structure, hotspots, and missing analysis
Table View: review and edit efficiently
Report View: communicate results
```

## 17. Product Positioning

ThreatCube is not just an Excel replacement.

It is a visual threat modeling workspace for analyzing:

```text
What asset is exposed,
through which interface,
to which STRIDE threat,
and at what risk level.
```

Suggested tagline:

> See threats Excel cannot show.

Alternative tagline:

> Visualize Asset × Interface × STRIDE risk in 3D.
