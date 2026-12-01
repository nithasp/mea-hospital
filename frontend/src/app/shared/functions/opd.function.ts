import { OpdVisitStatusEnum } from "@shared/enums/appointment-status.enum";

export function getDoctorChangeStatus(visitStatus: string) {
	if (visitStatus === OpdVisitStatusEnum.CHECKED_IN || visitStatus === OpdVisitStatusEnum.NURSE_CHECKED_IN) {
		return "add-new";
	} else if (
		visitStatus === OpdVisitStatusEnum.FORWARD_TO_DOCTOR ||
		visitStatus === OpdVisitStatusEnum.DOCTOR_CHECKED_IN
	) {
		return "changelog";
	}
	return "";
}
