/* eslint-disable prettier/prettier */
import { format } from "date-fns";

import { IContents } from "../interfaces/http/IContents";

// TODO::
export class ContentsViewModel {
	id: string;
	title: string;
	content: string;
	status: string;
	priority: number;
	start_publish_date: string | null;
	end_publish_date: string | null;
	created_at: string;
	updated_at: string;
	// category: Category;
	category: string;
	category_id: string;
	image_id: string;
	publish_dated: string | null;

	static mapFromHttpModel(httpData: IContents): ContentsViewModel {
		const viewData = new ContentsViewModel();
		viewData.id = httpData.id;
		viewData.title = httpData.title;
		viewData.content = httpData.content;
		viewData.status = httpData.status;
		viewData.priority = httpData.priority;
		viewData.category = httpData.category.title;

		if (httpData.start_publish_date) {
			viewData.start_publish_date = format(new Date(httpData.start_publish_date), "dd-MM-yyyy");
		}
		if (httpData.end_publish_date) {
			viewData.end_publish_date = format(new Date(httpData.end_publish_date), "dd-MM-yyyy");
		}

		viewData.created_at = format(new Date(httpData.created_at), "dd-MM-yyyy");
		viewData.updated_at = format(new Date(httpData.updated_at), "dd-MM-yyyy HH:mm");
		// viewData.category = httpData.category;
		viewData.category_id = httpData.category_id;
		viewData.image_id = httpData.image_id;

		switch (httpData.status) {
			case "DRAFT":
				viewData.publish_dated = null;
				break;
			case "SCHEDULED":
				viewData.publish_dated = `${viewData.start_publish_date} to ${viewData.end_publish_date}`;
				break;
			case "PUBLISHED":
				viewData.publish_dated = viewData.start_publish_date;
				break;
			case "EXPIRED":
				viewData.publish_dated = `${viewData.start_publish_date} to ${viewData.end_publish_date}`;
				break;
			default:
				// handle other case
				break;
		}
		return viewData;
	}
}
