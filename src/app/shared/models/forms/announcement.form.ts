import { FormControl, Validators } from "@angular/forms";

import { IAnnouncementDepartment } from "../interfaces/http/IAnnouncement";
import { AnnouncementViewModel } from "../view/announcement.view";

interface IAnnouncementForm {
	idUlid: FormControl<string | null> | string | null;
	title: FormControl<string | null> | string | null;
	desc: FormControl<string | null> | string | null;
	institution: FormControl<string[] | null> | string[] | null;
	institutionDeletedId: FormControl<string[] | null> | string[] | null;
	institutionName: FormControl<string[] | null> | string[] | null;
	department: FormControl<string[] | null> | string[] | null;
	departmentDeletedId: FormControl<string[] | null> | string[] | null;
	departmentPayloadObj: FormControl<IAnnouncementDepartment[] | null> | IAnnouncementDepartment[] | null;
	departmentName: FormControl<string[] | null> | string[] | null;
	role: FormControl<string[] | null> | string[] | null;
	roleDeletedId: FormControl<string[] | null> | string[] | null;
	roleName: FormControl<string[] | null> | string[] | null;
	rolePayloadObj: FormControl<string[] | null> | string[] | null;
	isAnnouncementAsPop: FormControl<boolean | null> | boolean | null;
	isScheduledFor: FormControl<boolean | null> | boolean | null;
	startDate: FormControl<string | null> | string | null;
	endDate: FormControl<string | null> | string | null;
	sendToAllInstitutions: FormControl<boolean | null> | boolean | null;
	sendToAllDepartments: FormControl<boolean | null> | boolean | null;
	sendToAllRoles: FormControl<boolean | null> | boolean | null;
}

export class AnnouncementForm implements IAnnouncementForm {
	idUlid = new FormControl<string | null>(null);
	title = new FormControl<string | null>(null, { validators: [Validators.required] });
	desc = new FormControl<string | null>(null, { validators: [Validators.required] });
	institution = new FormControl<string[] | null>(null);
	institutionDeletedId = new FormControl<string[] | null>(null);
	institutionName = new FormControl<string[] | null>(null);
	department = new FormControl<string[] | null>(null);
	departmentDeletedId = new FormControl<string[] | null>(null);
	departmentName = new FormControl<string[] | null>(null);
	departmentPayloadObj = new FormControl<IAnnouncementDepartment[] | null>(null);
	role = new FormControl<string[] | null>(null);
	roleDeletedId = new FormControl<string[] | null>(null);
	roleName = new FormControl<string[] | null>(null);
	rolePayloadObj = new FormControl<string[] | null>(null);
	isAnnouncementAsPop = new FormControl<boolean | null>(false);
	isScheduledFor = new FormControl<boolean | null>(false);
	startDate = new FormControl<string | null>(null);
	endDate = new FormControl<string | null>(null);
	sendToAllInstitutions = new FormControl<boolean | null>(false);
	sendToAllDepartments = new FormControl<boolean | null>(false);
	sendToAllRoles = new FormControl<boolean | null>(false);
}

export class AnnouncementFormModel implements IAnnouncementForm {
	idUlid: string | null;
	title: string | null;
	desc: string | null;
	institution: string[] | null;
	institutionDeletedId: string[] | null;
	institutionName: string[] | null;
	department: string[] | null;
	departmentDeletedId: string[] | null;
	departmentName: string[] | null;
	departmentPayloadObj: IAnnouncementDepartment[] | null;
	role: string[] | null;
	roleDeletedId: string[] | null;
	roleName: string[] | null;
	rolePayloadObj: string[] | null;
	isAnnouncementAsPop: boolean | null;
	isScheduledFor: boolean | null;
	startDate: string | null;
	endDate: string | null;
	sendToAllInstitutions: boolean;
	sendToAllDepartments: boolean;
	sendToAllRoles: boolean;

	static mapFromView(viewData: AnnouncementViewModel): AnnouncementFormModel {
		const formData = new AnnouncementFormModel();
		formData.idUlid = viewData.idUlid;
		formData.title = viewData.announcementTitle;
		formData.desc = viewData.announcementDesc;
		formData.institution = viewData.institutionChipData
			? viewData.institutionChipData.map(item => item.id as string)
			: [];
		formData.department = viewData.departmentChipData ? viewData.departmentChipData.map(item => item.id as string) : [];
		formData.role = viewData.roleChipData ? viewData.roleChipData.map(item => item.id as string) : [];
		formData.isAnnouncementAsPop = viewData.isAnnoucementAsPopUp;
		formData.isScheduledFor = viewData.isScheduledFor;
		formData.startDate = viewData.announcementStartDate;
		formData.endDate = viewData.announcementEndDate;
		formData.sendToAllInstitutions = viewData.sendToAllInstitutions;
		formData.sendToAllDepartments = viewData.sendToAllDepartments;
		formData.sendToAllRoles = viewData.sendToAllRoles;
		return formData;
	}
}
