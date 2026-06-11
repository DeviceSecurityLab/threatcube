// Core domain model for ThreatCube.
// See spec.md section 5.

export type AssetType =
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

export type Criticality = 'low' | 'medium' | 'high' | 'critical';

export interface Asset {
  id: string;
  name: string;
  description?: string;
  type?: AssetType;
  criticality: Criticality;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export type InterfaceType =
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

export interface InterfaceFlow {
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
}

export type InteractionType =
  | 'read'
  | 'write'
  | 'transfer'
  | 'execute'
  | 'sign'
  | 'verify'
  | 'manage'
  | 'store';

export interface AssetInterfaceRelation {
  id: string;
  assetId: string;
  interfaceId: string;
  interactionType: InteractionType;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export type StrideCategory =
  | 'spoofing'
  | 'tampering'
  | 'repudiation'
  | 'information_disclosure'
  | 'denial_of_service'
  | 'elevation_of_privilege';

export type RiskLevel = 'not_assessed' | 'low' | 'medium' | 'high' | 'critical';

export type ThreatStatus =
  | 'not_started'
  | 'in_review'
  | 'mitigation_defined'
  | 'accepted'
  | 'closed'
  | 'not_applicable';

export interface ThreatCell {
  id: string;
  assetId: string;
  interfaceId: string;
  relationId: string;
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
}

export interface ProjectMeta {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

// Full serialisable project snapshot used for JSON import/export.
export interface ProjectSnapshot {
  meta: ProjectMeta;
  assets: Asset[];
  interfaces: InterfaceFlow[];
  relations: AssetInterfaceRelation[];
  cells: ThreatCell[];
  exportedAt: string;
  schemaVersion: number;
}
