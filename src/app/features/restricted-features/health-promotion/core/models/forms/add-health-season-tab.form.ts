import { FormControl, Validators } from "@angular/forms";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { parseDate } from "@shared/functions/date.functions";

import { IHealthComunity } from "../../interfaces/http/IHealthComunity";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IDivision } from "../../interfaces/http/IDivision";

interface IAddHealthSeasonTabForm {
	title_th: FormControl<string | null> | string | null;
	description_th: FormControl<string | null> | string | null;
	start_date: FormControl<string | null> | string | null;
	end_date: FormControl<string | null> | string | null;
	season_type_id: FormControl<number | null> | number | null;
	season_type_name: FormControl<string | null> | string | null;
	start_publish_time: FormControl<string | null> | string | null;
	end_publish_time: FormControl<string | null> | string | null;
	picture: FormControl<number | string | null> | string | number | null;
	status_id: FormControl<number | null> | number | null;
	status_name: FormControl<string | null> | string | null;
	total_person_team: FormControl<number | null> | number | null;
	average_of_missions: FormControl<number | null> | number | null;
	leader_joins: FormControl<boolean | number | null> | number | boolean | null;
	join: FormControl<boolean | number | null> | boolean | number | null;
	divisionList: FormControl<number[] | null> | number[] | null;
	divisionList_id: FormControl<any | null> | any | null;
	divisionList_name: FormControl<Array<AutoCompleteOption<IDivision>>> | Array<AutoCompleteOption<IDivision>>;
}

export class AddHealthSeasonTabForm implements IAddHealthSeasonTabForm {
	title_th = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	description_th = new FormControl<string | null>(null);
	start_date = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	end_date = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	season_type_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	season_type_name = new FormControl<string | null>(null);
	start_publish_time = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	end_publish_time = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	picture = new FormControl<number | string | null>(null);
	status_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	status_name = new FormControl<string | null>(null);
	total_person_team = new FormControl<number | null>(null);
	average_of_missions = new FormControl<number | null>(null);
	leader_joins = new FormControl<boolean | number | null>(false);
	join = new FormControl<boolean | number | null>(false);
	divisionList = new FormControl<number[] | null>(null);
	divisionList_id = new FormControl<any | null>(null);
	divisionList_name = new FormControl<Array<AutoCompleteOption<IDivision>>>([], {
		nonNullable: true
	});
}

export class AddHealthSeasonTabFormModel implements IAddHealthSeasonTabForm {
	title_th: string;
	description_th: string;
	start_date: string;
	end_date: string;
	season_type_id: number;
	season_type_name: string;
	start_publish_time: string;
	end_publish_time: string;
	picture: number | string;
	status_id: number;
	status_name: string;
	total_person_team: number;
	average_of_missions: number;
	leader_joins: number | boolean;
	join: number | boolean;
	divisionList: number[];
	divisionList_id: any;
	divisionList_name: Array<AutoCompleteOption<IDivision>>;
	static mapFromViewModel(viewData: IHealthComunity): AddHealthSeasonTabFormModel {
		const formData = new AddHealthSeasonTabFormModel();
		formData.title_th = viewData.title;
		formData.description_th = viewData.description;
		formData.start_date = viewData.start_date ? parseDate(viewData.start_date, DAYJS_DATE_FORMAT) : "";
		formData.end_date = viewData.end_date ? parseDate(viewData.end_date, DAYJS_DATE_FORMAT) : "";
		formData.season_type_id = viewData.season_type.id;
		formData.season_type_name = viewData.season_type.name;
		formData.start_publish_time = viewData.start_publish_time;
		formData.end_publish_time = viewData.end_publish_time;
		formData.picture = viewData.picture;
		formData.status_id = viewData.status.id;
		formData.status_name = viewData.status.status;
		formData.total_person_team = viewData.total_person_team;
		formData.average_of_missions = viewData.average_of_missions;
		formData.leader_joins = viewData.leader_joins === 1 ? true : false;
		formData.join = viewData.join === 1 ? true : false;
		formData.divisionList_id = this.checkArrayObject(viewData.divisionList)
			? viewData.divisionList
			: viewData.divisionList.map(e => e.id);
		formData.divisionList_name = viewData.divisionList.map(e => {
      return {id: e.id, value: e.division}
    }) as [];
		return formData;
	}

	static checkArrayObject(dataArr: any) {
		return Array.isArray(dataArr[0]);
	}
}
