import { ImageMutiList } from "@shared/components/wrapper/upload-image/upload-image.component";
import { ArticleTypeEnum } from "@shared/enums/articleType.enum";
import { formatDate } from "@shared/functions/date.functions";

import { IPicture } from "../../interfaces/http/IHealthLibrary";
import { NewsFormModel } from "../forms/news.form";

export class NewsPayload {
	id: number;
	article_type_id: number;
	title: string;
	status: number;
	description: string;
	mea_coin: number;
	start_date: string;
	start_publish_time: string;
	end_date: string;
	end_publish_time: string;
	flag: number;
	detail: string;
	picture: IPicture[];

	static mapFromFormModel(formData: NewsFormModel, articleType: ArticleTypeEnum): NewsPayload {
		const payload = new NewsPayload();
		payload.id = formData.id;
		payload.article_type_id = articleType;
		payload.title = formData.title;
		payload.status = formData.status;
		payload.description = formData.description;
		payload.mea_coin = formData.mea_coin;
		payload.start_date = formatDate(formData.start_date);
		payload.start_publish_time = formData.start_publish_time;
		payload.end_date = formatDate(formData.end_date);
		payload.end_publish_time = formData.end_publish_time;
		payload.flag = formData.flag ? 2 : 1;
		payload.detail = formData.detail;
		return payload;
	}

	mapPicture(data: ImageMutiList[]) {
		this.picture = data.map(e => ({
			file_id: e.imageId,
			id: e.id
		}));
	}
}
