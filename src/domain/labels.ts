import type { AssetType, InterfaceType } from './types';

const titleize = (s: string): string =>
  s
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

export const ASSET_TYPES: AssetType[] = [
  'secret_key',
  'certificate',
  'firmware',
  'sbom',
  'audit_log',
  'configuration',
  'personal_data',
  'source_code',
  'build_artifact',
  'device_identity',
  'patient_safety_function',
  'clinical_data',
  'service_tool',
  'manufacturing_test_result',
  'secure_boot_key',
  'calibration_data',
  'other',
];

export const INTERFACE_TYPES: InterfaceType[] = [
  'api',
  'usb',
  'web_ui',
  'admin_ui',
  'ci_cd',
  'network',
  'factory_network',
  'cloud_service',
  'file_import',
  'manual_operation',
  'service_port',
  'maintenance_tool',
  'hospital_network',
  'serial_debug',
  'firmware_update',
  'hl7_dicom',
  'device_pairing',
  'other',
];

export const assetTypeLabel = (t?: AssetType): string => (t ? titleize(t) : '—');
export const interfaceTypeLabel = (t?: InterfaceType): string => (t ? titleize(t) : '—');
export const titleizeLabel = titleize;
