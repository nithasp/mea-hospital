import { FormControl, Validators } from "@angular/forms";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { parseDate } from "@shared/functions/date.functions";

import { IHealthLibrary } from "../../interfaces/http/IHealthLibrary";

interface IArticleForm {
	id: FormControl<number | null> | number | null;
	title: FormControl<string | null> | string | null;
	status: FormControl<number | null> | number | null;
	description: FormControl<string | null> | string | null;
	mea_coin: FormControl<number | null> | number | null;
	start_date: FormControl<string | null> | string | null;
	start_publish_time: FormControl<string | null> | string | null;
	end_date: FormControl<string | null> | string | null;
	end_publish_time: FormControl<string | null> | string | null;
	flag: FormControl<boolean | null> | boolean | null;
	detail: FormControl<string | null> | string | null;

  all_level: FormControl<boolean | null> | boolean | null;
  level: FormControl<number[] | null> | number[] | null;
  level_name: FormControl<any[] | null> | number[] | null;
}

export class ArticleForm implements IArticleForm {
	id = new FormControl<number | null>(null);
	title = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	status = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	description = new FormControl<string | null>(null);
	mea_coin = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	start_date = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	start_publish_time = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	end_date = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	end_publish_time = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	flag = new FormControl<boolean | null>(null);
	detail = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});

  all_level = new FormControl<boolean | null>(false);
  level = new FormControl<number[] | null>(null, {
		validators: [Validators.required]
	});
  level_name = new FormControl<string[] | null>(null);
}

export class ArticleFormModel implements IArticleForm {
	id: number;
	title: string;
	status: number;
	description: string;
	mea_coin: number;
	start_date: string;
	start_publish_time: string;
	end_date: string;
	end_publish_time: string;
	flag: boolean;
	detail: string;
  all_level: boolean;
  level: number[];
  level_name: any[];
	static mapFromViewModel(viewData: IHealthLibrary): ArticleFormModel {
		const formData = new ArticleFormModel();
		formData.id = viewData.id;
		formData.title = viewData.title;
		formData.status = viewData.status;
		formData.description = viewData.description;
		formData.mea_coin = viewData.mea_coin;
		formData.start_date =
			viewData.start_date && viewData.start_date !== "01/01/0001"
				? parseDate(viewData.start_date, DAYJS_DATE_FORMAT)
				: "";
		formData.start_publish_time = viewData.start_publish_time;
		formData.end_date =
			viewData.end_date && viewData.end_date !== "01/01/0001" ? parseDate(viewData.end_date, DAYJS_DATE_FORMAT) : "";
		formData.end_publish_time = viewData.end_publish_time;
		formData.flag = viewData.flag === 1 ? true : false;
		formData.detail = viewData.detail;
    formData.all_level = viewData.all_level;
    formData.level = viewData.level;
    formData.level_name = viewData.level_name;
		return formData;
	}
}
