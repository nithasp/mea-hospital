export function getStaffBulkImportEndpoint(organizationId: string): string {
	return `corp-company/${organizationId}/staffs/bulk-upload`;
}

export function getMassAddBulkImportEndpoint(organizationId: string): string {
	return `organizations/${organizationId}/patient-batches/bulk-import`;
}
