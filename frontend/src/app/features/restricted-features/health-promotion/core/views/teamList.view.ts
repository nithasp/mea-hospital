import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { ITeamList } from "../interfaces/http/IHealthTeam";
import { convertDateFormatToStringFormat, convertDateTimeToBuddhistFormat } from "@shared/functions";
import { DAYJS_DATE_FORMAT_SLASH } from "@shared/constants/date-time";

export class TeamListModel extends ConcurrencyRequest {
	activity: string;
	create_by: string;
	create_date: string;
	division: string;
	id: number;
	picture: string;
	team_name: string;
	total: number;
	update_at: string;
  create_date_buddhist_format: string | null;
  update_at_buddhist_format: string | null;
  isEdit: boolean;

	static mapFromHttpModel(httpData: ITeamList): TeamListModel {
		const viewData = new TeamListModel();
		viewData.activity = httpData.activity;
		viewData.create_by = httpData.create_by;
    viewData.create_date = httpData.create_date;
    viewData.division = httpData.division;
		viewData.id = httpData.id;
    viewData.picture = httpData.picture;
    viewData.team_name = httpData.team_name;
		viewData.total = httpData.total;
    viewData.update_at = httpData.update_at;
    viewData.create_date_buddhist_format = convertDateTimeToBuddhistFormat(convertDateFormatToStringFormat(httpData.create_date, DAYJS_DATE_FORMAT_SLASH), DAYJS_DATE_FORMAT_SLASH);
    viewData.update_at_buddhist_format = convertDateTimeToBuddhistFormat(convertDateFormatToStringFormat(httpData.update_at, DAYJS_DATE_FORMAT_SLASH), DAYJS_DATE_FORMAT_SLASH);
    viewData.isEdit = httpData.isEdit;
		return viewData;
	}
}