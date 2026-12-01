import { getLocalEndOfDay, getLocalStartOfDay, getUTCDateTime } from "@shared/functions/date.functions";

import { AnnouncementFormModel } from "../forms/announcement.form";
import { IDeletableEntity } from "../interfaces/base/IBase";
import { IAnnouncementDepartment } from "../interfaces/http/IAnnouncement";

export class AnnouncementPayload {
	id: string | null;
	organizationIdUlid: string;
	title: string;
	description: string;
	isPopUpAnnouncement: boolean;
	isScheduled: boolean;
	startDate: string;
	endDate: string;
	institutions: IDeletableEntity<string, string>;
	departments: IDeletableEntity<IAnnouncementDepartment, string>;
	roles: IDeletableEntity<string, string>;
	sendToAllInstitutions: boolean;
	sendToAllDepartments: boolean;
	sendToAllRoles: boolean;

	static mapFromFormData(formData: AnnouncementFormModel): AnnouncementPayload {
		const payload = new AnnouncementPayload();
		payload.id = formData.idUlid;
		payload.title = formData.title as string;
		payload.description = formData.desc as string;
		payload.isPopUpAnnouncement = formData.isAnnouncementAsPop as boolean;
		payload.isScheduled = formData.isScheduledFor as boolean;
		payload.startDate = getUTCDateTime(getLocalStartOfDay(formData?.startDate as string));
		payload.endDate = getUTCDateTime(getLocalEndOfDay(formData?.endDate as string));
		payload.institutions = {
			items: formData.institution as string[],
			deletedItems: formData.institutionDeletedId as string[]
		};
		payload.departments = {
			items: formData.departmentPayloadObj as IAnnouncementDepartment[],
			deletedItems: formData.departmentDeletedId as string[]
		};
		payload.roles = {
			items: formData.rolePayloadObj as string[],
			deletedItems: formData.roleDeletedId as string[]
		};
		payload.sendToAllInstitutions = formData.sendToAllInstitutions;
		payload.sendToAllDepartments = formData.sendToAllDepartments;
		payload.sendToAllRoles = formData.sendToAllRoles;
		return payload;
	}
}
