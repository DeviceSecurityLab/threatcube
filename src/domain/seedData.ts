import type {
  Asset,
  AssetInterfaceRelation,
  AssetType,
  InterfaceFlow,
  InterfaceType,
  ProjectSnapshot,
  RiskLevel,
  StrideCategory,
  ThreatCell,
  ThreatStatus,
} from './types';
import { generateStrideCells, isoNow } from './stride';
import { parseInteraction } from './risk';

// Stable seed timestamp so the demo is deterministic.
const SEED_TIME = '2026-01-01T00:00:00.000Z';

/** Project id of the bundled sample. Used to flag the demo in the UI. */
export const SEED_PROJECT_ID = 'project-seed';

interface AssetSeed {
  key: string;
  name: string;
  type: AssetType;
  criticality: Asset['criticality'];
  description: string;
  tags: string[];
}

interface InterfaceSeed {
  key: string;
  name: string;
  type: InterfaceType;
  trustBoundary?: string;
  description: string;
  tags: string[];
}

const ASSET_SEEDS: AssetSeed[] = [
  {
    key: 'device_id_key',
    name: 'Device identity private key',
    type: 'device_identity',
    criticality: 'critical',
    description: 'Per-device private key establishing the device cryptographic identity.',
    tags: ['pki', 'identity'],
  },
  {
    key: 'secure_boot_root',
    name: 'Secure boot public key hash / root of trust data',
    type: 'secure_boot_key',
    criticality: 'critical',
    description: 'Immutable root-of-trust hash anchoring the secure boot chain.',
    tags: ['secure-boot', 'root-of-trust'],
  },
  {
    key: 'firmware_image',
    name: 'Firmware image',
    type: 'firmware',
    criticality: 'high',
    description: 'Signed executable firmware running the imaging controller.',
    tags: ['firmware'],
  },
  {
    key: 'firmware_update_pkg',
    name: 'Firmware update package',
    type: 'build_artifact',
    criticality: 'high',
    description: 'Distributable signed update bundle delivered to field devices.',
    tags: ['firmware', 'update'],
  },
  {
    key: 'codesign_cert',
    name: 'Code signing certificate chain',
    type: 'certificate',
    criticality: 'critical',
    description: 'Certificate chain used to sign firmware and update packages.',
    tags: ['pki', 'code-signing'],
  },
  {
    key: 'patient_metadata',
    name: 'Patient-related image metadata',
    type: 'clinical_data',
    criticality: 'high',
    description: 'Metadata associated with captured surgical imaging studies.',
    tags: ['phi', 'clinical'],
  },
  {
    key: 'device_config',
    name: 'Device configuration',
    type: 'configuration',
    criticality: 'medium',
    description: 'Operational configuration parameters of the device.',
    tags: ['config'],
  },
  {
    key: 'calibration_data',
    name: 'Calibration data',
    type: 'calibration_data',
    criticality: 'high',
    description: 'Imaging calibration parameters affecting clinical output.',
    tags: ['calibration', 'safety'],
  },
  {
    key: 'provisioning_record',
    name: 'Manufacturing provisioning record',
    type: 'manufacturing_test_result',
    criticality: 'medium',
    description: 'Record of provisioning and factory test results per device.',
    tags: ['manufacturing'],
  },
  {
    key: 'service_credential',
    name: 'Service access credential',
    type: 'secret_key',
    criticality: 'high',
    description: 'Credential used by field service tooling to access the device.',
    tags: ['service', 'credential'],
  },
  {
    key: 'audit_log',
    name: 'Audit log',
    type: 'audit_log',
    criticality: 'medium',
    description: 'Local tamper-evident record of security-relevant events.',
    tags: ['audit', 'compliance'],
  },
  {
    key: 'sbom',
    name: 'SBOM',
    type: 'sbom',
    criticality: 'low',
    description: 'Software bill of materials for the device firmware.',
    tags: ['sbom', 'compliance'],
  },
  {
    key: 'safety_param',
    name: 'Safety-critical control parameter',
    type: 'patient_safety_function',
    criticality: 'critical',
    description: 'Parameter governing safety-relevant device behaviour.',
    tags: ['safety', 'clinical'],
  },
];

