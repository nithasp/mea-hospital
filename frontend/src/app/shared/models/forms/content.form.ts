/* eslint-disable prettier/prettier */
import { FormControl } from "@angular/forms";
import { ProgressStatus } from "@shared/models/computed-classes/progress-status";

import { ContentsViewModel } from "../view/contents.view";

interface IContentForm {
	id: FormControl<string | null> | string | null;
	title: FormControl<string | null> | string | null;
	content: FormControl<string | null> | string | null;
	status: FormControl<string | null> | string | null;
	priority: FormControl<number | null> | number | null;
	start_publish_date: FormControl<string | null> | string | null;
	end_publish_date: FormControl<string | null> | string | null;
	category_id: FormControl<string | null> | string | null;
	image_id: FormControl<string | null> | string | null;
}

export class ContentForm implements IContentForm {
	id = new FormControl<string | null>(null);
	title = new FormControl<string | null>(null);
	content = new FormControl<string | null>(null);
	status = new FormControl<string | null>(null);
	priority = new FormControl<number | null>(null);
	start_publish_date = new FormControl<string | null>(null);
	end_publish_date = new FormControl<string | null>(null);
	category_id = new FormControl<string | null>(null);
	image_id = new FormControl<string | null>(null);
}

export class ContentFormModel extends ProgressStatus implements IContentForm {
	id: string | null;
	title: string | null;
	content: string | null;
	status: string | null;
	priority: number | null;
	start_publish_date: string | null;
	end_publish_date: string | null;
	category_id: string | null;
	image_id: string | null;

	static mapFromViewModel(viewData: ContentsViewModel): ContentFormModel {
		const formData = new ContentFormModel();
		formData.id = viewData.id;
		formData.title = viewData.title;
		formData.content = viewData.content;
		formData.status = viewData.status;
		formData.priority = viewData.priority;
		formData.start_publish_date = viewData.start_publish_date;
		formData.end_publish_date = viewData.end_publish_date;
		formData.category_id = viewData.category_id;
		formData.image_id = viewData.image_id;

		return formData;
	}
}
