import { PriorityIcon } from "@shared/enums/priority.enum";
import { SeverityEnum } from "@shared/enums/severityEnum";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

export function getSeverityStatusColor(status: SeverityEnum): Status {
	switch (status) {
		case SeverityEnum.NORMAL:
			return StatusEnum.cyan;
		case SeverityEnum.URGENCY:
			return StatusEnum.danger;
		case SeverityEnum.EMERGENCY:
			return StatusEnum.error;
		case SeverityEnum.MILD:
			return StatusEnum.primary;
		case SeverityEnum.MODERATE:
			return StatusEnum.yellow;
		case SeverityEnum.SEVERE:
			return StatusEnum.error;
		case SeverityEnum.FATAL:
			return StatusEnum.error;
		default:
			return StatusEnum.none;
	}
}

export function getSeverityStatusIcon(status: SeverityEnum): string {
	switch (status) {
		case SeverityEnum.NORMAL:
			return PriorityIcon.NORMAL;
		case SeverityEnum.URGENCY:
			return PriorityIcon.URGENT;
		case SeverityEnum.EMERGENCY:
			return PriorityIcon.EMERGENCY;
		default:
			return PriorityIcon.NORMAL;
	}
}