const INTERFACE_SEEDS: InterfaceSeed[] = [
  {
    key: 'fw_usb',
    name: 'Firmware update USB port',
    type: 'usb',
    trustBoundary: 'Physical / local',
    description: 'Offline firmware update via removable USB media.',
    tags: ['update', 'local'],
  },
  {
    key: 'fw_network',
    name: 'Firmware update over hospital network',
    type: 'firmware_update',
    trustBoundary: 'Hospital network',
    description: 'Networked firmware update delivery channel.',
    tags: ['update', 'network'],
  },
  {
    key: 'service_tool',
    name: 'Service maintenance tool connection',
    type: 'maintenance_tool',
    trustBoundary: 'Service / field',
    description: 'Field service maintenance tool interface.',
    tags: ['service'],
  },
  {
    key: 'provisioning_station',
    name: 'Manufacturing provisioning station',
    type: 'factory_network',
    trustBoundary: 'Manufacturing',
    description: 'Factory station provisioning device identity and config.',
    tags: ['manufacturing', 'provisioning'],
  },
  {
    key: 'factory_test_net',
    name: 'Factory test network',
    type: 'factory_network',
    trustBoundary: 'Manufacturing',
    description: 'Network used during factory test and validation.',
    tags: ['manufacturing'],
  },
  {
    key: 'hsm_signing',
    name: 'HSM-backed signing workflow',
    type: 'ci_cd',
    trustBoundary: 'Build / signing infrastructure',
    description: 'Signing workflow backed by a hardware security module.',
    tags: ['signing', 'pki'],
  },
  {
    key: 'secure_boot_path',
    name: 'Secure boot verification path',
    type: 'firmware_update',
    trustBoundary: 'Device internal',
    description: 'Boot-time verification chain enforcing root of trust.',
    tags: ['secure-boot'],
  },
  {
    key: 'hospital_net',
    name: 'Hospital network interface',
    type: 'hospital_network',
    trustBoundary: 'Hospital network',
    description: 'General hospital network connectivity.',
    tags: ['network'],
  },
  {
    key: 'dicom_export',
    name: 'DICOM image export',
    type: 'hl7_dicom',
    trustBoundary: 'Hospital network',
    description: 'Export of imaging studies via DICOM.',
    tags: ['dicom', 'clinical'],
  },
  {
    key: 'hl7_integration',
    name: 'HL7 / hospital system integration',
    type: 'hl7_dicom',
    trustBoundary: 'Hospital network',
    description: 'Integration with hospital information systems via HL7.',
    tags: ['hl7', 'clinical'],
  },
  {
    key: 'touch_panel',
    name: 'Local operator touch panel',
    type: 'manual_operation',
    trustBoundary: 'Local operator',
    description: 'On-device operator touch interface.',
    tags: ['operator', 'local'],
  },
  {
    key: 'service_vpn',
    name: 'Remote service VPN gateway',
    type: 'network',
    trustBoundary: 'Remote service',
    description: 'Remote maintenance access via VPN gateway.',
    tags: ['remote', 'service'],
  },
  {
    key: 'debug_uart',
    name: 'Debug UART / serial port',
    type: 'serial_debug',
    trustBoundary: 'Physical / debug',
    description: 'Hardware debug serial interface.',
    tags: ['debug', 'hardware'],
  },
  {
    key: 'audit_export',
    name: 'Audit log export function',
    type: 'file_import',
    trustBoundary: 'Local / export',
    description: 'Function to export audit logs for review.',
    tags: ['audit', 'export'],
  },
  {
    key: 'sbom_review',
    name: 'SBOM import / compliance review function',
    type: 'file_import',
    trustBoundary: 'Local / compliance',
    description: 'SBOM import and compliance review workflow.',
    tags: ['sbom', 'compliance'],
  },
];

interface RelationSeed {
  assetKey: string;
  interfaceKey: string;
  interaction: string;
  description?: string;
}

