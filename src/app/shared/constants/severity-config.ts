import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

export const SEVERITY_ENUM_CONFIG = {
	NORMAL: {
		label: "Normal",
		status: StatusEnum.success,
		icon: "priority-normal"
	},
	URGENT: {
		label: "Urgent",
		status: StatusEnum.danger,
		icon: "priority-urgent"
	},
	EMERGENCY: {
		label: "Emergency",
		status: StatusEnum.error,
		icon: "priority-emergency"
	}
};
