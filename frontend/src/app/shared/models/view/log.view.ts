import { getRelativeTimeFromNow } from "@shared/functions/date.functions";
import { getFullName } from "@shared/functions/translation.functions";
import { getImageInitials } from "@shared/functions/utility.functions";
import { IChangedData, ILog, IMergePatientLogs } from "@shared/models/interfaces/http/ILog";

import { IPersonMinified } from "../interfaces/http/IPersonDetail";

import { Person } from "./person.view";

export class LogViewModel {
	idUlid: string;
	name: string;
	initials: string;
	relativeTimeFromNow: string;
	changedData: IChangedData[];
	avatarSrc: string;
	patient: Person;

	static mapFromHttpModel(httpData: ILog | IMergePatientLogs, isMergLog = false): LogViewModel {
		const viewModel = new LogViewModel();
		viewModel.idUlid = httpData.idUlid;
		if (httpData.changedBy) {
			viewModel.name = getFullName(
				httpData.changedBy.personDetail.personTitle?.label as string,
				httpData.changedBy.personDetail.firstName as string,
				httpData.changedBy.personDetail.middleName as string,
				httpData.changedBy.personDetail.lastName as string
			);
			viewModel.initials = getImageInitials(
				httpData.changedBy.personDetail.firstName as string,
				httpData.changedBy.personDetail.lastName as string
			);
			viewModel.avatarSrc = httpData.changedBy.personDetail.profilePicPath as string;
		}
		if (httpData.recordedBy) {
			viewModel.name = getFullName(
				httpData.recordedBy.personDetail.personTitle?.label as string,
				httpData.recordedBy.personDetail.firstName as string,
				httpData.recordedBy.personDetail.middleName as string,
				httpData.recordedBy.personDetail.lastName as string
			);
			viewModel.initials = getImageInitials(
				httpData.recordedBy.personDetail.firstName as string,
				httpData.recordedBy.personDetail.lastName as string
			);
			viewModel.avatarSrc = httpData.recordedBy.personDetail.profilePicPath as string;
		}
		viewModel.relativeTimeFromNow = getRelativeTimeFromNow(httpData.changedAt || (httpData.recordedAt as string));
		if (httpData.patient) {
			viewModel.patient = Person.mapFromPersonDetail(httpData.patient);
		}

		if (httpData?.changedData?.length) {
			viewModel.changedData = httpData.changedData;
		}
		if (httpData?.logs?.length) {
			viewModel.changedData = httpData.logs;
			if (isMergLog) {
				const mergeHttpData = httpData as IMergePatientLogs;
				const recordedBy = Person.mapFromMinifiedPatientDetails(
					mergeHttpData?.recordedBy?.personDetail as IPersonMinified
				);
				viewModel.changedData.forEach(item => {
					item.recordedAt = mergeHttpData.recordedAt as string;
					item.recordedBy = recordedBy;
				});
			}
		}
		return viewModel;
	}
}