const RELATION_SEEDS: RelationSeed[] = [
  { assetKey: 'device_id_key', interfaceKey: 'provisioning_station', interaction: 'store' },
  { assetKey: 'device_id_key', interfaceKey: 'service_tool', interaction: 'verify' },
  { assetKey: 'secure_boot_root', interfaceKey: 'secure_boot_path', interaction: 'verify' },
  { assetKey: 'firmware_update_pkg', interfaceKey: 'fw_usb', interaction: 'transfer' },
  { assetKey: 'firmware_update_pkg', interfaceKey: 'fw_network', interaction: 'transfer' },
  { assetKey: 'firmware_image', interfaceKey: 'hsm_signing', interaction: 'sign' },
  { assetKey: 'codesign_cert', interfaceKey: 'hsm_signing', interaction: 'sign' },
  { assetKey: 'patient_metadata', interfaceKey: 'dicom_export', interaction: 'transfer' },
  { assetKey: 'device_config', interfaceKey: 'touch_panel', interaction: 'write' },
  { assetKey: 'device_config', interfaceKey: 'service_vpn', interaction: 'write' },
  { assetKey: 'calibration_data', interfaceKey: 'provisioning_station', interaction: 'write' },
  { assetKey: 'calibration_data', interfaceKey: 'service_tool', interaction: 'write' },
  { assetKey: 'provisioning_record', interfaceKey: 'factory_test_net', interaction: 'transfer' },
  { assetKey: 'service_credential', interfaceKey: 'service_tool', interaction: 'manage' },
  { assetKey: 'audit_log', interfaceKey: 'audit_export', interaction: 'read' },
  { assetKey: 'sbom', interfaceKey: 'sbom_review', interaction: 'read' },
  { assetKey: 'safety_param', interfaceKey: 'touch_panel', interaction: 'write' },
  { assetKey: 'safety_param', interfaceKey: 'service_tool', interaction: 'write' },
];

// Detailed example threats from spec.md section 10. Keyed by asset/interface/stride.
interface ThreatSeed {
  assetKey: string;
  interfaceKey: string;
  stride: StrideCategory;
  title: string;
  scenario: string;
  riskLevel: RiskLevel;
  existingControls: string;
  requiredMitigation: string;
  status: ThreatStatus;
}

const THREAT_SEEDS: ThreatSeed[] = [
  {
    assetKey: 'device_id_key',
    interfaceKey: 'provisioning_station',
    stride: 'spoofing',
    title: 'Rogue provisioning station injects unauthorized identity',
    scenario:
      'A rogue provisioning station impersonates an authorized factory station and injects an unauthorized device identity.',
    riskLevel: 'critical',
    existingControls:
      'Mutual authentication between provisioning station and device, HSM-backed key issuance, factory network segmentation.',
    requiredMitigation:
      'Bind provisioning authorization to station identity, operator role, device serial number, and signed production order.',
    status: 'in_review',
  },
  {
    assetKey: 'firmware_update_pkg',
    interfaceKey: 'fw_usb',
    stride: 'tampering',
    title: 'Offline update package modified before installation',
    scenario:
      'An attacker modifies an offline update package before installation through the USB update workflow.',
    riskLevel: 'critical',
    existingControls: 'Signed update package and secure boot verification.',
    requiredMitigation:
      'Enforce signature verification before unpacking, anti-rollback checks, and update package integrity logging.',
    status: 'mitigation_defined',
  },
  {
    assetKey: 'firmware_update_pkg',
    interfaceKey: 'fw_network',
    stride: 'denial_of_service',
    title: 'Malformed update requests block clinical operation',
    scenario:
      'Repeated malformed update requests or interrupted update sessions prevent normal clinical operation.',
    riskLevel: 'high',
    existingControls: 'Update mode requires local confirmation.',
    requiredMitigation:
      'Rate-limit update attempts, isolate update service, support safe rollback, and ensure the device remains clinically safe on update failure.',
    status: 'in_review',
  },
  {
    assetKey: 'service_credential',
    interfaceKey: 'service_tool',
    stride: 'elevation_of_privilege',
    title: 'Service session exceeds approved maintenance scope',
    scenario:
      'A service account or tool session gains privileges beyond the approved maintenance scope.',
    riskLevel: 'high',
    existingControls: 'Role-based service accounts.',
    requiredMitigation:
      'Implement least privilege, time-bound service tokens, command allow-listing, and session audit logging.',
    status: 'in_review',
  },
  {
    assetKey: 'patient_metadata',
    interfaceKey: 'dicom_export',
    stride: 'information_disclosure',
    title: 'Patient metadata exported to unintended destination',
    scenario:
      'Patient-related metadata is exported to an unintended destination on the hospital network.',
    riskLevel: 'high',
    existingControls: 'Configured DICOM destination list.',
    requiredMitigation:
      'Validate destination identity, restrict export targets, log disclosure events, and provide configurable metadata minimization.',
    status: 'in_review',
  },
  {
    assetKey: 'audit_log',
    interfaceKey: 'audit_export',
    stride: 'repudiation',
    title: 'Changes not attributable after log export or rotation',
    scenario:
      'Maintenance or configuration changes cannot be reliably attributed after log export or rotation.',
    riskLevel: 'medium',
    existingControls: 'Local audit log.',
    requiredMitigation:
      'Sign exported logs, include monotonic sequence numbers, and protect log time synchronization.',
    status: 'not_started',
  },
  {
    assetKey: 'calibration_data',
    interfaceKey: 'service_tool',
    stride: 'tampering',
    title: 'Incorrect calibration written during service',
    scenario:
      'Incorrect calibration parameters are written during service maintenance and affect device performance.',
    riskLevel: 'high',
    existingControls: 'Service procedure and operator training.',
    requiredMitigation:
      'Require signed calibration package, dual confirmation for safety-relevant parameters, and automatic plausibility checks.',
    status: 'in_review',
  },
  {
    assetKey: 'sbom',
    interfaceKey: 'sbom_review',
    stride: 'information_disclosure',
    title: 'SBOM reveals vulnerable dependencies',
    scenario:
      'The SBOM reveals component versions and known vulnerable dependencies to unauthorized users.',
    riskLevel: 'medium',
    existingControls: 'Local access only.',
    requiredMitigation:
      'Restrict SBOM access by role, separate public and internal SBOM views, and redact sensitive build metadata.',
    status: 'not_started',
  },
  {
    assetKey: 'safety_param',
    interfaceKey: 'touch_panel',
    stride: 'tampering',
    title: 'Operator changes safety parameter outside limits',
    scenario:
      'An unauthorized local operator changes a safety-relevant parameter outside approved clinical limits.',
    riskLevel: 'critical',
    existingControls: 'Basic operator role separation.',
    requiredMitigation:
      'Enforce parameter bounds, require privileged workflow for safety-critical settings, and log before/after values.',
    status: 'mitigation_defined',
  },
];

