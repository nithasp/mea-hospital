import { formatLocalDate } from "@shared/functions/date.functions";
import { formatThaiCitizenID } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { ISocialWork } from "../../interfaces/http/ISocialWork";

export class SocialWorkViewModel extends ConcurrencyRequest {
	id: number;
	accident_date: string | Date;
	accident_type: string;
	citizen_id: string;
	create_date: string | Date;
	detail: string;
	employee_id: string;
	employee_code: string;
	location: string;
	name: string;
	reason: string;
	social_number: string;
	social_infringe_number: string;
	station: string;

	forwarding_person: number;
	patient_code: string;
	status: number;
	infringe: boolean;

	division: string;
	print_pdf: boolean;

	static mapFromHttpModel(httpData: ISocialWork): SocialWorkViewModel {
		const viewData = new SocialWorkViewModel();

		viewData.id = httpData.id;
		viewData.accident_date = httpData.accident_date ? formatLocalDate(httpData.accident_date) : "";
		viewData.accident_type = httpData.accident_type;
		viewData.citizen_id = httpData.citizen_id ? formatThaiCitizenID(httpData.citizen_id) : httpData.citizen_id;
		viewData.create_date = httpData.create_date ? formatLocalDate(httpData.create_date) : "";
		viewData.detail = httpData.detail;
		// viewData.employee_id = httpData.employee_id;
		viewData.employee_code = httpData.employee_code;
		viewData.location = httpData.location;
		viewData.name = httpData.name;
		viewData.reason = httpData.reason;
		viewData.social_number = httpData.social_number;
		viewData.social_infringe_number = httpData.social_infringe_number;

		viewData.station = httpData.station;

		viewData.forwarding_person = httpData.forwarding_person;
		viewData.patient_code = httpData.patient_code;
		viewData.status = httpData.status;
		viewData.infringe = httpData.infringe;

		viewData.division = httpData.division;
		viewData.print_pdf = httpData.print_pdf;

		return viewData;
	}

	static mapStatusFromHttpModel(httpData: Pick<ISocialWork, "status">): SocialWorkViewModel {
		const viewData = new SocialWorkViewModel();
		viewData.status = httpData.status;
		return viewData;
	}
}
