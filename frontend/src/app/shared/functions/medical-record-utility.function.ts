import { MedicalRecordDocStatusEnum, MedicalRecordStatusEnum } from "@shared/enums/medical-record-doc-status.enum";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

export function getMedicalRecordStatusColor(status: MedicalRecordDocStatusEnum): StatusEnum {
	switch (status) {
		case MedicalRecordDocStatusEnum.PENDING_APPROVAL:
			return StatusEnum.primary;
		case MedicalRecordDocStatusEnum.REQUEST_CANCELLED:
			return StatusEnum.danger;
		case MedicalRecordDocStatusEnum.REJECTED:
			return StatusEnum.error;
		case MedicalRecordDocStatusEnum.PENDING_RECEIVED:
			return StatusEnum.primary;
		case MedicalRecordDocStatusEnum.RECEIVED:
			return StatusEnum.active;
		case MedicalRecordDocStatusEnum.RETURN_OVER_DUE:
			return StatusEnum.danger;
		default:
			return StatusEnum.primary;
	}
}

export function getMedicalRecordStatusColorV2(status: MedicalRecordStatusEnum): StatusEnum {
	switch (status) {
		case MedicalRecordStatusEnum.ACTIVE:
			return StatusEnum.cyan;
		case MedicalRecordStatusEnum.RETURNED:
			return StatusEnum.success;
		case MedicalRecordStatusEnum.RECEIVED:
			return StatusEnum.success;
		case MedicalRecordStatusEnum.LOST:
			return StatusEnum.error;
		case MedicalRecordStatusEnum.REJECTED:
			return StatusEnum.error;
		case MedicalRecordStatusEnum.APPROVED:
			return StatusEnum.primary;
		default:
			return StatusEnum.neutral;
	}
}