// Additional cells to nudge the distribution toward the demo target
// (Critical 5, High 8, Medium 10, Low 6). Keyed by asset/interface/stride.
interface DistroSeed {
  assetKey: string;
  interfaceKey: string;
  stride: StrideCategory;
  riskLevel: RiskLevel;
  status?: ThreatStatus;
}

const DISTRIBUTION_SEEDS: DistroSeed[] = [
  // bring critical to 5
  { assetKey: 'secure_boot_root', interfaceKey: 'secure_boot_path', stride: 'tampering', riskLevel: 'critical', status: 'in_review' },
  { assetKey: 'codesign_cert', interfaceKey: 'hsm_signing', stride: 'tampering', riskLevel: 'critical', status: 'in_review' },
  // high (we already have 4 from threat seeds -> add 4 => 8)
  { assetKey: 'device_id_key', interfaceKey: 'service_tool', stride: 'spoofing', riskLevel: 'high', status: 'in_review' },
  { assetKey: 'firmware_image', interfaceKey: 'hsm_signing', stride: 'tampering', riskLevel: 'high', status: 'mitigation_defined' },
  { assetKey: 'device_config', interfaceKey: 'service_vpn', stride: 'elevation_of_privilege', riskLevel: 'high', status: 'not_started' },
  { assetKey: 'safety_param', interfaceKey: 'service_tool', stride: 'tampering', riskLevel: 'high', status: 'in_review' },
  // medium (we already have 2 -> add 8 => 10)
  { assetKey: 'firmware_update_pkg', interfaceKey: 'fw_usb', stride: 'repudiation', riskLevel: 'medium' },
  { assetKey: 'firmware_update_pkg', interfaceKey: 'fw_network', stride: 'tampering', riskLevel: 'medium' },
  { assetKey: 'patient_metadata', interfaceKey: 'dicom_export', stride: 'tampering', riskLevel: 'medium' },
  { assetKey: 'device_config', interfaceKey: 'touch_panel', stride: 'tampering', riskLevel: 'medium' },
  { assetKey: 'calibration_data', interfaceKey: 'provisioning_station', stride: 'tampering', riskLevel: 'medium' },
  { assetKey: 'provisioning_record', interfaceKey: 'factory_test_net', stride: 'information_disclosure', riskLevel: 'medium' },
  { assetKey: 'service_credential', interfaceKey: 'service_tool', stride: 'spoofing', riskLevel: 'medium' },
  { assetKey: 'audit_log', interfaceKey: 'audit_export', stride: 'tampering', riskLevel: 'medium' },
  // low (6)
  { assetKey: 'sbom', interfaceKey: 'sbom_review', stride: 'tampering', riskLevel: 'low' },
  { assetKey: 'sbom', interfaceKey: 'sbom_review', stride: 'denial_of_service', riskLevel: 'low' },
  { assetKey: 'device_config', interfaceKey: 'touch_panel', stride: 'denial_of_service', riskLevel: 'low' },
  { assetKey: 'firmware_image', interfaceKey: 'hsm_signing', stride: 'repudiation', riskLevel: 'low' },
  { assetKey: 'provisioning_record', interfaceKey: 'factory_test_net', stride: 'denial_of_service', riskLevel: 'low' },
  { assetKey: 'audit_log', interfaceKey: 'audit_export', stride: 'denial_of_service', riskLevel: 'low' },
  // demonstrate a hidden-by-default not_applicable cell
  { assetKey: 'sbom', interfaceKey: 'sbom_review', stride: 'spoofing', riskLevel: 'not_assessed', status: 'not_applicable' },
];

