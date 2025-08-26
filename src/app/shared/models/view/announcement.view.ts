import { IChipSet } from "@ui/chips/chips.interfaces";

import { IAnnouncement, IAnnouncementArea, IAnnouncementUser } from "../interfaces/http/IAnnouncement";
import { IRecordedBy } from "../interfaces/http/IRecordedBy";

import { AppUserViewModel } from "./app-user.view";
import { Person } from "./person.view";

export class AnnouncementViewModel {
	idUlid: string;
	announcementStartDate: string;
	announcementEndDate: string;
	announcementTitle: string;
	announcementDesc: string;
	institutionChipData: IChipSet[];
	departmentChipData: IChipSet[];
	roleChipData: IChipSet[];
	announcementArea: AnnouncementAreaViewModel[] | null;
	organizationIdUlid: string;
	isAnnoucementAsPopUp: boolean;
	isScheduledFor: boolean;
	recordVersion: number;
	updatedBy: IRecordedBy;
	announcedBy: Person;
	updatedAt: string;
	recordedAt: string;
	sendToAllInstitutions: boolean;
	sendToAllDepartments: boolean;
	sendToAllRoles: boolean;

	static mapFromHttp(httpData: IAnnouncement): AnnouncementViewModel {
		const viewData = new AnnouncementViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.announcementStartDate = httpData?.startDate;
		viewData.announcementEndDate = httpData?.endDate;
		viewData.announcementTitle = httpData?.title;
		viewData.announcementDesc = httpData?.description;
		viewData.isAnnoucementAsPopUp = httpData?.isPopUpAnnouncement;
		viewData.isScheduledFor = httpData?.isScheduled;
		// viewData.announcementArea = httpData?.announcementArea?.length
		// 	? httpData.announcementArea.map(item => AnnouncementAreaViewModel.mapFromHttp(item))
		// 	: null;

		// if (Array.isArray(viewData?.announcementArea) && viewData?.announcementArea?.length) {
		// 	const { institutionChips, departmentChips, roleChips } = viewData.announcementArea.reduce(
		// 		(result, next) => {
		// 			if (next?.institutionId) {
		// 				const existingInstitute = result.institutionChips.some(i => i.id === next.institutionId);
		// 				if (!existingInstitute) {
		// 					result.institutionChips.push({ id: next.institutionId, value: next.institutionName });
		// 				}
		//
		// 				if (next?.departmentId) {
		// 					const existingDept = result.departmentChips.some(i => i.id === next.departmentId);
		// 					if (!existingDept) {
		// 						result.departmentChips.push({ id: next.departmentId, value: next.departementName });
		// 					}
		// 				}
		// 			}
		// 			if (next?.roleId) {
		// 				const existingRole = result.roleChips.some(i => i.id === next.roleId);
		// 				if (!existingRole) {
		// 					result.roleChips.push({ id: next.roleId, value: next.roleName });
		// 				}
		// 			}
		// 			return result;
		// 		},
		// 		{ institutionChips: [] as IChipSet[], departmentChips: [] as IChipSet[], roleChips: [] as IChipSet[] }
		// 	);
		//
		// 	viewData.institutionChipData = institutionChips;
		// 	viewData.departmentChipData = departmentChips;
		// 	viewData.roleChipData = roleChips;
		// }
		viewData.sendToAllInstitutions = httpData.sendToAllInstitutions;
		viewData.sendToAllDepartments = httpData.sendToAllDepartments;
		viewData.sendToAllRoles = httpData.sendToAllRoles;
		// viewData.announcedBy = Person.mapFromMinifiedPatientDetails(httpData.recordedBy.personDetail);
		viewData.updatedBy = httpData?.updatedBy;
		viewData.updatedAt = httpData?.updatedAt;
		viewData.recordedAt = httpData?.recordedAt;

		return viewData;
	}
}

export class AnnouncementAreaViewModel {
	idInt: number;
	announcementIdUlid: string;
	announcement: any;
	institutionId: string;
	institutionName: string;
	institutionNameTh: string;
	departmentId: string;
	departementName: string;
	roleId: string;
	roleName: string;

	static mapFromHttp(httpData: IAnnouncementArea): AnnouncementAreaViewModel {
		const viewData = new AnnouncementAreaViewModel();
		viewData.idInt = httpData?.idInt;
		viewData.announcementIdUlid = httpData?.announcementIdUlid;
		viewData.announcement = httpData?.announcement;
		if (httpData?.institute) {
			viewData.institutionId = httpData.institute.idUlid;
			viewData.institutionName = httpData.institute.title;
			viewData.institutionNameTh = httpData.institute.title_th;
		}
		if (httpData?.department) {
			viewData.departmentId = httpData.department.idUlid;
			viewData.departementName = httpData.department.title;
		}
		if (httpData?.role) {
			viewData.roleId = httpData.role.idUlid;
			viewData.roleName = httpData.role.title;
		}
		return viewData;
	}
}
export class AnnouncementUserViewModel {
	idInt: number;
	announcementIdUlid: string;
	isAcknowledge: boolean;
	announcement: AnnouncementViewModel | null;
	userIdUlid: string;
	user: AppUserViewModel | null;
	recordVersion: number;

	static mapFromHttp(httpData: IAnnouncement): AnnouncementViewModel {
		const viewData = new AnnouncementUserViewModel();
		// viewData.idInt = httpData?.idInt;
		// viewData.announcementIdUlid = httpData?.announcementIdUlid;
		// @ts-ignore
		// viewData.isAcknowledge = httpData?.isAcknowledge;
		// viewData.userIdUlid = httpData?.userIdUlid;
		// viewData.user = httpData.user ? AppUserViewModel.mapFromHttpModel(httpData.user) : null;
		return AnnouncementViewModel.mapFromHttp(httpData);
	}
}