const riskScoreForLevel: Record<RiskLevel, number> = {
  not_assessed: 0,
  low: 25,
  medium: 50,
  high: 75,
  critical: 95,
};

/** Build a fresh, deterministic sample project snapshot. */
export function buildSeedSnapshot(): ProjectSnapshot {
  const assets: Asset[] = ASSET_SEEDS.map((s) => ({
    id: `asset-${s.key}`,
    name: s.name,
    description: s.description,
    type: s.type,
    criticality: s.criticality,
    tags: s.tags,
    createdAt: SEED_TIME,
    updatedAt: SEED_TIME,
  }));

  const interfaces: InterfaceFlow[] = INTERFACE_SEEDS.map((s) => ({
    id: `iface-${s.key}`,
    name: s.name,
    description: s.description,
    type: s.type,
    trustBoundary: s.trustBoundary,
    tags: s.tags,
    createdAt: SEED_TIME,
    updatedAt: SEED_TIME,
  }));

  const relations: AssetInterfaceRelation[] = RELATION_SEEDS.map((s, i) => ({
    id: `rel-${i}`,
    assetId: `asset-${s.assetKey}`,
    interfaceId: `iface-${s.interfaceKey}`,
    interactionType: parseInteraction(s.interaction),
    description: s.description,
    createdAt: SEED_TIME,
    updatedAt: SEED_TIME,
  }));

  // Generate the six STRIDE cells per relation.
  let cells: ThreatCell[] = [];
  for (const relation of relations) {
    cells = cells.concat(generateStrideCells(relation, cells));
  }

  const cellKey = (assetKey: string, ifaceKey: string, stride: StrideCategory) =>
    `asset-${assetKey}|iface-${ifaceKey}|${stride}`;

  const cellMap = new Map<string, ThreatCell>();
  for (const c of cells) {
    cellMap.set(`${c.assetId}|${c.interfaceId}|${c.stride}`, c);
  }

  // Apply detailed threat seeds.
  for (const t of THREAT_SEEDS) {
    const key = cellKey(t.assetKey, t.interfaceKey, t.stride);
    const cell = cellMap.get(key);
    if (!cell) continue;
    cell.title = t.title;
    cell.scenario = t.scenario;
    cell.existingControls = t.existingControls;
    cell.requiredMitigation = t.requiredMitigation;
    cell.riskLevel = t.riskLevel;
    cell.riskScore = riskScoreForLevel[t.riskLevel];
    cell.status = t.status;
    cell.reviewer = 'Security Architect';
  }

  // Apply distribution seeds (only if not already a detailed threat).
  for (const d of DISTRIBUTION_SEEDS) {
    const key = cellKey(d.assetKey, d.interfaceKey, d.stride);
    const cell = cellMap.get(key);
    if (!cell || cell.title) continue;
    cell.riskLevel = d.riskLevel;
    cell.riskScore = riskScoreForLevel[d.riskLevel];
    if (d.status) cell.status = d.status;
  }

  return {
    meta: {
      id: SEED_PROJECT_ID,
      name: 'Embedded Medical Device Threat Model',
      description:
        'Network-connected endoscopic imaging processor / surgical imaging controller. Embedded Linux device used in a clinical environment and provisioned in a manufacturing line.',
      createdAt: SEED_TIME,
      updatedAt: SEED_TIME,
    },
    assets,
    interfaces,
    relations,
    cells,
    exportedAt: isoNow(),
    schemaVersion: 1,
  };
}
